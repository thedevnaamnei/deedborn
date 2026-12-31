import type { CSSProperties } from 'react'

const glyphs = { sword: '⚔', shield: '⛨', spear: '↟', axe: '⚒', bow: '➶', staff: '⚚', tome: '▤', club: '♣', bash: '✷', spell: '✦', scrap: '◆', hunt: '✧', mend: '+', trip: '↪' }
const paintedIcons = { sword: '0%', shield: '50%', bash: '100%' } as const

export function Icon({ kind }: { kind: keyof typeof glyphs }) {
  if (kind === 'club') return <span className="icon icon-club" aria-hidden="true" />
  if (kind === 'sword' || kind === 'shield' || kind === 'bash') {
    return <span className={`icon icon-painted icon-${kind}`} style={{ '--icon-offset': paintedIcons[kind] } as CSSProperties} aria-hidden="true" />
  }
  return <span className={`icon icon-${kind}`} aria-hidden="true">{glyphs[kind]}</span>
}

export function Progress({ label, value, max, className = '' }: { label: string; value: number; max: number; className?: string }) {
  return <div className={`meter ${className}`} role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={max}>
    <span className="meter-fill" style={{ width: `${value / max * 100}%` }} />
    <span className="meter-value">{value} / {max}</span>
  </div>
}
