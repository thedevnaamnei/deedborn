import { useEffect, useState, type CSSProperties } from 'react'
import { recoverVitals, recoveryRate, stats, type Character, type Vitals } from './game'

const glyphs = { sword: '⚔', shield: '⛨', spear: '↟', axe: '⚒', bow: '➶', staff: '⚚', tome: '▤', club: '♣', bash: '✷', spell: '✦', scrap: '◆', hunt: '✧', mend: '+', trip: '↪', weapon: '⚔', armor: '♜', ring: '◈', necklace: '♢', earring: '❦' }
const paintedIcons = { sword: '0%', shield: '50%', bash: '100%' } as const
const equipmentIcons = ['ring', 'necklace', 'earring', 'armor'] as const
const bottleColors = { healthPotion: '#ad4b3e', manaPotion: '#487499', armorPotion: '#718542', powerPotion: '#b87536' } as const
type Bottle = keyof typeof bottleColors

export function Icon({ kind }: { kind: keyof typeof glyphs | Bottle | 'coin' }) {
  if (kind === 'coin') return <span className="icon icon-coin" aria-hidden="true">✦</span>
  if (kind === 'healthPotion' || kind === 'manaPotion' || kind === 'armorPotion' || kind === 'powerPotion') {
    return <span className="icon icon-bottle" style={{ '--bottle-color': bottleColors[kind] } as CSSProperties} aria-hidden="true" />
  }
  if (kind === 'club') return <span className="icon icon-club" aria-hidden="true" />
  if (equipmentIcons.some(icon => icon === kind)) return <span className={`icon icon-item-art icon-${kind}`} aria-hidden="true" />
  if (kind === 'sword' || kind === 'shield' || kind === 'bash') {
    return <span className={`icon icon-painted icon-${kind}`} style={{ '--icon-offset': paintedIcons[kind] } as CSSProperties} aria-hidden="true" />
  }
  return <span className={`icon icon-${kind}`} aria-hidden="true">{glyphs[kind]}</span>
}

export function useRecoveredVitals(character: Character) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 500)
    return () => window.clearInterval(timer)
  }, [])
  return recoverVitals(character, now)
}

export function Coins({ amount, gain = false }: { amount: number; gain?: boolean }) {
  return <span className="wallet"><Icon kind="coin" /><span>{gain ? '+' : ''}{amount} {amount === 1 ? 'coin' : 'coins'}</span></span>
}

export function RecoveryMeters({ character, vitals }: { character: Character; vitals: Vitals }) {
  const maximum = stats(character)
  const rate = recoveryRate(character.checkpoint)
  return <div className="recovery-meters">
    <div className="recovery-values">
      <div><span>Health</span><Progress label="Current health" value={Math.floor(vitals.health)} max={maximum.health} /></div>
      <div><span>Mana</span><Progress label="Current mana" value={Math.floor(vitals.mana)} max={maximum.mana} className="mana-meter" /></div>
    </div>
    <small>{character.checkpoint === 'field' ? 'Field' : 'Town'} recovery · +1 HP / {rate.health}s · +1 mana / {rate.mana}s</small>
  </div>
}

export function Progress({ label, value, max, className = '' }: { label: string; value: number; max: number; className?: string }) {
  return <div className={`meter ${className}`} role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={max}>
    <span className="meter-fill" style={{ width: `${value / max * 100}%` }} />
    <span className="meter-value">{value} / {max}</span>
  </div>
}
