import { useMemo, useState } from 'react'
import { BottomNav } from './components/BottomNav'
import { Header } from './components/Header'
import { HistoryView } from './components/HistoryView'
import { TodayView } from './components/TodayView'
import { useJournal } from './hooks/useJournal'
import type { Tab } from './types'
import { toDateKey } from './utils/dates'
import './App.css'

function App() {
  const [tab, setTab] = useState<Tab>('today')
  const { entries, upsertEntry, deleteEntry, streak } = useJournal()

  const todayKey = toDateKey()
  const todayEntry = useMemo(
    () => entries.find((e) => e.id === todayKey),
    [entries, todayKey],
  )

  return (
    <div className="app-shell">
      <Header streak={streak} />
      <main className="app-main">
        {tab === 'today' ? (
          <TodayView todayEntry={todayEntry} onSave={upsertEntry} />
        ) : (
          <HistoryView entries={entries} onDelete={deleteEntry} />
        )}
      </main>
      <BottomNav active={tab} onChange={setTab} />
    </div>
  )
}

export default App
