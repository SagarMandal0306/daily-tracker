export type TrackerType = 'checkbox' | 'time' | 'money' | 'number'

export interface Tracker {
  id: string
  name: string
  type: TrackerType
  goal_value: number | null
  unit: string | null
  created_at: string
}

export interface TrackerEntry {
  id: string
  tracker_id: string
  value: number
  note: string | null
  entry_date: string
  created_at: string
}

// Re-export from metrics for convenience
export type { MonthlySnapshot } from './metrics'
