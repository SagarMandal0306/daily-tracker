import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { updateTracker } from '@/app/actions/trackers'
import SubmitButton from '@/components/SubmitButton'

export const metadata: Metadata = {
  title: 'Edit Tracker — Solo Leveling',
}

interface Props {
  params: Promise<{ id: string }>
}

const TYPE_INFO: Record<string, { icon: string; label: string; goalLabel: string; unitHint: string }> = {
  checkbox: { icon: '✓', label: 'Habit / Checkbox', goalLabel: 'Daily Target', unitHint: 'done' },
  time:     { icon: '⏱', label: 'Time',             goalLabel: 'Daily Goal (minutes)', unitHint: 'minutes' },
  money:    { icon: '₹', label: 'Money / Expense',  goalLabel: 'Monthly Budget (₹)', unitHint: 'rupees' },
  number:   { icon: '#', label: 'Number / Count',   goalLabel: 'Daily Goal', unitHint: 'count' },
}

const TYPE_COLORS: Record<string, string> = {
  checkbox: 'emerald',
  time: 'sky',
  money: 'amber',
  number: 'violet',
}

export default async function EditTrackerPage({ params }: Props) {
  const { id } = await params
  const { data: tracker } = await supabase
    .from('trackers')
    .select('*')
    .eq('id', id)
    .single()

  if (!tracker) notFound()

  const typeInfo = TYPE_INFO[tracker.type] ?? TYPE_INFO.number
  const color = TYPE_COLORS[tracker.type] ?? 'indigo'
  const updateTrackerWithId = updateTracker.bind(null, id)

  return (
    <div className="page-container page-container--narrow">
      <div className="page-header">
        <div>
          <Link href={`/trackers/${id}`} className="btn-ghost">← Back</Link>
          <h1 className="page-title" style={{ marginTop: '0.5rem' }}>Edit Tracker</h1>
          <p className="page-subtitle">Update your tracker settings</p>
        </div>
      </div>

      {/* Read-only type badge */}
      <div className="edit-type-banner">
        <span className="edit-type-icon">{typeInfo.icon}</span>
        <div>
          <span className={`tracker-type-badge tracker-type-badge--${color}`}>{typeInfo.label}</span>
          <p className="edit-type-note">Tracker type cannot be changed after creation</p>
        </div>
      </div>

      <form action={updateTrackerWithId} className="form-card">
        {/* Name */}
        <div className="form-group">
          <label htmlFor="edit-name" className="form-label">Tracker Name</label>
          <input
            id="edit-name"
            name="name"
            type="text"
            defaultValue={tracker.name}
            required
            className="form-input"
            autoFocus
          />
        </div>

        {/* Goal + Unit */}
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="edit-goal" className="form-label">
              {typeInfo.goalLabel} <span className="form-optional">(optional)</span>
            </label>
            <input
              id="edit-goal"
              name="goal_value"
              type="number"
              step="any"
              min="0"
              defaultValue={tracker.goal_value ?? ''}
              placeholder="e.g. 30, 5000"
              className="form-input"
            />
          </div>
          <div className="form-group">
            <label htmlFor="edit-unit" className="form-label">
              Unit <span className="form-optional">(optional)</span>
            </label>
            <input
              id="edit-unit"
              name="unit"
              type="text"
              defaultValue={tracker.unit ?? ''}
              placeholder={typeInfo.unitHint}
              className="form-input"
            />
          </div>
        </div>

        <SubmitButton label="Save Changes" pendingLabel="Saving…" />
      </form>
    </div>
  )
}
