import { createContext, useContext, useEffect, useState } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [authError, setAuthError] = useState('')

  useEffect(() => {
    let isMounted = true
    let authEventHandled = false
    let subscription

    import('../lib/supabaseClient')
      .then(({ supabase }) => {
        if (!isMounted) return
        const { data: { subscription: authSubscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
          authEventHandled = true
          if (!isMounted) return
          setSession(nextSession)
          setIsLoading(false)
          setAuthError('')
        })
        subscription = authSubscription

        return supabase.auth.getSession()
          .then(({ data, error }) => {
            if (!isMounted || authEventHandled) return
            setSession(data.session)
            setAuthError(error?.message || '')
            setIsLoading(false)
          })
      })
      .catch(error => {
        if (!isMounted || authEventHandled) return
        setAuthError(error?.message || 'Could not restore your sign-in session.')
        setIsLoading(false)
      })

    return () => {
      isMounted = false
      subscription?.unsubscribe()
    }
  }, [])

  const value = {
    session,
    user: session?.user ?? null,
    isLoading,
    authError,
    signOut: async () => {
      const { supabase } = await import('../lib/supabaseClient')
      return supabase.auth.signOut()
    },
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
