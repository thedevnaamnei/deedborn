import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { AvatarArt } from './AvatarArt'
import { clearing, goblin, troll } from './art'
import { actions, actionDetails, actionName, availableActions, canUseAction, enemyExperience, enemyIntent, playTurn, startBattle, stats, weaponSpell, LEVEL_CAP, type Action, type Character, type Enemy } from './game'
import { Icon, Progress } from './ui'

export type RewardState = 'idle' | 'saving' | 'saved' | 'error'

interface BattleProps {
  character: Character
  enemy: Enemy
  reward: RewardState
  error: string
  conflict: boolean
  onVictory: () => void
  onLeave: () => void
  onReload: () => void
}

export function Battle({ character, enemy, reward, error, conflict, onVictory, onLeave, onReload }: BattleProps) {
  const [battle, setBattle] = useState(() => startBattle(character, enemy))
  const [selection, setSelection] = useState<Action>('strike')
  const [inspected, setInspected] = useState<Action | null>(null)
  const [search, setSearch] = useState('')
  const [stage, setStage] = useState<'player' | 'troll' | null>(null)
  const [played, setPlayed] = useState<Action>('strike')
  const timers = useRef<number[]>([])
  const busy = useRef(false)
  const board = useRef<HTMLElement>(null)
  const skillStrip = useRef<HTMLDivElement>(null)
  const lastLogLine = useRef<HTMLParagraphElement>(null)
  const [hintPosition, setHintPosition] = useState({ left: 12, arrow: 30 })
  const choices = availableActions(character).filter(id => actionName(character, id).toLowerCase().includes(search.trim().toLowerCase()))
  const selected = choices.includes(selection) ? selection : choices[0]
  const detail = inspected && choices.includes(inspected) ? inspected : selected
  const intent = enemyIntent(enemy, battle.turn)
  const rewardXP = character.level === LEVEL_CAP ? 0 : enemyExperience(enemy.level)

  useEffect(() => () => timers.current.forEach(window.clearTimeout), [])
  useEffect(() => {
    const line = lastLogLine.current
    if (line?.parentElement) line.parentElement.scrollTop = line.parentElement.scrollHeight
  }, [battle.log])
  useLayoutEffect(() => {
    const stage = board.current
    const strip = skillStrip.current
    const card = detail && strip?.querySelector<HTMLElement>(`[data-skill="${detail}"]`)
    if (!stage || !strip || !card) return
    const placeHint = () => {
      const bounds = stage.getBoundingClientRect()
      const cardBounds = card.getBoundingClientRect()
      const target = cardBounds.left + cardBounds.width / 2 - bounds.left
      const width = Math.min(320, bounds.width - 24)
      const left = Math.min(bounds.width - width - 12, Math.max(12, target - width / 2))
      const arrow = Math.min(width - 26, Math.max(14, target - left))
      setHintPosition({ left, arrow })
    }
    placeHint()
    const observer = new ResizeObserver(placeHint)
    observer.observe(stage)
    strip.addEventListener('scroll', placeHint, { passive: true })
    return () => { observer.disconnect(); strip.removeEventListener('scroll', placeHint) }
  }, [detail, search, battle.outcome])

  function act() {
    if (busy.current || !selected || !canUseAction(character, battle, selected)) return
    const next = playTurn(character, enemy, battle, selected)
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const playerDuration = reduced ? 0 : 260
    const trollDuration = reduced ? 0 : 240
    const reply = next.outcome !== 'victory' && intent.damage > 0
    busy.current = true
    setPlayed(selected)
    setStage('player')
    timers.current = [window.setTimeout(() => {
      if (reply) {
        setStage('troll')
        timers.current.push(window.setTimeout(finishTurn, trollDuration))
      } else finishTurn()
    }, playerDuration)]

    function finishTurn() {
      busy.current = false
      setStage(null)
      setBattle(next)
      if (next.outcome === 'victory') onVictory()
    }
  }

  return <main className="battle-page">
    <h1 className="visually-hidden">{enemy.place}</h1>
    <section className="battleboard" ref={board} aria-label={`${enemy.name} encounter`}>
      <div className="battlefield" style={{ '--stage-art': `url(${clearing})` } as CSSProperties}>
        <div className="battle-hud">
          <div className="health-card"><strong>{character.name}</strong><Progress label="Player health" value={battle.health} max={stats(character).health} /></div>
          <div className="turn-label">{battle.outcome === 'victory' ? 'Victory' : battle.outcome === 'defeat' ? 'Defeat' : stage === 'troll' ? 'Enemy turn' : stage ? 'Your move' : 'Your turn'}</div>
          <div className="health-card enemy-health"><strong>{enemy.name} · Lv. {enemy.level}</strong><Progress label={`${enemy.name} health`} value={battle.enemyHealth} max={enemy.health} /></div>
        </div>
        {weaponSpell(character.equipped) && <div className="mana-slip"><span>Mana</span><Progress label="Player mana" value={battle.mana} max={stats(character).mana} className="mana-meter" /></div>}
        <div className={`fighter hero-fighter${stage === 'player' ? ` move-${played}` : ''}${battle.outcome === 'defeat' ? ' down' : ''}`}>
          <div className="ground-shadow" /><AvatarArt avatar={character.avatar} weapon={character.equipped} className="hero-sprite" />
        </div>
        <div className={`fighter troll-fighter${enemy.id === 'goblin' ? ' goblin-fighter' : ''}${stage === 'troll' ? ' move-troll' : ''}${battle.outcome === 'victory' ? ' down' : ''}`}>
          {!stage && !battle.outcome && intent.heavy && <div className="warning-marks" aria-hidden="true"><i /><i /><i /></div>}
          <div className="ground-shadow" /><img className="troll-sprite" src={enemy.id === 'goblin' ? goblin : troll} alt="" />
        </div>
        {!battle.outcome && <div className={`intent ${intent.heavy ? 'intent-heavy' : ''}`} aria-label="Enemy intent">
          <strong>{intent.name}</strong><span>{intent.damage ? ` · ${intent.damage} incoming` : ' · No attack'}</span>
        </div>}
      </div>

      {battle.outcome ? <div className="battle-result paper">
        <div>
          <h2>{battle.outcome === 'victory' ? 'Encounter won' : 'Driven back to the trail'}</h2>
          <p>{battle.outcome === 'victory' ? `+${rewardXP} XP · ${enemy.scrap} Iron Scrap${reward === 'saved' ? ' · Saved' : ''}` : 'Return to Ashford to change equipment or try another encounter.'}</p>
          {error && <p className="battle-error" role="alert">{error}</p>}
        </div>
        {conflict ? <button className="button primary" onClick={onReload}>Return to Menu</button>
          : reward === 'error' ? <button className="button primary" onClick={onVictory}>Retry Save</button>
          : <button className="button primary" disabled={battle.outcome === 'victory' && reward !== 'saved'} onClick={onLeave}>{reward === 'saving' ? 'Saving reward…' : 'Return to the Road'}</button>}
      </div> : <div className="battle-controls paper">
        <div className="skill-picker">
          <div className="battle-search"><label><span className="visually-hidden">Search skills</span><input className="text-input" value={search} placeholder="Search skills" onChange={event => setSearch(event.target.value)} /></label><small>{choices.length} {choices.length === 1 ? 'skill' : 'skills'}</small></div>
          <div className="skill-strip" ref={skillStrip} aria-label="Available skills">
            {choices.map(id => <button key={id} data-skill={id} className="skill-card" aria-pressed={selected === id} disabled={!!stage}
              onClick={() => { setSelection(id); setInspected(null) }} onMouseEnter={() => setInspected(id)} onMouseLeave={() => setInspected(null)} onFocus={() => setInspected(id)} onBlur={() => setInspected(null)}>
              <Icon kind={actions[id].icon} /><strong>{actionName(character, id)}</strong>
            </button>)}
            {!choices.length && <p className="no-skills">No skills match.</p>}
          </div>
          <button className="button primary use-skill" disabled={!selected || !!stage || !canUseAction(character, battle, selected)} onClick={act}>{selected ? `Use ${actionName(character, selected)}` : 'Use Skill'}</button>
        </div>
        {detail && !stage && <p className="skill-description" style={{ '--hint-left': `${hintPosition.left}px`, '--hint-arrow': `${hintPosition.arrow}px` } as CSSProperties}>
          <strong>{actionName(character, detail)}</strong><span>{actionDetails(character, battle, detail)}</span>
        </p>}
      </div>}
    </section>
    <footer className="battle-footer">
      <section className="battle-log" aria-label="Battle log">
        <h2>Battle Log</h2>
        <div role="log" aria-live="polite" aria-relevant="additions text" className="log-lines">
          {battle.log.map((line, index) => <p key={`${battle.turn - battle.log.length + index}-${line}`} ref={index === battle.log.length - 1 ? lastLogLine : undefined}>{line}</p>)}
        </div>
      </section>
      {!battle.outcome && <button className="button quiet" disabled={!!stage} onClick={onLeave}>‹ Leave Hunt</button>}
    </footer>
  </main>
}
