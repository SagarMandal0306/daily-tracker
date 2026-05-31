import Link from 'next/link'
import { getTrackers } from './actions/trackers'
import { getEntriesForTracker } from './actions/entries'
import TrackerCard from '@/components/TrackerCard'

export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  const trackers = await getTrackers()

  // Fetch entries for all trackers in parallel
  const entriesMap = await Promise.all(
    trackers.map(async (tracker) => ({
      trackerId: tracker.id,
      entries: await getEntriesForTracker(tracker.id),
    })),
  )

  const entriesByTracker = Object.fromEntries(
    entriesMap.map(({ trackerId, entries }) => [trackerId, entries]),
  )

  const today = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  return (
    <div className="page-container">
      {/* Page header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">{today}</p>
        </div>
        <Link href="/trackers/new" className="btn-primary btn-primary--lg" id="new-tracker-btn">
          + New Tracker
        </Link>
      </div>

      {/* Tracker grid */}
      {trackers.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">◆</div>
          <h2 className="empty-state-title">No trackers yet</h2>
          <p className="empty-state-desc">
            Create your first tracker to start building your personal operating system.
          </p>
          <Link href="/trackers/new" className="btn-primary" id="create-first-tracker">
            Create First Tracker
          </Link>
        </div>
      ) : (
        <div className="tracker-grid">
          {trackers.map((tracker) => (
            <TrackerCard
              key={tracker.id}
              tracker={tracker}
              entries={entriesByTracker[tracker.id] ?? []}
            />
          ))}
        </div>
      )}
    </div>
  )
}
