import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from 'react'
import { CharacterArt } from './AvatarArt'
import { battleArt, enemyArt } from './art'
import { actionDetails, actionHandLabel, actionIcon, actionName, availableActions, canUseAction, gearCount, materialNames, enemyIntent, isPotion, lootDetails, playTurn, rollEncounterLoot, startBattle, stats, weaponForAction, weapons, LEVEL_CAP, type Action, type BattleEntry, type BattleState, type Character, type InventoryItem, type LootItem } from './game'
import { encounterCoins, encounterEnemy, encounterExperience, encounterMaterials, maps, type Encounter } from './world-data'
import { SaveConflict } from './saves'
import { Coins, Icon, Progress } from './ui'
import { QuestTracker } from './QuestUi'
import { questChanges } from './quests'
import { CombatEffect, combatCue, type CombatCue } from './CombatEffects'
import { AudioToggle, playCombatSound } from './game-audio'
import { expeditionRoutes } from './expeditions'

interface PendingTurn { state: BattleState; loot: readonly LootItem[]; leave?: boolean }

interface BattleProps {
  character: Character
  savedCharacter: Character
  encounter: Encounter
  onSave: (state: BattleState, loot: readonly LootItem[]) => Promise<void>
  onLeave: () => void
  onInventory: (item: InventoryItem) => void
  onReload: () => void
  guildMail: ReactNode
}

export function Battle({ character, savedCharacter, encounter, onSave, onLeave, onInventory, onReload, guildMail }: BattleProps) {
  const [enemy] = useState(() => encounterEnemy(encounter))
  const [loot, setLoot] = useState<LootItem[]>([])
  const [battle, setBattle] = useState(() => startBattle(character, enemy))
  const [selection, setSelection] = useState<Action>('strike')
  const [inspected, setInspected] = useState<Action | null>(null)
  const [search, setSearch] = useState('')
  const [stage, setStage] = useState<'player' | 'troll' | null>(null)
  const [played, setPlayed] = useState<CombatCue>('blade')
  const [journal, setJournal] = useState(false)
  const [pending, setPending] = useState<PendingTurn | null>(null)
  const [saveError, setSaveError] = useState<Error | null>(null)
  const timers = useRef<number[]>([])
  const busy = useRef(false)
  const lastTap = useRef<{ action: Action; time: number } | null>(null)
  const board = useRef<HTMLElement>(null)
  const skillStrip = useRef<HTMLDivElement>(null)
  const [hintPosition, setHintPosition] = useState({ left: 12, arrow: 30 })
  const choices = availableActions(character).filter(id => actionName(character, id).toLowerCase().includes(search.trim().toLowerCase()))
  const selected = choices.includes(selection) ? selection : choices[0]
  const detail = inspected && choices.includes(inspected) ? inspected : selected
  const intent = enemyIntent(enemy, battle.turn, battle.enemyHealth)
  const rewardXP = character.level === LEVEL_CAP ? 0 : encounterExperience(encounter)
  const rewardSaved = battle.outcome === 'victory' && !pending
  const progress = rewardSaved ? questChanges(character, savedCharacter) : []
  const relic = rewardSaved && encounter.branch && encounter.dungeon && !character.relics[encounter.dungeon]
    && savedCharacter.relics[encounter.dungeon] === 'damaged' ? expeditionRoutes[encounter.dungeon] : undefined
  const inventoryForLoot = (item: LootItem): InventoryItem => {
    if (item.kind === 'potion' || item.kind === 'forgeMaterial') return item
    const gear = savedCharacter.gear.find(piece => Number(piece.id.slice(2)) >= character.nextGearId
      && piece.catalog?.kind === item.kind && piece.catalog.id === item.id)
    return gear ? { kind: 'equipment', id: gear.id } : item
  }
  const maximum = stats(character)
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
    if (busy.current || pending || !canUseAction(character, battle, action)) return
    const next = playTurn(character, enemy, battle, action)
    const weapon = weaponForAction(character, action)?.weapon
    const cue = combatCue(action, weapon ? weapons[weapon].style : 'sword')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const playerDuration = reduced ? 0 : 340
    const trollDuration = reduced ? 0 : 275
    const reply = next.outcome !== 'victory' && (intent.damage > 0 || intent.guard)
    busy.current = true
    setPlayed(cue)
    setStage('player')
    playCombatSound(cue)
    timers.current = [window.setTimeout(() => {
      if (reply) {
        playCombatSound(intent.guard ? 'enemy-guard' : next.blockedLast ? 'block' : 'enemy')
        setStage('troll')
        timers.current.push(window.setTimeout(finishTurn, trollDuration))
      } else finishTurn()
    }, playerDuration)]

    function finishTurn() {
      setStage(null)
      setBattle(next)
      const rolled = next.outcome === 'victory' ? rollEncounterLoot(encounter) : []
      setLoot(rolled)
      void commitTurn({ state: next, loot: rolled })
    }
  }

  async function commitTurn(turn: PendingTurn) {
    busy.current = true
    setPending(turn)
    setSaveError(null)
    try {
      await onSave(turn.state, turn.loot)
      setPending(null)
      if (turn.leave) onLeave()
    } catch (error) {
      setSaveError(error instanceof Error ? error : new Error('Progress could not be saved. Try again.'))
    } finally {
      busy.current = false
    }
  }

  const saveControls = saveError instanceof SaveConflict ? <button className="button primary" onClick={onReload}>Return to Menu</button>
    : saveError && pending ? <button className="button primary" onClick={() => commitTurn(pending)}>Retry Save</button> : null

  return <main className="battle-page">
    <h1 className="visually-hidden">{encounter.place}</h1>
    <div className="battle-quest-tools">
      <QuestTracker character={savedCharacter} />
      <AudioToggle />
      {rewardSaved && guildMail}
    </div>
    <section className="battleboard" ref={board} aria-label={`${enemy.name} encounter`}>
      <div className="battlefield" style={{ '--stage-art': `url(${battleArt[encounter.stage ?? 'clearing']})` } as CSSProperties}>
        <div className="battle-hud">
          <div className="health-card"><strong>{character.name}</strong><Progress label="Player health" value={battle.health} max={maximum.health} /></div>
          <div className="turn-label">{battle.outcome === 'victory' ? 'Victory' : battle.outcome === 'defeat' ? 'Defeat' : stage === 'troll' ? 'Enemy turn' : stage ? 'Your move' : 'Your turn'}</div>
          <div className="health-card enemy-health"><strong>{enemy.name} · Lv. {enemy.level}</strong><Progress label={`${enemy.name} health`} value={battle.enemyHealth} max={enemy.health} /></div>
        </div>
        <div className="mana-slip"><span>Mana</span><Progress label="Player mana" value={battle.mana} max={maximum.mana} className="mana-meter" /></div>
        {(battle.buffs.armor || battle.buffs.power) && <div className="battle-buffs" aria-label="Active buffs">
          {battle.buffs.armor && <span>+{battle.buffs.armor.amount} Armor · {battle.buffs.armor.turns} left</span>}
          {battle.buffs.power && <span>+{battle.buffs.power.amount} Attack · {battle.buffs.power.turns} left</span>}
        </div>}
        <div className={`fighter hero-fighter${stage === 'player' ? ` move-${played}` : stage === 'troll' && !intent.guard ? played === 'brace' ? ' hold-shield' : ' take-hit' : ''}${battle.outcome === 'defeat' ? ' down' : ''}`}>
          <div className="ground-shadow" /><CharacterArt character={character} className="hero-sprite" />
        </div>
        <div className={`fighter troll-fighter${enemy.id === 'goblin' ? ' goblin-fighter' : ''}${stage === 'troll' ? intent.guard ? ' hold-shield' : ' move-troll' : stage === 'player' && /^(blade|cleave|thrust|arrow|arcane|ember|bash|trip)$/.test(played) ? ' foe-recoil' : ''}${battle.outcome === 'victory' ? ' down' : ''}`}>
          {!stage && !battle.outcome && intent.heavy && <div className="warning-marks" aria-hidden="true"><i /><i /><i /></div>}
          <div className="ground-shadow" /><img className="troll-sprite" src={enemyArt[enemy.id]} alt="" />
        </div>
        {stage && <CombatEffect key={`${battle.turn}-${stage}`} cue={stage === 'player' ? played : intent.guard ? 'enemy-guard' : played === 'brace' ? 'block' : 'enemy'} />}
        {battle.burn > 0 && !battle.outcome && <span className="burn-mark" aria-hidden="true">◆</span>}
        {!battle.outcome && <div className={`intent ${intent.heavy ? 'intent-heavy' : ''}`} aria-label="Enemy intent">
          <strong>{intent.name}</strong><span>{intent.damage ? ` · ${intent.damage} incoming` : intent.guard ? ' · Guards against direct hits' : ' · No attack'}</span>
        </div>}
      </div>

      {battle.outcome ? <div className="battle-result paper">
        <div>
          <h2>{battle.outcome === 'victory' ? 'Encounter won' : 'Driven back to town'}</h2>
          <p>{battle.outcome === 'victory' ? encounter.story ? `Main story advanced${rewardXP ? ` · +${rewardXP} XP` : ''}${rewardSaved ? ' · Saved' : ''}` : `+${rewardXP} XP · ${encounterMaterials(encounter).map(({ id, count }) => count + ' ' + materialNames[id]).join(' · ')}${rewardSaved ? ' · Saved' : ''}` : 'You retreat to your last town with 1 health. Rest to recover.'}</p>
          {battle.outcome === 'victory' && !encounter.story && <p className="battle-coins"><Coins amount={encounterCoins(encounter)} gain /></p>}
          {!!progress.length && <ul className="battle-quest-progress" aria-label="Quest progress">{progress.map(({ quest, count, id }) =>
            <li key={id}>{quest.item ? `Found ${quest.item} · ` : ''}{quest.title} · {count}/{quest.count}{count === quest.count ? ' · Ready to turn in' : ''}</li>
          )}</ul>}
          {relic && <p className="relic-found"><Icon kind={relic.relicKind} /> <strong>Damaged {relic.relic}</strong> · Visit a blacksmith to restore it.</p>}
          {rewardSaved && loot.length > 0 && <ul className="loot-list" aria-label="Item drops">{loot.map((item, index) => {
            const details = lootDetails(item)
            const spare = item.kind !== 'potion' && item.kind !== 'forgeMaterial' && gearCount(character, item) > 0
            return <li key={`${item.kind}-${item.id}-${index}`}><button className="loot-slip" onClick={() => onInventory(inventoryForLoot(item))}><Icon kind={details.icon} /> <strong>{details.name}</strong>{item.kind === 'forgeMaterial' && <small>×{item.count}</small>}{spare && <small>Spare copy</small>}</button></li>
          })}</ul>}
          {saveError && <p className="battle-error" role="alert">{saveError.message}</p>}
        </div>
        {saveControls ?? <div className="battle-result-actions">
            {rewardSaved && !encounter.story && <button className="button" onClick={() => {
              const item = loot.at(-1)
              onInventory(item ? inventoryForLoot(item) : { kind: 'material', id: 'scrap' })
            }}>Open Inventory</button>}
            <button className="button primary" disabled={!!pending} onClick={onLeave}>{pending ? 'Saving progress…' : battle.outcome === 'defeat' ? `Return to ${maps[character.lastTown].name}` : `Return to ${maps[character.mapId].name}`}</button>
          </div>}
      </div> : <div className="battle-controls paper">
        <div className="skill-picker">
          <div className="battle-search"><label><span className="visually-hidden">Search skills</span><input className="text-input" value={search} placeholder="Search skills" onChange={event => setSearch(event.target.value)} /></label><small>{choices.length} {choices.length === 1 ? 'skill' : 'skills'}</small></div>
          <div className="skill-strip" ref={skillStrip} aria-label="Available skills">
            {choices.map(id => <button key={id} data-skill={id} data-highlighted={detail === id} className={`skill-card${canUseAction(character, battle, id) ? '' : ' spent'}`} aria-pressed={selected === id} disabled={!!stage || !!pending}
              onClick={event => chooseMove(id, event)} onMouseEnter={() => setInspected(id)} onMouseLeave={() => setInspected(null)} onFocus={() => setInspected(id)} onBlur={() => setInspected(null)}>
              <Icon kind={actionIcon(id)} /><strong>{actionName(character, id)}</strong>
              {isPotion(id) ? <small className="skill-stock">{battle.potions[id]}</small> : <small className="skill-hand">{actionHandLabel(character, id)}</small>}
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
      <p className={`battle-recap recap-${lastEntry.actor}`} role={saveError && !battle.outcome ? 'alert' : 'status'}>{!battle.outcome && saveError ? saveError.message : lastEntry.text}</p>
      {!battle.outcome && (saveControls ?? <button className="button quiet" disabled={!!stage || !!pending} onClick={() => { if (!busy.current) void commitTurn({ state: battle, loot: [], leave: true }) }}>‹ Leave Hunt</button>)}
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
