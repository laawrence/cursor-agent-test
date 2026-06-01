import { useCallback, useMemo, useState } from 'react'
import type { JournalEntry } from '../types'
import { computeStreak } from '../utils/dates'
import { loadEntries, saveEntries } from '../utils/storage'

function sortEntries(entries: JournalEntry[]): JournalEntry[] {
  return [...entries].sort((a, b) => b.id.localeCompare(a.id))
}

export function useJournal() {
  const [entries, setEntries] = useState<JournalEntry[]>(() => sortEntries(loadEntries()))

  const persist = useCallback((next: JournalEntry[]) => {
    const sorted = sortEntries(next)
    setEntries(sorted)
    saveEntries(sorted)
  }, [])

  const upsertEntry = useCallback(
    (entry: JournalEntry) => {
      const without = entries.filter((e) => e.id !== entry.id)
      persist([...without, entry])
    },
    [entries, persist],
  )

  const deleteEntry = useCallback(
    (id: string) => {
      persist(entries.filter((e) => e.id !== id))
    },
    [entries, persist],
  )

  const streak = useMemo(() => computeStreak(entries), [entries])

  return { entries, upsertEntry, deleteEntry, streak }
}
