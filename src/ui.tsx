const glyphs = { sword: '⚔', shield: '⛨', spear: '↟', bash: '✷', scrap: '◆', hunt: '✧' }

export function Icon({ kind }: { kind: keyof typeof glyphs }) {
  return <span className={`icon icon-${kind}`} aria-hidden="true">{glyphs[kind]}</span>
}

export function Progress({ label, value, max, className = '' }: { label: string; value: number; max: number; className?: string }) {
  return <div className={`meter ${className}`} role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={max}>
    <span className="meter-fill" style={{ width: `${value / max * 100}%` }} />
    <span className="meter-value">{value} / {max}</span>
  </div>
}
