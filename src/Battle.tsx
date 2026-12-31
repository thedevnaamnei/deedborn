import { useEffect, useRef, useState } from 'react'
import { AvatarArt } from './AvatarArt'
import { clearing, troll } from './art'
import { actions, actionDetails, availableActions, canUseAction, playTurn, startBattle, stats, trollIntent, TROLL_HEALTH, XP_PER_HUNT, type Action, type Character } from './game'
import { Icon, Progress } from './ui'

export type RewardState = 'idle' | 'saving' | 'saved' | 'error'

interface BattleProps {
  character: Character
  reward: RewardState
  error: string
  conflict: boolean
  onVictory: () => void
  onLeave: () => void
  onReload: () => void
}

export function Battle({ character, reward, error, conflict, onVictory, onLeave, onReload }: BattleProps) {
  const [battle, setBattle] = useState(() => startBattle(character))
  const [selection, setSelection] = useState<Action>('strike')
  const [inspected, setInspected] = useState<Action | null>(null)
  const [search, setSearch] = useState('')
  const [stage, setStage] = useState<'player' | 'troll' | null>(null)
  const [played, setPlayed] = useState<Action>('strike')
  const timers = useRef<number[]>([])
  const busy = useRef(false)
  const lastLogLine = useRef<HTMLParagraphElement>(null)
  const choices = availableActions(character).filter(id => actions[id].name.toLowerCase().includes(search.trim().toLowerCase()))
  const selected = choices.includes(selection) ? selection : choices[0]
  const detail = inspected && choices.includes(inspected) ? inspected : selected
  const intent = trollIntent(battle.turn)

  useEffect(() => () => timers.current.forEach(window.clearTimeout), [])
  useEffect(() => {
    const line = lastLogLine.current
    if (line?.parentElement) line.parentElement.scrollTop = line.parentElement.scrollHeight
  }, [battle.log])

  function act() {
    if (busy.current || !selected || !canUseAction(character, battle, selected)) return
    const next = playTurn(character, battle, selected)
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

  return <main className="interior battle-page page-width">
    <header className="page-heading battle-heading">
      <div><p className="eyebrow">The Road to Ashford</p><h1>The Ruined Arch</h1></div>
      <button className="button quiet" disabled={!!stage || !!battle.outcome} onClick={onLeave}>‹ Leave Hunt</button>
    </header>
    <section className="battleboard" aria-label="Troll hunt">
      <div className="battlefield" style={{ backgroundImage: `url(${clearing})` }}>
        <div className="battle-hud">
          <div className="health-card"><strong>{character.name}</strong><Progress label="Player health" value={battle.health} max={stats(character).health} /></div>
          <div className="turn-label">{battle.outcome === 'victory' ? 'Victory' : battle.outcome === 'defeat' ? 'Defeat' : stage === 'troll' ? 'Troll’s turn' : stage ? 'Your move' : 'Your turn'}</div>
          <div className="health-card enemy-health"><strong>Moss Troll</strong><Progress label="Troll health" value={battle.trollHealth} max={TROLL_HEALTH} /></div>
        </div>
        <div className={`fighter hero-fighter${stage === 'player' ? ` move-${played}` : ''}${battle.outcome === 'defeat' ? ' down' : ''}`}>
          <div className="ground-shadow" /><AvatarArt avatar={character.avatar} weapon={character.equipped} className="hero-sprite" />
        </div>
        <div className={`fighter troll-fighter${stage === 'troll' ? ' move-troll' : ''}${battle.outcome === 'victory' ? ' down' : ''}`}>
          <div className="ground-shadow" /><img className="troll-sprite" src={troll} alt="" />
        </div>
        {!battle.outcome && <div className={`intent ${intent.damage >= 10 ? 'intent-heavy' : ''}`} aria-label="Enemy intent">
          <strong>{intent.name}</strong><span>{intent.damage ? ` · ${intent.damage} incoming` : ' · No attack'}</span>
        </div>}
      </div>

      {battle.outcome ? <div className="battle-result paper">
        <div>
          <h2>{battle.outcome === 'victory' ? 'Hunt complete' : 'Driven back to camp'}</h2>
          <p>{battle.outcome === 'victory' ? `+${XP_PER_HUNT} XP · 1 Iron Scrap${reward === 'saved' ? ' · Saved' : ''}` : 'Rest at camp and choose your equipment before trying again.'}</p>
          {error && <p className="battle-error" role="alert">{error}</p>}
        </div>
        {conflict ? <button className="button primary" onClick={onReload}>Return to Menu</button>
          : reward === 'error' ? <button className="button primary" onClick={onVictory}>Retry Save</button>
          : <button className="button primary" disabled={battle.outcome === 'victory' && reward !== 'saved'} onClick={onLeave}>{reward === 'saving' ? 'Saving reward…' : 'Return to Camp'}</button>}
      </div> : <div className="battle-controls paper">
        <div className="skill-picker">
          <label className="battle-search"><span>Search skills</span><input className="text-input" value={search} placeholder="Search skills" onChange={event => setSearch(event.target.value)} /></label>
          <div className="skill-strip" aria-label="Available skills">
            {choices.map(id => <button key={id} className="skill-card" aria-pressed={selected === id} disabled={!!stage}
              onClick={() => { setSelection(id); setInspected(null) }} onMouseEnter={() => setInspected(id)} onMouseLeave={() => setInspected(null)} onFocus={() => setInspected(id)} onBlur={() => setInspected(null)}>
              <Icon kind={actions[id].icon} /><strong>{actions[id].name}</strong>
            </button>)}
            {!choices.length && <p className="no-skills">No skills match.</p>}
          </div>
          <button className="button primary use-skill" disabled={!selected || !!stage || !canUseAction(character, battle, selected)} onClick={act}>{selected ? `Use ${actions[selected].name}` : 'Use Skill'}</button>
        </div>
        {detail && <p className="skill-description"><strong>{actions[detail].name}</strong> {actionDetails(character, battle, detail)}</p>}
      </div>}
    </section>
    <section className="battle-log" aria-label="Battle log">
      <h2>Battle Log</h2>
      <div role="log" aria-live="polite" aria-relevant="additions text" className="log-lines">
        {battle.log.map((line, index) => <p key={`${battle.turn - battle.log.length + index}-${line}`} ref={index === battle.log.length - 1 ? lastLogLine : undefined}>{line}</p>)}
      </div>
    </section>
  </main>
}
