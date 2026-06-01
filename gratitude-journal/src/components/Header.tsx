import { getGreeting } from '../utils/dates'

interface HeaderProps {
  streak: number
}

export function Header({ streak }: HeaderProps) {
  return (
    <header className="app-header">
      <div>
        <p className="greeting">{getGreeting()}</p>
        <h1 className="app-title">Grateful</h1>
      </div>
      {streak > 0 && (
        <div className="streak-badge" aria-label={`${streak} day streak`}>
          <span className="streak-icon" aria-hidden="true">
            ✦
          </span>
          <span className="streak-count">{streak}</span>
          <span className="streak-label">day{streak === 1 ? '' : 's'}</span>
        </div>
      )}
    </header>
  )
}
