import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import {
  convertExpensesFromUsd,
  USD_TO_INR_RATE,
  USD_TO_INR_RATE_DATE,
} from '../lib/currency'
import { getTravelerCount } from '../lib/budget'

const AppContext = createContext(null)
const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback } }
const TRIPS_KEY = 'tripTroveTrips'
const USD_TRIPS_BACKUP_KEY = 'tripTroveTripsBackupUSD_v1'
const CURRENCY_MIGRATION_KEY = 'tripTroveCurrencyMigration_v1'
const TRIP_STORAGE_ERROR = 'Trip data could not be safely converted or saved. Your existing trip data and any saved backup have been left in place. Trip budget amounts are hidden and trip changes will not be saved until this is resolved. Check browser storage access or free some space, then reload this page to retry safely.'

function saveOriginalTrips(rawTrips) {
  let backupKey = USD_TRIPS_BACKUP_KEY
  let suffix = 0

  while (true) {
    const existingBackup = localStorage.getItem(backupKey)
    if (existingBackup === null) {
      localStorage.setItem(backupKey, rawTrips)
      return backupKey
    }
    if (existingBackup === rawTrips) return backupKey

    suffix += 1
    backupKey = `${USD_TRIPS_BACKUP_KEY}_${suffix}`
  }
}

function normalizeTripPeople(trip) {
  if (!trip || typeof trip !== 'object' || !Object.hasOwn(trip, 'people')) return trip
  const people = getTravelerCount(trip.people)
  return trip.people === people ? trip : { ...trip, people }
}

function readTrips() {
  let rawTrips
  try {
    rawTrips = localStorage.getItem(TRIPS_KEY)
  } catch {
    return { trips: [], storageError: true }
  }

  if (!rawTrips) return { trips: [], storageError: false }

  let savedTrips
  try {
    savedTrips = JSON.parse(rawTrips)
  } catch {
    try { saveOriginalTrips(rawTrips) } catch { /* Keep the original trip key untouched. */ }
    return { trips: [], storageError: true }
  }

  if (!Array.isArray(savedTrips)) {
    try { saveOriginalTrips(rawTrips) } catch { /* Keep the original trip key untouched. */ }
    return { trips: [], storageError: true }
  }

  const tripsToConvert = savedTrips.some(trip =>
    trip && typeof trip === 'object' && (!trip.currency || trip.currency === 'USD'),
  )
  if (!tripsToConvert) return { trips: savedTrips.map(normalizeTripPeople), storageError: false }

  try {
    saveOriginalTrips(rawTrips)
  } catch {
    return { trips: savedTrips, storageError: true }
  }

  const convertedTrips = savedTrips.map(trip => {
    if (!trip || typeof trip !== 'object') return trip
    if (trip.currency && trip.currency !== 'USD') return normalizeTripPeople(trip)

    return {
      ...normalizeTripPeople(trip),
      expenses: convertExpensesFromUsd(trip.expenses || {}),
      currency: 'INR',
      people: getTravelerCount(trip.people || 1),
    }
  })

  try {
    localStorage.setItem(TRIPS_KEY, JSON.stringify(convertedTrips))
  } catch {
    return { trips: savedTrips, storageError: true }
  }

  try {
    localStorage.setItem(CURRENCY_MIGRATION_KEY, JSON.stringify({
      from: 'USD',
      to: 'INR',
      rate: USD_TO_INR_RATE,
      rateDate: USD_TO_INR_RATE_DATE,
    }))
  } catch {
    // Per-trip currency tags prevent a repeat conversion if this marker cannot be saved.
  }

  return { trips: convertedTrips, storageError: false }
}

export function AppProvider({ children }) {
  const [favorites, setFavorites] = useState(() => read('tripTroveFavorites', []))
  const [tripState, setTripState] = useState(readTrips)
  const [theme, setTheme] = useState(() => localStorage.getItem('tripTroveTheme') || 'light')
  const [language, setLanguage] = useState(() => localStorage.getItem('tripTroveLanguage') || 'en')
  const [toast, setToast] = useState('')
  const { trips, storageError: tripStorageError } = tripState
  const setTrips = useCallback(updater => {
    setTripState(current => ({
      ...current,
      trips: typeof updater === 'function' ? updater(current.trips) : updater,
    }))
  }, [])

  useEffect(() => { localStorage.setItem('tripTroveFavorites', JSON.stringify(favorites)) }, [favorites])
  useEffect(() => {
    if (tripStorageError) return
    try {
      localStorage.setItem(TRIPS_KEY, JSON.stringify(trips))
    } catch {
      setTripState(current => ({ ...current, storageError: true }))
    }
  }, [trips, tripStorageError])
  useEffect(() => { localStorage.setItem('tripTroveTheme', theme); document.documentElement.dataset.theme = theme }, [theme])
  useEffect(() => { localStorage.setItem('tripTroveLanguage', language); document.documentElement.lang = language }, [language])
  useEffect(() => { if (!toast) return; const timer = setTimeout(() => setToast(''), 2600); return () => clearTimeout(timer) }, [toast])
  const toggleFavorite = id => { const saved = favorites.includes(id); setFavorites(saved ? favorites.filter(item => item !== id) : [...favorites, id]); setToast(saved ? 'Removed from your favourites' : 'Saved to your favourites') }
  const value = { favorites, setFavorites, trips, setTrips, theme, setTheme, language, setLanguage, toast, setToast, toggleFavorite, tripStorageError, tripStorageErrorMessage: TRIP_STORAGE_ERROR }
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}
export const useApp = () => useContext(AppContext)
