import { useEffect, useState, type FormEvent } from 'react'
import type { JournalEntry } from '../types'
import { formatDisplayDate, toDateKey } from '../utils/dates'

interface TodayViewProps {
  todayEntry?: JournalEntry
  onSave: (entry: JournalEntry) => void
}

const PROMPTS = [
  'Something that made you smile',
  'A person you appreciate',
  'A small comfort you enjoyed',
]

export function TodayView({ todayEntry, onSave }: TodayViewProps) {
  const todayKey = toDateKey()
  const [items, setItems] = useState(['', '', ''])
  const [note, setNote] = useState('')
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (todayEntry) {
      const padded = [...todayEntry.items, '', '', ''].slice(0, 3)
      setItems(padded)
      setNote(todayEntry.note ?? '')
    } else {
      setItems(['', '', ''])
      setNote('')
    }
    setSaved(false)
  }, [todayEntry])

  const handleItemChange = (index: number, value: string) => {
    setSaved(false)
    setItems((prev) => prev.map((item, i) => (i === index ? value : item)))
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const filled = items.map((s) => s.trim()).filter(Boolean)
    if (filled.length === 0) return

    const entry: JournalEntry = {
      id: todayKey,
      date: todayKey,
      items: filled,
      note: note.trim() || undefined,
      updatedAt: new Date().toISOString(),
    }
    onSave(entry)
    setSaved(true)
  }

  const hasContent = items.some((s) => s.trim()) || note.trim()

  return (
    <section className="view today-view" aria-labelledby="today-heading">
      <h2 id="today-heading" className="sr-only">
        Today&apos;s gratitude
      </h2>
      <p className="date-label">{formatDisplayDate(todayKey)}</p>
      <p className="view-intro">
        Name three things you&apos;re grateful for today. Even the smallest moments count.
      </p>

      <form className="entry-form" onSubmit={handleSubmit}>
        <ol className="gratitude-list">
          {PROMPTS.map((prompt, index) => (
            <li key={prompt} className="gratitude-item">
              <label htmlFor={`gratitude-${index}`} className="item-label">
                {index + 1}. {prompt}
              </label>
              <textarea
                id={`gratitude-${index}`}
                className="gratitude-input"
                rows={2}
                placeholder="I am grateful for…"
                value={items[index]}
                onChange={(e) => handleItemChange(index, e.target.value)}
                enterKeyHint="next"
              />
            </li>
          ))}
        </ol>

        <div className="note-field">
          <label htmlFor="daily-note" className="item-label">
            Optional reflection
          </label>
          <textarea
            id="daily-note"
            className="gratitude-input note-input"
            rows={3}
            placeholder="How does gratitude feel today?"
            value={note}
            onChange={(e) => {
              setSaved(false)
              setNote(e.target.value)
            }}
          />
        </div>

        <button type="submit" className="primary-button" disabled={!hasContent}>
          {todayEntry ? 'Update entry' : 'Save today'}
        </button>

        {saved && (
          <p className="save-confirmation" role="status">
            Saved — thank you for pausing to reflect.
          </p>
        )}
      </form>
    </section>
  )
}
