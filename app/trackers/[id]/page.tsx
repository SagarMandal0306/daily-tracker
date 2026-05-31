import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { getEntriesForTracker, deleteEntry } from '@/app/actions/entries'
import { deleteTracker } from '@/app/actions/trackers'
import {
  computeCheckboxMetrics,
  computeTimeMetrics,
  computeMoneyMetrics,
  computeNumberMetrics,
  computeMonthlyStats,
} from '@/lib/metrics'
import type { Tracker, TrackerEntry, MonthlySnapshot } from '@/lib/types'
import ChartSection from '@/components/charts/ChartSection'

export const dynamic = 'force-dynamic'

interface Props {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const { data } = await supabase.from('trackers').select('name').eq('id', id).single()
  return { title: data ? `${data.name} — Solo Leveling` : 'Tracker — Solo Leveling' }
}

const TYPE_COLORS: Record<string, string> = {
  checkbox: 'emerald',
  time: 'sky',
  money: 'amber',
  number: 'violet',
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function MetricCard({
  label,
  value,
  sub,
}: {
  label: string
  value: string | number
  sub?: string
}) {
  return (
    <div className="metric-card">
      <span className="metric-label">{label}</span>
      <span className="metric-value">{value}</span>
      {sub && <span className="metric-sub">{sub}</span>}
    </div>
  )
}

function ProgressRing({ percent, color }: { percent: number; color: string }) {
  const r = 36
  const circumference = 2 * Math.PI * r
  const offset = circumference - (Math.min(100, percent) / 100) * circumference
  return (
    <div className="progress-ring-wrap">
      <svg width="88" height="88" viewBox="0 0 88 88">
        <circle cx="44" cy="44" r={r} className="progress-ring-track" />
        <circle
          cx="44"
          cy="44"
          r={r}
          className={`progress-ring-fill progress-ring-fill--${color}`}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform="rotate(-90 44 44)"
        />
      </svg>
      <span className={`progress-ring-label progress-ring-label--${color}`}>{percent}%</span>
    </div>
  )
}

// ─── All-time metric renders ─────────────────────────────────────────────────

function CheckboxMetrics({ tracker, entries }: { tracker: Tracker; entries: TrackerEntry[] }) {
  const m = computeCheckboxMetrics(entries, tracker.created_at)
  const totalDays =
    Math.floor(
      (new Date().setHours(0, 0, 0, 0) - new Date(tracker.created_at).setHours(0, 0, 0, 0)) /
        (1000 * 60 * 60 * 24),
    ) + 1
  return (
    <div className="metrics-section">
      <div className="metrics-grid">
        <MetricCard label="Current Streak" value={`${m.currentStreak} 🔥`} sub="days" />
        <MetricCard label="Longest Streak" value={m.longestStreak} sub="days" />
        <MetricCard label="Total Completed" value={m.totalCompletedDays} sub="days" />
      </div>
      <div className="metrics-consistency">
        <ProgressRing percent={m.consistencyPercent} color="emerald" />
        <div>
          <p className="consistency-label">Overall Consistency</p>
          <p className="consistency-desc">
            {m.totalCompletedDays} of {totalDays} days completed
          </p>
        </div>
      </div>
    </div>
  )
}

function TimeMetrics({ tracker, entries }: { tracker: Tracker; entries: TrackerEntry[] }) {
  const m = computeTimeMetrics(entries, tracker.goal_value, tracker.created_at)
  return (
    <div className="metrics-section">
      <div className="metrics-grid">
        <MetricCard label="Total Time" value={`${m.totalHours}h`} sub={`${m.totalMinutes} min`} />
        <MetricCard label="Daily Average" value={`${m.dailyAverageMinutes} min`} />
        <MetricCard label="Weekly Average" value={`${m.weeklyAverageMinutes} min`} />
      </div>
      {m.goalPercent !== null && (
        <div className="metrics-consistency">
          <ProgressRing percent={m.goalPercent} color="sky" />
          <div>
            <p className="consistency-label">Daily Goal Progress</p>
            <p className="consistency-desc">
              Averaging {m.dailyAverageMinutes} min/day of {m.goalMinutes} min goal
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

function MoneyMetrics({ tracker, entries }: { tracker: Tracker; entries: TrackerEntry[] }) {
  const m = computeMoneyMetrics(entries, tracker.goal_value, tracker.created_at)
  return (
    <div className="metrics-section">
      <div className="metrics-grid">
        <MetricCard label="Total Spent" value={`₹${m.totalSpend.toLocaleString('en-IN')}`} />
        <MetricCard label="Daily Average" value={`₹${m.dailyAverage}`} />
        <MetricCard label="Monthly Avg" value={`₹${m.monthlyAverage.toLocaleString('en-IN')}`} />
        {m.remainingBudget !== null && (
          <MetricCard
            label="Remaining"
            value={`₹${m.remainingBudget.toLocaleString('en-IN')}`}
            sub={m.remainingBudget < 0 ? 'Over budget!' : 'left'}
          />
        )}
      </div>
      {m.budgetUsedPercent !== null && (
        <div className="metrics-consistency">
          <ProgressRing
            percent={m.budgetUsedPercent}
            color={m.budgetUsedPercent > 90 ? 'rose' : 'amber'}
          />
          <div>
            <p className="consistency-label">Budget Used (All-time)</p>
            <p className="consistency-desc">
              ₹{m.totalSpend.toLocaleString('en-IN')} of ₹
              {tracker.goal_value?.toLocaleString('en-IN')} monthly budget
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

function NumberMetrics({ tracker, entries }: { tracker: Tracker; entries: TrackerEntry[] }) {
  const m = computeNumberMetrics(entries, tracker.goal_value)
  return (
    <div className="metrics-section">
      <div className="metrics-grid">
        <MetricCard label="Total" value={m.total} sub={tracker.unit ?? ''} />
        <MetricCard label="Average" value={m.average} sub="per entry" />
        {m.highest !== null && <MetricCard label="Best" value={m.highest} />}
        {m.lowest !== null && <MetricCard label="Lowest" value={m.lowest} />}
      </div>
      {m.goalPercent !== null && (
        <div className="metrics-consistency">
          <ProgressRing percent={m.goalPercent} color="violet" />
          <div>
            <p className="consistency-label">Goal Progress</p>
            <p className="consistency-desc">
              Avg {m.average} of {tracker.goal_value} {tracker.unit} goal
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Monthly Stats Table ──────────────────────────────────────────────────────

function MonthlyStatsTable({
  snapshots,
  tracker,
}: {
  snapshots: MonthlySnapshot[]
  tracker: Tracker
}) {
  const color = TYPE_COLORS[tracker.type] ?? 'indigo'

  if (snapshots.length === 0) {
    return (
      <div className="empty-state empty-state--sm">
        <p>No data yet to show monthly breakdown.</p>
      </div>
    )
  }

  return (
    <div className="monthly-grid">
      {snapshots.map((snap) => (
        <div key={snap.month} className={`monthly-card monthly-card--${color}`}>
          <div className="monthly-card-header">
            <span className="monthly-label">{snap.label}</span>
            <span className="monthly-entries">{snap.entryCount} entries</span>
          </div>

          {/* Checkbox */}
          {tracker.type === 'checkbox' && snap.completedDays !== undefined && (
            <>
              <div className="monthly-main-value">
                {snap.completedDays}
                <span className="monthly-main-unit">/ {snap.daysInMonth} days</span>
              </div>
              <div className="monthly-progress-track">
                <div
                  className={`monthly-progress-fill monthly-progress-fill--${color}`}
                  style={{ width: `${snap.consistencyPercent ?? 0}%` }}
                />
              </div>
              <div className="monthly-footer">{snap.consistencyPercent}% consistency</div>
            </>
          )}

          {/* Time */}
          {tracker.type === 'time' && snap.totalMinutes !== undefined && (
            <>
              <div className="monthly-main-value">
                {snap.totalHours}h
                <span className="monthly-main-unit">{snap.totalMinutes} min</span>
              </div>
              <div className="monthly-footer">Avg {snap.avgMinutesPerEntry} min/session</div>
            </>
          )}

          {/* Money */}
          {tracker.type === 'money' && snap.totalSpend !== undefined && (
            <>
              <div className="monthly-main-value">
                ₹{snap.totalSpend.toLocaleString('en-IN')}
              </div>
              {snap.budgetUsedPercent !== undefined && snap.budgetUsedPercent !== null && (
                <>
                  <div className="monthly-progress-track">
                    <div
                      className={`monthly-progress-fill monthly-progress-fill--${snap.budgetUsedPercent > 90 ? 'rose' : color}`}
                      style={{ width: `${snap.budgetUsedPercent}%` }}
                    />
                  </div>
                  <div className="monthly-footer">
                    {snap.budgetUsedPercent}% of ₹{tracker.goal_value?.toLocaleString('en-IN')} budget
                    {snap.remainingBudget !== undefined && snap.remainingBudget !== null && (
                      <> · {snap.remainingBudget >= 0 ? `₹${snap.remainingBudget.toLocaleString('en-IN')} left` : 'Over budget!'}</>
                    )}
                  </div>
                </>
              )}
            </>
          )}

          {/* Number */}
          {tracker.type === 'number' && snap.total !== undefined && (
            <>
              <div className="monthly-main-value">
                {snap.total}
                <span className="monthly-main-unit">{tracker.unit ?? ''}</span>
              </div>
              <div className="monthly-footer">
                Avg {snap.average} · Best {snap.highest}
              </div>
            </>
          )}
        </div>
      ))}
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default async function TrackerDetailPage({ params }: Props) {
  const { id } = await params
  const { data: tracker } = await supabase
    .from('trackers')
    .select('*')
    .eq('id', id)
    .single()

  if (!tracker) notFound()

  const entries = await getEntriesForTracker(id)
  const monthlySnapshots = computeMonthlyStats(entries, tracker)
  const color = TYPE_COLORS[tracker.type] ?? 'indigo'

  const renderAllTimeMetrics = () => {
    switch (tracker.type) {
      case 'checkbox': return <CheckboxMetrics tracker={tracker} entries={entries} />
      case 'time':     return <TimeMetrics tracker={tracker} entries={entries} />
      case 'money':    return <MoneyMetrics tracker={tracker} entries={entries} />
      case 'number':   return <NumberMetrics tracker={tracker} entries={entries} />
    }
  }

  const deleteTrackerWithId = deleteTracker.bind(null, id)

  return (
    <div className="page-container">
      {/* Header */}
      <div className="page-header">
        <div className="flex items-center gap-4">
          <Link href="/" className="btn-ghost">← Back</Link>
          <div>
            <h1 className="page-title">{tracker.name}</h1>
            <span className={`tracker-type-badge tracker-type-badge--${color}`}>
              {tracker.type}
              {tracker.unit ? ` · ${tracker.unit}` : ''}
            </span>
          </div>
        </div>
        <div className="header-actions">
          <Link
            href={`/trackers/${id}/edit`}
            className="btn-ghost"
            id={`edit-tracker-${id}`}
          >
            ✎ Edit
          </Link>
          <Link
            href={`/trackers/${id}/add-entry`}
            className="btn-primary btn-primary--lg"
            id={`add-entry-header-${id}`}
          >
            + Log Entry
          </Link>
        </div>
      </div>

      {/* All-time Statistics */}
      <section className="detail-section">
        <h2 className="section-title">All-time Statistics</h2>
        {entries.length === 0 ? (
          <div className="empty-state empty-state--sm">
            <p>No data yet. Log your first entry!</p>
          </div>
        ) : (
          renderAllTimeMetrics()
        )}
      </section>

      {/* Charts & Trends */}
      <section className="detail-section">
        <h2 className="section-title">Charts &amp; Trends</h2>
        <ChartSection tracker={tracker} entries={entries} />
      </section>

      {/* Monthly Breakdown */}
      <section className="detail-section">
        <h2 className="section-title">
          Monthly Breakdown
          <span className="section-count"> ({monthlySnapshots.length} months)</span>
        </h2>
        <MonthlyStatsTable snapshots={monthlySnapshots} tracker={tracker} />
      </section>

      {/* Entry History */}
      <section className="detail-section">
        <h2 className="section-title">
          History <span className="section-count">({entries.length})</span>
        </h2>
        {entries.length === 0 ? (
          <div className="empty-state empty-state--sm">
            <p>No entries logged.</p>
          </div>
        ) : (
          <div className="entries-table-wrap">
            <table className="entries-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Value</th>
                  <th>Note</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry) => {
                  const deleteEntryWithId = deleteEntry.bind(null, entry.id, id)
                  return (
                    <tr key={entry.id} className="entry-row">
                      <td className="entry-date">{entry.entry_date}</td>
                      <td className={`entry-value entry-value--${color}`}>
                        {tracker.type === 'money'
                          ? `₹${Number(entry.value).toLocaleString('en-IN')}`
                          : tracker.type === 'checkbox'
                          ? Number(entry.value) === 1
                            ? '✓ Done'
                            : '✗ Missed'
                          : `${entry.value}${tracker.unit ? ` ${tracker.unit}` : ''}`}
                      </td>
                      <td className="entry-note">{entry.note ?? '—'}</td>
                      <td>
                        <form action={deleteEntryWithId}>
                          <button type="submit" className="btn-danger-sm" title="Delete entry">
                            ✕
                          </button>
                        </form>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Danger Zone */}
      <section className="detail-section danger-zone">
        <h2 className="section-title section-title--danger">Danger Zone</h2>
        <p className="danger-desc">
          Deleting this tracker will permanently remove all {entries.length} entries.
        </p>
        <form action={deleteTrackerWithId}>
          <button type="submit" className="btn-danger" id={`delete-tracker-${id}`}>
            Delete Tracker
          </button>
        </form>
      </section>
    </div>
  )
}
