export const BUDGET_CATEGORIES = [
  'Accommodation',
  'Transportation',
  'Food',
  'Activities',
  'Other expenses',
]

export function getTravelerCount(value) {
  const count = Number(value)
  return Number.isFinite(count) ? Math.min(30, Math.max(1, Math.trunc(count))) : 1
}

export function calculateBudgetTotal(expenses = {}) {
  return BUDGET_CATEGORIES.reduce(
    (total, category) => total + Math.max(0, Number(expenses?.[category]) || 0),
    0,
  )
}
