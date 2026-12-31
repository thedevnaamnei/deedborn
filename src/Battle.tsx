import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react'
import { AvatarArt } from './AvatarArt'
import { clearing, goblin, troll } from './art'
import { actions, actionDetails, actionName, availableActions, canUseAction, encounterEnemy, encounterExperience, enemyIntent, lootDetails, playTurn, rollEncounterLoot, startBattle, stats, weaponSpell, LEVEL_CAP, type Action, type BattleEntry, type Character, type Encounter, type InventoryItem, type LootItem } from './game'
import { Icon, Progress } from './ui'

export type RewardState = 'idle' | 'saving' | 'saved' | 'error'

interface BattleProps {
  character: Character
  encounter: Encounter
  reward: RewardState
  error: string
  conflict: boolean
  onVictory: (loot: readonly LootItem[]) => void
  onLeave: () => void
  onInventory: (item: InventoryItem) => void
  onReload: () => void
}

export function Battle({ character, encounter, reward, error, conflict, onVictory, onLeave, onInventory, onReload }: BattleProps) {
  const [enemy] = useState(() => encounterEnemy(encounter))
  const [loot, setLoot] = useState<LootItem[]>([])
  const [battle, setBattle] = useState(() => startBattle(character, enemy))
  const [selection, setSelection] = useState<Action>('strike')
  const [inspected, setInspected] = useState<Action | null>(null)
  const [search, setSearch] = useState('')
  const [stage, setStage] = useState<'player' | 'troll' | null>(null)
  const [played, setPlayed] = useState<Action>('strike')
  const [journal, setJournal] = useState(false)
  const timers = useRef<number[]>([])
  const busy = useRef(false)
  const lastTap = useRef<{ action: Action; time: number } | null>(null)
  const board = useRef<HTMLElement>(null)
  const skillStrip = useRef<HTMLDivElement>(null)
  const [hintPosition, setHintPosition] = useState({ left: 12, arrow: 30 })
  const choices = availableActions(character).filter(id => actionName(character, id).toLowerCase().includes(search.trim().toLowerCase()))
  const selected = choices.includes(selection) ? selection : choices[0]
  const detail = inspected && choices.includes(inspected) ? inspected : selected
  const intent = enemyIntent(enemy, battle.turn)
  const rewardXP = character.level === LEVEL_CAP ? 0 : encounterExperience(encounter)
  const showsMana = Boolean(weaponSpell(character.equipped)) || character.learned.some(skill => skill === 'mend' || skill === 'kindle')
  const lastEntry = battle.log.at(-1)!

  useEffect(() => () => timers.current.forEach(window.clearTimeout), [])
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

  function chooseMove(action: Action, event: MouseEvent<HTMLButtonElement>) {
    setSelection(action)
    setInspected(null)
    if (event.detail === 0) {
      lastTap.current = null
      if (selected === action) act(action)
      return
    }
    const time = performance.now()
    const previous = lastTap.current
    if (previous?.action === action && (time - previous.time <= 480 || event.detail === 2)) {
      lastTap.current = null
      act(action)
    } else lastTap.current = { action, time }
  }

  function act(action: Action) {
    if (busy.current || !canUseAction(character, battle, action)) return
    const next = playTurn(character, enemy, battle, action)
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const playerDuration = reduced ? 0 : 260
    const trollDuration = reduced ? 0 : 240
    const reply = next.outcome !== 'victory' && intent.damage > 0
    busy.current = true
    setPlayed(action)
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
      if (next.outcome === 'victory') {
        const rolled = rollEncounterLoot(encounter)
        setLoot(rolled)
        onVictory(rolled)
      }
    }
  }

  return <main className="battle-page">
    <h1 className="visually-hidden">{encounter.place}</h1>
    <section className="battleboard" ref={board} aria-label={`${enemy.name} encounter`}>
      <div className="battlefield" style={{ '--stage-art': `url(${clearing})` } as CSSProperties}>
        <div className="battle-hud">
          <div className="health-card"><strong>{character.name}</strong><Progress label="Player health" value={battle.health} max={stats(character).health} /></div>
          <div className="turn-label">{battle.outcome === 'victory' ? 'Victory' : battle.outcome === 'defeat' ? 'Defeat' : stage === 'troll' ? 'Enemy turn' : stage ? 'Your move' : 'Your turn'}</div>
          <div className="health-card enemy-health"><strong>{enemy.name} · Lv. {enemy.level}</strong><Progress label={`${enemy.name} health`} value={battle.enemyHealth} max={enemy.health} /></div>
        </div>
        {showsMana && <div className="mana-slip"><span>Mana</span><Progress label="Player mana" value={battle.mana} max={stats(character).mana} className="mana-meter" /></div>}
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
          {reward === 'saved' && loot.length > 0 && <ul className="loot-list" aria-label="Gear drops">{loot.map(item => {
            const details = lootDetails(item)
            const owned = item.kind === 'weapon' ? character.ownedWeapons.includes(item.id) : character.ownedArmor.includes(item.id)
            return <li key={item.id}><button className="loot-slip" onClick={() => onInventory(item)}><Icon kind={details.icon} /> <strong>{details.name}</strong>{owned && <small>Already owned</small>}</button></li>
          })}</ul>}
          {error && <p className="battle-error" role="alert">{error}</p>}
        </div>
        {conflict ? <button className="button primary" onClick={onReload}>Return to Menu</button>
          : reward === 'error' ? <button className="button primary" onClick={() => onVictory(loot)}>Retry Save</button>
          : <div className="battle-result-actions">
            {reward === 'saved' && <button className="button" onClick={() => onInventory(loot.at(-1) ?? { kind: 'material', id: 'scrap' })}>Open Inventory</button>}
            <button className="button primary" disabled={battle.outcome === 'victory' && reward !== 'saved'} onClick={onLeave}>{reward === 'saving' ? 'Saving reward…' : 'Return to the Road'}</button>
          </div>}
      </div> : <div className="battle-controls paper">
        <div className="skill-picker">
          <div className="battle-search"><label><span className="visually-hidden">Search skills</span><input className="text-input" value={search} placeholder="Search skills" onChange={event => setSearch(event.target.value)} /></label><small>{choices.length} {choices.length === 1 ? 'skill' : 'skills'}</small></div>
          <div className="skill-strip" ref={skillStrip} aria-label="Available skills">
            {choices.map(id => <button key={id} data-skill={id} className={`skill-card${canUseAction(character, battle, id) ? '' : ' spent'}`} aria-pressed={selected === id} disabled={!!stage}
              onClick={event => chooseMove(id, event)} onMouseEnter={() => setInspected(id)} onMouseLeave={() => setInspected(null)} onFocus={() => setInspected(id)} onBlur={() => setInspected(null)}>
              <Icon kind={actions[id].icon} /><strong>{actionName(character, id)}</strong>
            </button>)}
            {!choices.length && <p className="no-skills">No skills match.</p>}
          </div>
        </div>
        {detail && !stage && <p className="skill-description" style={{ '--hint-left': `${hintPosition.left}px`, '--hint-arrow': `${hintPosition.arrow}px` } as CSSProperties}>
          <strong>{actionName(character, detail)}</strong><span>{actionDetails(character, battle, detail)}</span>
          {canUseAction(character, battle, detail) && <small className="move-gesture"><span className="mouse-gesture">Double-click to use</span><span className="tap-gesture">Double-tap to use</span></small>}
        </p>}
      </div>}
    </section>
    <footer className="battle-footer">
      <button className="button quiet battle-log-tab" onClick={() => setJournal(true)}>Battle Log</button>
      <p className={`battle-recap recap-${lastEntry.actor}`} role="status">{lastEntry.text}</p>
      {!battle.outcome && <button className="button quiet" disabled={!!stage} onClick={onLeave}>‹ Leave Hunt</button>}
    </footer>
    {journal && <BattleJournal entries={battle.log} enemy={enemy.name} place={encounter.place} onClose={() => setJournal(false)} />}
  </main>
}

function BattleJournal({ entries, enemy, place, onClose }: { entries: BattleEntry[]; enemy: string; place: string; onClose: () => void }) {
  const book = useRef<HTMLDialogElement>(null)
  const pages = new Map<number, BattleEntry[]>()
  for (const entry of entries) {
    const page = pages.get(entry.turn) ?? []
    page.push(entry)
    pages.set(entry.turn, page)
  }
  useEffect(() => { book.current?.showModal() }, [])

  return <dialog ref={book} className="battle-journal paper" aria-labelledby="journal-title" onCancel={event => { event.preventDefault(); onClose() }}>
    <header><div><p className="eyebrow">{place}</p><h2 id="journal-title">Battle Log</h2></div><button className="button" autoFocus onClick={onClose}>Close</button></header>
    <ol className="chronicle-turns">
      {Array.from(pages).reverse().map(([turn, page]) => <li key={turn}>
        <h3>{turn ? `Turn ${turn}` : 'Encounter'}</h3>
        <ul>{page.map((entry, index) => <li className={`chronicle-${entry.actor}`} key={index}>
          <strong>{entry.actor === 'player' ? 'You' : entry.actor === 'enemy' ? enemy : entry.actor === 'effect' ? 'Effect' : 'Field'}</strong><span>{entry.text}</span>
        </li>)}</ul>
      </li>)}
    </ol>
  </dialog>
}
