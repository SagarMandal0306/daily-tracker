'use client'

import dynamic from 'next/dynamic'
import type { Tracker, TrackerEntry } from '@/lib/types'

// ── Dynamic imports live here (client component) so ssr:false is allowed ───
const CheckboxChart = dynamic(
  () => import('./TrackerCharts').then((m) => m.CheckboxChart),
  { ssr: false, loading: () => <div className="chart-loading">Loading chart…</div> },
)
const TimeChart = dynamic(
  () => import('./TrackerCharts').then((m) => m.TimeChart),
  { ssr: false, loading: () => <div className="chart-loading">Loading chart…</div> },
)
const MoneyChart = dynamic(
  () => import('./TrackerCharts').then((m) => m.MoneyChart),
  { ssr: false, loading: () => <div className="chart-loading">Loading chart…</div> },
)
const NumberChart = dynamic(
  () => import('./TrackerCharts').then((m) => m.NumberChart),
  { ssr: false, loading: () => <div className="chart-loading">Loading chart…</div> },
)

interface Props {
  tracker: Tracker
  entries: TrackerEntry[]
}

export default function ChartSection({ tracker, entries }: Props) {
  if (entries.length < 2) {
    return (
      <div className="empty-state empty-state--sm">
        <p>Log at least 2 entries to see charts.</p>
      </div>
    )
  }

  return (
    <>
      {tracker.type === 'checkbox' && <CheckboxChart tracker={tracker} entries={entries} />}
      {tracker.type === 'time'     && <TimeChart     tracker={tracker} entries={entries} />}
      {tracker.type === 'money'    && <MoneyChart    tracker={tracker} entries={entries} />}
      {tracker.type === 'number'   && <NumberChart   tracker={tracker} entries={entries} />}
    </>
  )
}
