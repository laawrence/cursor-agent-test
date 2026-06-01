import type { JournalEntry } from '../types'
import { formatShortDate } from '../utils/dates'

interface HistoryViewProps {
  entries: JournalEntry[]
  onDelete: (id: string) => void
}

export function HistoryView({ entries, onDelete }: HistoryViewProps) {
  if (entries.length === 0) {
    return (
      <section className="view history-view empty" aria-labelledby="history-heading">
        <h2 id="history-heading" className="view-title">
          Your journal
        </h2>
        <div className="empty-state">
          <span className="empty-icon" aria-hidden="true">
            ✿
          </span>
          <p>No entries yet. Start with today&apos;s three gratitudes.</p>
        </div>
      </section>
    )
  }

  return (
    <section className="view history-view" aria-labelledby="history-heading">
      <h2 id="history-heading" className="view-title">
        Your journal
      </h2>
      <p className="view-intro">{entries.length} moment{entries.length === 1 ? '' : 's'} of gratitude</p>

      <ul className="entry-list">
        {entries.map((entry) => (
          <li key={entry.id} className="entry-card">
            <div className="entry-card-header">
              <time dateTime={entry.date}>{formatShortDate(entry.id)}</time>
              <button
                type="button"
                className="delete-button"
                onClick={() => {
                  if (window.confirm('Delete this entry?')) onDelete(entry.id)
                }}
                aria-label={`Delete entry from ${formatShortDate(entry.id)}`}
              >
                Delete
              </button>
            </div>
            <ul className="entry-items">
              {entry.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            {entry.note && <p className="entry-note">{entry.note}</p>}
          </li>
        ))}
      </ul>
    </section>
  )
}
