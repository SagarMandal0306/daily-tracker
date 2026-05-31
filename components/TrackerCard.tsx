import Link from 'next/link'
import type { Tracker, TrackerEntry } from '@/lib/types'
import {
  computeCheckboxMetrics,
  computeTimeMetrics,
  computeMoneyMetrics,
  computeNumberMetrics,
} from '@/lib/metrics'

interface Props {
  tracker: Tracker
  entries: TrackerEntry[]
}

const TYPE_CONFIG = {
  checkbox: { icon: '✓', color: 'emerald', label: 'Habit' },
  time:     { icon: '⏱', color: 'sky',     label: 'Time' },
  money:    { icon: '₹', color: 'amber',   label: 'Money' },
  number:   { icon: '#', color: 'violet',  label: 'Number' },
}

function StatRow({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="stat-row">
      <span className="stat-label">{label}</span>
      <span className="stat-value">{value}</span>
    </div>
  )
}

function ProgressBar({ percent, color }: { percent: number; color: string }) {
  return (
    <div className="progress-track">
      <div
        className={`progress-fill progress-fill--${color}`}
        style={{ width: `${Math.min(100, percent)}%` }}
      />
    </div>
  )
}

export default function TrackerCard({ tracker, entries }: Props) {
  const config = TYPE_CONFIG[tracker.type]

  const renderMetrics = () => {
    switch (tracker.type) {
      case 'checkbox': {
        const m = computeCheckboxMetrics(entries, tracker.created_at)
        return (
          <>
            <StatRow label="Current Streak" value={`${m.currentStreak} days 🔥`} />
            <StatRow label="Longest Streak" value={`${m.longestStreak} days`} />
            <StatRow label="Total Completed" value={`${m.totalCompletedDays} days`} />
            <StatRow label="Consistency" value={`${m.consistencyPercent}%`} />
            <ProgressBar percent={m.consistencyPercent} color="emerald" />
          </>
        )
      }
      case 'time': {
        const m = computeTimeMetrics(entries, tracker.goal_value, tracker.created_at)
        return (
          <>
            <StatRow label="Total Time" value={`${m.totalHours}h`} />
            <StatRow label="Daily Average" value={`${m.dailyAverageMinutes} min`} />
            <StatRow label="Weekly Average" value={`${m.weeklyAverageMinutes} min`} />
            {m.goalPercent !== null && (
              <>
                <StatRow label="Goal Progress" value={`${m.goalPercent}% of ${m.goalMinutes}min/day`} />
                <ProgressBar percent={m.goalPercent} color="sky" />
              </>
            )}
          </>
        )
      }
      case 'money': {
        const m = computeMoneyMetrics(entries, tracker.goal_value, tracker.created_at)
        return (
          <>
            <StatRow label="Total Spent" value={`₹${m.totalSpend.toLocaleString('en-IN')}`} />
            <StatRow label="Daily Average" value={`₹${m.dailyAverage}`} />
            {m.remainingBudget !== null && (
              <StatRow
                label="Remaining Budget"
                value={`₹${m.remainingBudget.toLocaleString('en-IN')}`}
              />
            )}
            {m.budgetUsedPercent !== null && (
              <>
                <StatRow label="Budget Used" value={`${m.budgetUsedPercent}%`} />
                <ProgressBar percent={m.budgetUsedPercent} color="amber" />
              </>
            )}
          </>
        )
      }
      case 'number': {
        const m = computeNumberMetrics(entries, tracker.goal_value)
        return (
          <>
            <StatRow label="Total" value={m.total} />
            <StatRow label="Average" value={m.average} />
            {m.highest !== null && <StatRow label="Best" value={m.highest} />}
            {m.goalPercent !== null && (
              <>
                <StatRow label="Goal Progress" value={`${m.goalPercent}%`} />
                <ProgressBar percent={m.goalPercent} color="violet" />
              </>
            )}
          </>
        )
      }
    }
  }

  const todayStr = new Date().toISOString().split('T')[0]
  const loggedToday = entries.some((e) => e.entry_date === todayStr)

  return (
    <div className={`tracker-card tracker-card--${config.color}`}>
      {/* Header */}
      <div className="tracker-card-header">
        <div className="tracker-card-icon">{config.icon}</div>
        <div className="tracker-card-meta">
          <h2 className="tracker-card-name">{tracker.name}</h2>
          <span className={`tracker-type-badge tracker-type-badge--${config.color}`}>
            {config.label}
          </span>
        </div>
        {loggedToday && (
          <div className="logged-today-badge" title="Logged today">✓ Today</div>
        )}
      </div>

      {/* Metrics */}
      <div className="tracker-card-stats">
        {entries.length === 0 ? (
          <p className="no-entries-hint">No entries yet. Start logging!</p>
        ) : (
          renderMetrics()
        )}
      </div>

      {/* Actions */}
      <div className="tracker-card-actions">
        <Link
          href={`/trackers/${tracker.id}/add-entry`}
          className="btn-primary"
          id={`add-entry-${tracker.id}`}
        >
          + Log Entry
        </Link>
        <Link
          href={`/trackers/${tracker.id}`}
          className="btn-ghost"
          id={`view-tracker-${tracker.id}`}
        >
          View Stats →
        </Link>
      </div>
    </div>
  )
}
