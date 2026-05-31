import type { Metadata } from 'next'
import { createTracker } from '@/app/actions/trackers'
import SubmitButton from '@/components/SubmitButton'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'New Tracker — Solo Leveling',
}

const TRACKER_TYPES = [
  {
    value: 'checkbox',
    label: 'Habit / Checkbox',
    icon: '✓',
    desc: 'Track daily completion — exercise, reading, etc.',
    defaultUnit: 'done',
  },
  {
    value: 'time',
    label: 'Time',
    icon: '⏱',
    desc: 'Measure time invested — study, coding, etc.',
    defaultUnit: 'minutes',
  },
  {
    value: 'money',
    label: 'Money / Expense',
    icon: '₹',
    desc: 'Track spending or savings goals.',
    defaultUnit: 'rupees',
  },
  {
    value: 'number',
    label: 'Number / Count',
    icon: '#',
    desc: 'Count anything — pushups, pages, water, etc.',
    defaultUnit: 'count',
  },
]

export default function NewTrackerPage() {
  return (
    <div className="page-container page-container--narrow">
      <div className="page-header">
        <div>
          <h1 className="page-title">New Tracker</h1>
          <p className="page-subtitle">Define what you want to measure</p>
        </div>
        <Link href="/" className="btn-ghost">← Back</Link>
      </div>

      <form action={createTracker} className="form-card">
        {/* Name */}
        <div className="form-group">
          <label htmlFor="name" className="form-label">Tracker Name</label>
          <input
            id="name"
            name="name"
            type="text"
            placeholder="e.g. Exercise, Japanese, Food Expense"
            required
            className="form-input"
            autoFocus
          />
        </div>

        {/* Type */}
        <div className="form-group">
          <span className="form-label">Type</span>
          <div className="type-grid">
            {TRACKER_TYPES.map((t) => (
              <label key={t.value} className="type-option" htmlFor={`type-${t.value}`}>
                <input
                  id={`type-${t.value}`}
                  type="radio"
                  name="type"
                  value={t.value}
                  className="type-radio"
                  defaultChecked={t.value === 'checkbox'}
                />
                <div className="type-option-content">
                  <span className="type-icon">{t.icon}</span>
                  <span className="type-label">{t.label}</span>
                  <span className="type-desc">{t.desc}</span>
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Goal + Unit */}
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="goal_value" className="form-label">
              Daily / Monthly Goal <span className="form-optional">(optional)</span>
            </label>
            <input
              id="goal_value"
              name="goal_value"
              type="number"
              step="any"
              min="0"
              placeholder="e.g. 30, 5000, 100"
              className="form-input"
            />
          </div>
          <div className="form-group">
            <label htmlFor="unit" className="form-label">
              Unit <span className="form-optional">(optional)</span>
            </label>
            <input
              id="unit"
              name="unit"
              type="text"
              placeholder="minutes, rupees, reps…"
              className="form-input"
            />
          </div>
        </div>

        <SubmitButton label="Create Tracker" pendingLabel="Creating…" />
      </form>
    </div>
  )
}
