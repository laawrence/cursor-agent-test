export interface JournalEntry {
  /** Calendar date key (YYYY-MM-DD) */
  id: string
  date: string
  items: string[]
  note?: string
  updatedAt: string
}

export type Tab = 'today' | 'history'
