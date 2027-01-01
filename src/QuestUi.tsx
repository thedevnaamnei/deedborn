import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { AvatarArt } from './AvatarArt'
import { activeWeapon, equipmentInfo, equippedItem, LEVEL_CAP, stats, xpForLevel, type Character } from './game'
import { canReachTargets, mayors, npcName, npcTown, questFor, questIds, questReward, type QuestId, type QuestNpc } from './quests'
import { Coins, Progress, RecoveryMeters, useRecoveredVitals } from './ui'
import { maps } from './world-data'

function PaperDialog({ title, className, children, onClose }: { title: string; className: string; children: ReactNode; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const heading = useId()
  useEffect(() => { dialog.current?.showModal() }, [])
  return <dialog ref={dialog} className={`paper game-dialog ${className}`} aria-labelledby={heading} onCancel={event => { event.preventDefault(); onClose() }}>
    <header className="game-dialog-heading">
      <h2 id={heading}>{title}</h2>
      <button className="button quiet small" onClick={onClose} autoFocus>Close</button>
    </header>
    {children}
  </dialog>
}

function recipientLabel(npc: QuestNpc) {
  return `${npcName(npc)} in ${maps[npcTown(npc)].name}`
}

export function QuestDialogue({ npc, character, busy, conflict, error, notice, onAccept, onTurnIn, onReload, onClose }: {
  npc: QuestNpc; character: Character; busy: boolean; conflict: boolean; error: string; notice: string
  onAccept: (id: QuestId) => void; onTurnIn: (id: QuestId) => void; onReload: () => void; onClose: () => void
}) {
  const ids = questIds.filter(id => {
    const quest = questFor(id)
    return quest.giver === npc || (quest.recipient === npc && character.quests[id])
  }).sort((a, b) => {
    const priority = (id: QuestId) => {
      const quest = questFor(id)
      const state = character.quests[id]
      return state?.completed ? 2 : state && state.count === quest.count && quest.recipient === npc ? 0 : 1
    }
    return priority(a) - priority(b)
  })
  const locked = busy || conflict

  return <PaperDialog title={npcName(npc)} className="quest-dialog" onClose={onClose}>
    <p>{npc === 'guildmaster' ? 'The guild has work on roads across the realm.' : mayors[npc].greeting}</p>
    {(error || busy || notice) && <div className="quest-dialog-status" role={error ? 'alert' : 'status'}>
      {error || (busy ? 'Saving quest progress…' : notice)}
      {conflict && <button className="button small" onClick={onReload}>Return to Menu</button>}
    </div>}
    <ul className="quest-board">
      {ids.map(id => {
        const quest = questFor(id)
        const state = character.quests[id]
        const reward = questReward(id)
        const available = canReachTargets(quest, character.level)
        const ready = state && state.count === quest.count
        return <li key={id}>
          <article className="quest-entry">
            <header><h3>{quest.title}</h3><span>Lv. {quest.level}</span></header>
            <p>{quest.briefing}</p>
            <p className="quest-objective">{quest.objective} · {state?.count ?? 0}/{quest.count}</p>
            <p className="quest-destination">{quest.maps.map(map => maps[map].name).join(' or ')} · Return to {recipientLabel(quest.recipient)}</p>
            <footer><span>{reward.xp} XP · {reward.coins} coins</span>
              {state?.completed ? <strong>Completed</strong> :
                ready && quest.recipient === npc ? <button className="button primary small" disabled={locked} onClick={() => onTurnIn(id)} aria-label={`Turn in ${quest.title}`}>Turn In</button> :
                state ? <strong>{ready ? 'Ready to deliver' : 'In progress'}</strong> :
                available ? <button className="button small" disabled={locked} onClick={() => onAccept(id)} aria-label={`Accept ${quest.title}`}>Accept</button> :
                <strong>Targets outleveled</strong>}
            </footer>
          </article>
        </li>
      })}
    </ul>
  </PaperDialog>
}

export function QuestTracker({ character, onAbandon, locked }: {
  character: Character; onAbandon?: (id: QuestId) => void; locked?: boolean
}) {
  const panel = useId()
  const button = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)
  const [confirm, setConfirm] = useState<QuestId | null>(null)
  const active = questIds.filter(id => character.quests[id] && !character.quests[id]?.completed)

  function close() {
    setOpen(false)
    setConfirm(null)
    button.current?.focus()
  }

  return <>
    <button ref={button} className="button quiet" aria-expanded={open} aria-controls={open ? panel : undefined} onKeyDown={event => {
      if (open && event.key === 'Escape') { event.stopPropagation(); close() }
    }}
      onClick={() => { if (open) close(); else setOpen(true) }}>Quests {active.length > 0 && `(${active.length})`}</button>
    {open && <section id={panel} className="paper quest-tracker" aria-label="Quest tracker" onKeyDown={event => {
      if (event.key === 'Escape') { event.stopPropagation(); close() }
    }}>
      <header className="game-dialog-heading"><h2>Quest Tracker</h2><button className="button quiet small" onClick={close}>Close</button></header>
      {!active.length && <p>No active quests. Speak to a mayor or Guildmaster Elowen to get started.</p>}
      <ul className="tracked-quests">{active.map(id => {
        const quest = questFor(id)
        const count = character.quests[id]?.count ?? 0
        const ready = count === quest.count
        return <li key={id}>
          <h3>{quest.title}</h3>
          <p>{quest.objective} · <strong>{count}/{quest.count}</strong></p>
          <p className="quest-destination">{ready ? `Ready to turn in to ${recipientLabel(quest.recipient)}.` : quest.maps.map(map => maps[map].name).join(' or ')}</p>
          {!ready && !canReachTargets(quest, character.level) && <p className="quest-destination">Targets outleveled.</p>}
          {onAbandon && (confirm === id
            ? <div className="quest-confirm"><span>Discard this quest’s progress?</span><button className="button small" disabled={locked} onClick={() => { onAbandon(id); setConfirm(null) }}>Abandon Quest</button><button className="button quiet small" onClick={() => setConfirm(null)}>Keep Quest</button></div>
            : <button className="quest-abandon" disabled={locked} onClick={() => setConfirm(id)} aria-label={`Abandon ${quest.title}`}>Abandon</button>)}
        </li>
      })}</ul>
    </section>}
  </>
}

export function CharacterDetails({ character, onClose, onInventory, onTree }: {
  character: Character; onClose: () => void; onInventory: () => void; onTree: () => void
}) {
  const vitals = useRecoveredVitals(character)
  const values = stats(character)
  const equipment = (['weapon', 'armor'] as const).map(kind => equipmentInfo(character, equippedItem(character, kind)))
  return <PaperDialog title={character.name} className="character-dialog" onClose={onClose}>
    <div className="character-dialog-body">
      <div className="character-dialog-art"><AvatarArt avatar={character.avatar} weapon={activeWeapon(character)} /></div>
      <div>
        <p className="character-level">Level {character.level} · {maps[character.mapId].name}</p>
        {character.level < LEVEL_CAP && <Progress label="Experience" value={character.xp} max={xpForLevel(character.level)} className="xp-meter" />}
        <RecoveryMeters character={character} vitals={vitals} />
        <dl className="stats"><div><dt>Max Health</dt><dd>{values.health}</dd></div><div><dt>Max Mana</dt><dd>{values.mana}</dd></div>
          <div><dt>Attack Power</dt><dd>{values.power}</dd></div><div><dt>Armor</dt><dd>{values.armor}</dd></div>
          <div><dt>Crit Chance</dt><dd>{values.critChance}%</dd></div><div><dt>Crit Damage</dt><dd>{values.critDamage}%</dd></div></dl>
        <dl className="character-equipment">
          {equipment.map((item, index) => <div key={index}><dt>{index === 0 ? 'Weapon' : 'Armor'}</dt><dd>{item?.name}{item?.rank ? ` +${item.rank}` : ''}</dd></div>)}
          <div><dt>Unspent skill points</dt><dd>{character.level - character.learned.length}</dd></div>
        </dl>
        <Coins amount={character.coins} />
      </div>
    </div>
    <footer className="character-dialog-actions">
      <button className="button quiet" onClick={onInventory}>Open Inventory</button>
      <button className="button quiet" onClick={onTree}>Open Skill Tree</button>
    </footer>
  </PaperDialog>
}
