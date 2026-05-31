import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { addEntry } from '@/app/actions/entries'
import SubmitButton from '@/components/SubmitButton'

export const metadata: Metadata = {
  title: 'Log Entry — Solo Leveling',
}

interface Props {
  params: Promise<{ id: string }>
}

const TYPE_HINTS: Record<string, { label: string; placeholder: string; type: string; step: string }> = {
  checkbox: { label: 'Completed?', placeholder: '1 = done, 0 = skip', type: 'number', step: '1' },
  time:     { label: 'Duration (minutes)', placeholder: 'e.g. 30', type: 'number', step: '1' },
  money:    { label: 'Amount (₹)', placeholder: 'e.g. 150', type: 'number', step: '0.01' },
  number:   { label: 'Value', placeholder: 'e.g. 50', type: 'number', step: 'any' },
}

export default async function AddEntryPage({ params }: Props) {
  const { id } = await params
  const { data: tracker } = await supabase
    .from('trackers')
    .select('*')
    .eq('id', id)
    .single()

  if (!tracker) notFound()

  const hint = TYPE_HINTS[tracker.type] ?? TYPE_HINTS.number
  const today = new Date().toISOString().split('T')[0]

  const addEntryWithId = addEntry.bind(null, id)

  const TYPE_COLORS: Record<string, string> = {
    checkbox: 'emerald',
    time: 'sky',
    money: 'amber',
    number: 'violet',
  }
  const color = TYPE_COLORS[tracker.type] ?? 'indigo'

  return (
    <div className="page-container page-container--narrow">
      <div className="page-header">
        <div>
          <Link href={`/trackers/${id}`} className="btn-ghost">← Back</Link>
          <h1 className="page-title" style={{ marginTop: '0.5rem' }}>Log Entry</h1>
          <p className="page-subtitle">
            <span className={`tracker-type-badge tracker-type-badge--${color}`}>{tracker.name}</span>
          </p>
        </div>
      </div>

      <form action={addEntryWithId} className="form-card">
        {/* Value */}
        <div className="form-group">
          <label htmlFor="value" className="form-label">{hint.label}</label>
          {tracker.type === 'checkbox' ? (
            <div className="checkbox-toggle-wrap">
              <label className="checkbox-toggle" htmlFor="checkbox-done">
                <input
                  id="checkbox-done"
                  type="radio"
                  name="value"
                  value="1"
                  defaultChecked
                  className="checkbox-radio"
                />
                <span className="checkbox-toggle-btn checkbox-toggle-done">✓ Done</span>
              </label>
              <label className="checkbox-toggle" htmlFor="checkbox-skip">
                <input
                  id="checkbox-skip"
                  type="radio"
                  name="value"
                  value="0"
                  className="checkbox-radio"
                />
                <span className="checkbox-toggle-btn checkbox-toggle-skip">✗ Skip</span>
              </label>
            </div>
          ) : (
            <div className="input-with-unit">
              <input
                id="value"
                name="value"
                type={hint.type}
                step={hint.step}
                min="0"
                placeholder={hint.placeholder}
                required
                className="form-input"
                autoFocus
              />
              {tracker.unit && <span className="input-unit">{tracker.unit}</span>}
            </div>
          )}
        </div>

        {/* Date */}
        <div className="form-group">
          <label htmlFor="entry_date" className="form-label">Date</label>
          <input
            id="entry_date"
            name="entry_date"
            type="date"
            defaultValue={today}
            max={today}
            required
            className="form-input"
          />
        </div>

        {/* Note */}
        <div className="form-group">
          <label htmlFor="note" className="form-label">
            Note <span className="form-optional">(optional)</span>
          </label>
          <textarea
            id="note"
            name="note"
            rows={3}
            placeholder="Any context or notes…"
            className="form-textarea"
          />
        </div>

        <SubmitButton label="Save Entry" pendingLabel="Saving…" />
      </form>
    </div>
  )
}
