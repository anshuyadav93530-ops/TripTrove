export const USD_TO_INR_RATE = 92.3659
export const USD_TO_INR_RATE_DATE = '2026-12-18'

export function convertUsdToInr(amount) {
  const numericAmount = Number(amount)
  return Number.isFinite(numericAmount)
    ? Math.round(numericAmount * USD_TO_INR_RATE)
    : amount
}

export function convertExpensesFromUsd(expenses = {}) {
  if (!expenses || typeof expenses !== 'object' || Array.isArray(expenses)) {
    return expenses
  }

  return Object.fromEntries(
    Object.entries(expenses).map(([category, amount]) => [category, convertUsdToInr(amount)]),
  )
}

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

export function formatInr(amount) {
  const numericAmount = Number(amount)
  return inrFormatter.format(Number.isFinite(numericAmount) ? numericAmount : 0)
}
