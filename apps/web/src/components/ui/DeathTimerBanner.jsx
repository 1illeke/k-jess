import { useEffect, useState } from 'react'
import './DeathTimerBanner.css'

const TICK_MS = 100

// Shows a countdown for every king that is under fire.
// The checked player loses when their countdown reaches zero.
export default function DeathTimerBanner({ deathTimer, playerOrientation }) {
  const active = hasDeadlines(deathTimer)
  const now = useNow(active)
  if (!active) return null

  const clockTime = deathTimer.pausedAt ?? now
  return (
    <div className="death-timer-banners">
      {Object.entries(deathTimer.deadlines).map(([team, deadline]) => (
        <DeathTimerRow
          key={team}
          mine={Number(team) === playerOrientation}
          remainingMs={deadline - clockTime}
          durationMs={deathTimer.durationMs}
        />
      ))}
    </div>
  )
}

function DeathTimerRow({ mine, remainingMs, durationMs }) {
  const remaining = Math.max(0, remainingMs)
  const seconds = (remaining / 1000).toFixed(1)
  const percent = (remaining / durationMs) * 100

  return (
    <div className={`death-timer ${mine ? 'death-timer--mine' : ''}`}>
      <div className="death-timer__label">
        <span>{mine ? 'Your king is under fire!' : 'Enemy king under fire'}</span>
        <span className="death-timer__seconds">{seconds}s</span>
      </div>
      <div className="death-timer__bar" style={{ width: `${percent}%` }} />
    </div>
  )
}

function hasDeadlines(deathTimer) {
  return Object.keys(deathTimer?.deadlines ?? {}).length > 0
}

function useNow(active) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (!active) return
    setNow(Date.now())
    const id = setInterval(() => setNow(Date.now()), TICK_MS)
    return () => clearInterval(id)
  }, [active])

  return now
}
