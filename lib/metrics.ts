import type { Tracker, TrackerEntry } from './types'

// ─── Checkbox Metrics ────────────────────────────────────────────────────────

export interface CheckboxMetrics {
  totalCompletedDays: number
  currentStreak: number
  longestStreak: number
  consistencyPercent: number
}

export function computeCheckboxMetrics(
  entries: TrackerEntry[],
  createdAt: string,
): CheckboxMetrics {
  const completedDates = new Set(
    entries
      .filter((e) => Number(e.value) === 1)
      .map((e) => e.entry_date),
  )

  const start = new Date(createdAt)
  start.setHours(0, 0, 0, 0)
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const totalDays =
    Math.floor((today.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1

  const totalCompletedDays = completedDates.size

  const consistencyPercent =
    totalDays > 0
      ? Math.round((totalCompletedDays / totalDays) * 100)
      : 0

  // Build sorted array of all days since creation
  let currentStreak = 0
  let longestStreak = 0
  let tempStreak = 0

  for (let i = 0; i < totalDays; i++) {
    const d = new Date(start)
    d.setDate(start.getDate() + i)
    const dateStr = d.toISOString().split('T')[0]

    if (completedDates.has(dateStr)) {
      tempStreak++
      longestStreak = Math.max(longestStreak, tempStreak)
    } else {
      tempStreak = 0
    }
  }

  // Current streak: count back from today
  for (let i = totalDays - 1; i >= 0; i--) {
    const d = new Date(start)
    d.setDate(start.getDate() + i)
    const dateStr = d.toISOString().split('T')[0]

    if (completedDates.has(dateStr)) {
      currentStreak++
    } else {
      break
    }
  }

  return { totalCompletedDays, currentStreak, longestStreak, consistencyPercent }
}

// ─── Time Metrics ─────────────────────────────────────────────────────────────

export interface TimeMetrics {
  totalMinutes: number
  totalHours: number
  dailyAverageMinutes: number
  weeklyAverageMinutes: number
  goalMinutes: number | null
  goalPercent: number | null
}

export function computeTimeMetrics(
  entries: TrackerEntry[],
  goalValue: number | null,
  createdAt: string,
): TimeMetrics {
  const totalMinutes = entries.reduce((sum, e) => sum + Number(e.value), 0)
  const totalHours = Math.round((totalMinutes / 60) * 10) / 10

  const start = new Date(createdAt)
  start.setHours(0, 0, 0, 0)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const totalDays =
    Math.floor((today.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1

  const dailyAverageMinutes =
    totalDays > 0 ? Math.round(totalMinutes / totalDays) : 0
  const weeklyAverageMinutes = Math.round(dailyAverageMinutes * 7)

  const goalMinutes = goalValue
  const goalPercent =
    goalMinutes && goalMinutes > 0
      ? Math.min(100, Math.round((dailyAverageMinutes / goalMinutes) * 100))
      : null

  return {
    totalMinutes,
    totalHours,
    dailyAverageMinutes,
    weeklyAverageMinutes,
    goalMinutes,
    goalPercent,
  }
}

// ─── Money Metrics ────────────────────────────────────────────────────────────

export interface MoneyMetrics {
  totalSpend: number
  dailyAverage: number
  monthlyAverage: number
  remainingBudget: number | null
  budgetUsedPercent: number | null
}

export function computeMoneyMetrics(
  entries: TrackerEntry[],
  goalValue: number | null,
  createdAt: string,
): MoneyMetrics {
  const totalSpend = entries.reduce((sum, e) => sum + Number(e.value), 0)

  const start = new Date(createdAt)
  start.setHours(0, 0, 0, 0)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const totalDays =
    Math.floor((today.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1

  const dailyAverage = totalDays > 0 ? Math.round(totalSpend / totalDays) : 0
  const monthlyAverage = Math.round(dailyAverage * 30)

  const remainingBudget = goalValue != null ? goalValue - totalSpend : null
  const budgetUsedPercent =
    goalValue && goalValue > 0
      ? Math.min(100, Math.round((totalSpend / goalValue) * 100))
      : null

  return {
    totalSpend,
    dailyAverage,
    monthlyAverage,
    remainingBudget,
    budgetUsedPercent,
  }
}

// ─── Number Metrics ───────────────────────────────────────────────────────────

export interface NumberMetrics {
  total: number
  average: number
  highest: number | null
  lowest: number | null
  goalPercent: number | null
}

export function computeNumberMetrics(
  entries: TrackerEntry[],
  goalValue: number | null,
): NumberMetrics {
  if (entries.length === 0) {
    return { total: 0, average: 0, highest: null, lowest: null, goalPercent: null }
  }

  const values = entries.map((e) => Number(e.value))
  const total = values.reduce((s, v) => s + v, 0)
  const average = Math.round((total / values.length) * 10) / 10
  const highest = Math.max(...values)
  const lowest = Math.min(...values)
  const goalPercent =
    goalValue && goalValue > 0
      ? Math.min(100, Math.round((average / goalValue) * 100))
      : null

  return { total, average, highest, lowest, goalPercent }
}

// ─── Monthly Stats ────────────────────────────────────────────────────────────

export interface MonthlySnapshot {
  month: string         // "2026-05"
  label: string         // "May 2026"
  entryCount: number
  // checkbox
  completedDays?: number
  daysInMonth?: number
  consistencyPercent?: number
  // time
  totalMinutes?: number
  totalHours?: number
  avgMinutesPerEntry?: number
  // money
  totalSpend?: number
  remainingBudget?: number | null
  budgetUsedPercent?: number | null
  // number
  total?: number
  average?: number
  highest?: number
  lowest?: number
}

export function computeMonthlyStats(
  entries: TrackerEntry[],
  tracker: Tracker,
): MonthlySnapshot[] {
  if (entries.length === 0) return []

  // Group entries by YYYY-MM
  const byMonth: Record<string, TrackerEntry[]> = {}
  for (const entry of entries) {
    const key = entry.entry_date.slice(0, 7)
    if (!byMonth[key]) byMonth[key] = []
    byMonth[key].push(entry)
  }

  const months = Object.keys(byMonth).sort().reverse() // newest first

  return months.map((month) => {
    const monthEntries = byMonth[month]
    const [year, m] = month.split('-').map(Number)
    const daysInMonth = new Date(year, m, 0).getDate()
    const label = new Date(year, m - 1, 1).toLocaleDateString('en-IN', {
      month: 'long',
      year: 'numeric',
    })
    const snap: MonthlySnapshot = { month, label, entryCount: monthEntries.length }

    switch (tracker.type) {
      case 'checkbox': {
        const completed = monthEntries.filter((e) => Number(e.value) === 1).length
        snap.completedDays = completed
        snap.daysInMonth = daysInMonth
        snap.consistencyPercent = Math.round((completed / daysInMonth) * 100)
        break
      }
      case 'time': {
        const total = monthEntries.reduce((s, e) => s + Number(e.value), 0)
        snap.totalMinutes = total
        snap.totalHours = Math.round((total / 60) * 10) / 10
        snap.avgMinutesPerEntry =
          monthEntries.length > 0 ? Math.round(total / monthEntries.length) : 0
        break
      }
      case 'money': {
        const total = monthEntries.reduce((s, e) => s + Number(e.value), 0)
        snap.totalSpend = total
        if (tracker.goal_value != null) {
          snap.remainingBudget = tracker.goal_value - total
          snap.budgetUsedPercent = Math.min(
            100,
            Math.round((total / tracker.goal_value) * 100),
          )
        }
        break
      }
      case 'number': {
        const values = monthEntries.map((e) => Number(e.value))
        snap.total = values.reduce((s, v) => s + v, 0)
        snap.average = Math.round((snap.total / values.length) * 10) / 10
        snap.highest = Math.max(...values)
        snap.lowest = Math.min(...values)
        break
      }
    }

    return snap
  })
}
