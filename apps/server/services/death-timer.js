// Time a player gets to resolve a check before losing the game
export const DEATH_TIMER_MS = 10000

export function teamsUnderFire(engine) {
  return engine.teamsWithKings().filter(team => engine.isInCheck(team).inCheck)
}

export function deathTimerLoss(status, loser, teams) {
  return {
    ...status,
    gameOver: true,
    gameOverReason: 'death_timer',
    loser,
    winner: teams.filter(team => team !== loser)
  }
}

// Tracks a deadline for every team whose king is under fire.
// Deadlines freeze while the game is paused.
export class DeathTimer {
  constructor(durationMs = DEATH_TIMER_MS) {
    this.durationMs = durationMs
    this.deadlines = new Map()
    this.pausedAt = null
  }

  update(teamsUnderFire, now = Date.now()) {
    this.clearResolved(teamsUnderFire)
    this.startNew(teamsUnderFire, this.pausedAt ?? now)
  }

  pause(now = Date.now()) {
    this.pausedAt ??= now
  }

  resume(now = Date.now()) {
    if (this.pausedAt === null) return
    this.shiftDeadlines(now - this.pausedAt)
    this.pausedAt = null
  }

  isPaused() {
    return this.pausedAt !== null
  }

  expiredTeams(now = Date.now()) {
    if (this.isPaused()) return []
    return [...this.deadlines]
      .filter(([, deadline]) => deadline <= now)
      .map(([team]) => team)
  }

  expiredTeam(now = Date.now()) {
    return this.expiredTeams(now)[0] ?? null
  }

  nextDeadline() {
    if (this.isPaused() || this.deadlines.size === 0) return null
    return Math.min(...this.deadlines.values())
  }

  snapshot() {
    return {
      durationMs: this.durationMs,
      pausedAt: this.pausedAt,
      deadlines: Object.fromEntries(this.deadlines)
    }
  }

  clearResolved(teamsUnderFire) {
    for (const team of this.deadlines.keys()) {
      if (!teamsUnderFire.includes(team)) this.deadlines.delete(team)
    }
  }

  startNew(teamsUnderFire, startedAt) {
    for (const team of teamsUnderFire) {
      if (!this.deadlines.has(team)) this.deadlines.set(team, startedAt + this.durationMs)
    }
  }

  shiftDeadlines(ms) {
    for (const [team, deadline] of this.deadlines) {
      this.deadlines.set(team, deadline + ms)
    }
  }
}
