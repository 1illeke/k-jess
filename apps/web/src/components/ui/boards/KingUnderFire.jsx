import './KingUnderFire.css'

// Teams whose king is under fire, read from the server's death timer deadlines
export function teamsUnderFire(gameState) {
  return Object.keys(gameState?.deathTimer?.deadlines ?? {}).map(Number)
}

// Pulsing ring drawn on a king that is under fire: red for your own king, orange for an enemy's
export function KingUnderFireMarker({ mine }) {
  return <div className={`king-under-fire ${mine ? 'king-under-fire--mine' : ''}`} />
}
