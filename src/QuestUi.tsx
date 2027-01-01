import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { CharacterArt } from './AvatarArt'
import { enemyArt, guildmaster, mayorArt } from './art'
import { LEVEL_CAP, lootDetails, qualities, stats, xpForLevel, type Character, type ItemReward } from './game'
import { equipmentIn, equipmentSlotLabels, equipmentSlots, isTwoHanded, type EquipmentSlot } from './equipment'
import { activeQuestIds, canAcceptQuest, mayors, npcName, npcTown, questFor, questIds, questProgressCount, questReward, questSupplies, type QuestId, type QuestNpc } from './quests'
import { Coins, Icon, Progress, RecoveryMeters, useRecoveredVitals } from './ui'
import { maps } from './world-data'
import { chapters, currentStory, storyDestination, storyLevel, storySteps, type StoryStep } from './story'

function PaperDialog({ title, className, children, onClose }: { title: string; className: string; children: ReactNode; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const heading = useId()
  useEffect(() => { dialog.current?.showModal() }, [])
  function close() {
    dialog.current?.close()
    onClose()
  }
  return <dialog ref={dialog} className={`paper game-dialog ${className}`} aria-labelledby={heading} onCancel={event => { event.preventDefault(); close() }}>
    <header className="game-dialog-heading">
      <h2 id={heading}>{title}</h2>
      <button className="button quiet small" onClick={close} autoFocus>Close</button>
    </header>
    {children}
  </dialog>
}

export function GuildMail({ character, quests, story, disabled, onRead }: {
  character: Character; quests: readonly QuestId[]; story?: string; disabled: boolean; onRead: () => void
}) {
  const [open, setOpen] = useState(false)
  const envelope = useRef<HTMLButtonElement>(null)
  const unread = (story && character.storyLetterRead !== character.storyStep) || quests.some(id => !character.guildLettersRead.includes(id))
  const label = `${unread ? 'New letter' : 'Letter'} from Guildmaster Elowen`
  return <>
    <button ref={envelope} className="guild-mail" data-unread={unread} aria-label={label} title={label} aria-haspopup="dialog" disabled={disabled} onClick={() => {
      setOpen(true)
      if (unread) onRead()
    }}>
      <span className="guild-envelope" aria-hidden="true"><span className="guild-envelope-seal" /></span>
    </button>
    {open && <PaperDialog title="Letter from the Guild" className="guild-letter" onClose={() => { setOpen(false); envelope.current?.focus() }}>
      <div className="guild-letter-copy">
        <p>Well met, {character.name},</p>
        {story && <p>{story}</p>}
        {quests.length > 0 && <p>{quests.length === 1 ? 'A new commission has come to my desk.' : 'Several new commissions have come to my desk.'} Come to the Guild Hall in Ashford and ask for me. I shall give you the particulars there.</p>}
        <p className="guild-letter-signature">By my hand,<br /><strong>Elowen</strong><br />Guildmaster of Ashford</p>
      </div>
    </PaperDialog>}
  </>
}

export function StoryDialogue({ step, error, busy, conflict, onAdvance, onClose, onReload }: {
  step: StoryStep; error: string; busy: boolean; conflict: boolean; onAdvance: () => void; onClose: () => void; onReload: () => void
}) {
  const portrait = step.speaker === 'elowen' ? guildmaster : step.speaker === 'vale' ? enemyArt.vale : step.speaker ? mayorArt[step.speaker] : undefined
  const speaker = step.speaker === 'elowen' ? npcName('guildmaster') : step.speaker === 'vale' ? 'Marshal Vale' : step.speaker ? npcName(step.speaker) : storyDestination(step)
  return <PaperDialog title={step.title} className="story-dialog" onClose={onClose}>
    <div className={`story-dialog-body${portrait ? ' with-portrait' : ''}`}>
      {portrait && <img src={portrait} alt="" />}
      <div><h3>{speaker}</h3>{step.text.map(paragraph => <p key={paragraph}>{paragraph}</p>)}</div>
    </div>
    {error && <p role="alert">{error}</p>}
    <footer className="character-dialog-actions">
      {conflict ? <button className="button" onClick={onReload}>Return to Menu</button>
        : <button className="button primary" onClick={onAdvance} disabled={busy}>{busy ? 'Saving…' : step.encounter ? 'Face the Encounter' : 'Continue Story'}</button>}
    </footer>
  </PaperDialog>
}

function recipientLabel(npc: QuestNpc) {
  return `${npcName(npc)} in ${maps[npcTown(npc)].name}`
}

function questObjective(character: Character, id: QuestId) {
  const quest = questFor(id)
  const supplies = questSupplies(character, id)
  return supplies?.substitute ? `Deliver ${supplies.count} ${lootDetails({ ...supplies.item, count: supplies.count }).name} as supplies for the patrol` : quest.objective
}

function rewardLabel(item: ItemReward) {
  const details = lootDetails(item)
  const prefix = 'count' in item && item.count > 1 ? `${item.count} × ` : ''
  const tag = 'quality' in details ? ` (${qualities[details.quality].name})`
    : 'family' in details ? ` (${details.family === 'special' ? 'Special Forging Material' : 'Forging Material'})` : ''
  return `${prefix}${details.name}${tag}`
}

export function QuestDialogue({ npc, character, busy, conflict, error, notice, onAccept, onTurnIn, onReload, onClose }: {
  npc: QuestNpc; character: Character; busy: boolean; conflict: boolean; error: string; notice: string
  onAccept: (id: QuestId) => void; onTurnIn: (id: QuestId) => void; onReload: () => void; onClose: () => void
}) {
  const ids = questIds.filter(id => {
    const quest = questFor(id)
    return quest.level <= character.level && (quest.giver === npc || (quest.recipient === npc && character.quests[id]))
  }).sort((a, b) => {
    const priority = (id: QuestId) => {
      const quest = questFor(id)
      const state = character.quests[id]
      if (state && !state.completed && questProgressCount(character, id) === quest.count && quest.recipient === npc) return 0
      return state?.completed && !quest.repeatable ? 2 : 1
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
    {ids.length === 0 && <p>No quests available at your level.</p>}
    <ul className="quest-board">
      {ids.map(id => {
        const quest = questFor(id)
        const state = character.quests[id]
        const reward = questReward(id)
        const count = questProgressCount(character, id)
        const ready = !!state && !state.completed && count === quest.count
        const available = quest.giver === npc && canAcceptQuest(character, id)
        return <li key={id}>
          <article className="quest-entry">
            <header><h3>{quest.title}</h3><span>{quest.repeatable && 'Repeatable · '}Lv. {quest.level}</span></header>
            <p>{quest.briefing}</p>
            <p className="quest-objective">{questObjective(character, id)} · {count}/{quest.count}</p>
            <p className="quest-destination">{quest.maps && `${quest.maps.map(map => maps[map].name).join(' or ')} · `}Return to {recipientLabel(quest.recipient)}</p>
            {questSupplies(character, id)?.substitute && <p className="quest-destination">The patrol accepts supplies once you outlevel its hunting grounds.</p>}
            <footer><div>
              <span>{character.level < LEVEL_CAP ? `${reward.xp} XP · ` : ''}{reward.coins} coins</span>
              {!!reward.items.length && <ul className="quest-reward-items" aria-label="Item rewards">{reward.items.map(item => <li key={`${item.kind}-${item.id}`}>{rewardLabel(item)}</li>)}</ul>}
            </div>
              {ready && quest.recipient === npc ? <button className="button primary small" disabled={locked} onClick={() => onTurnIn(id)} aria-label={`Turn in ${quest.title}`}>Turn In</button> :
                available ? <button className="button small" disabled={locked} onClick={() => onAccept(id)} aria-label={`${state?.completed ? 'Accept again' : 'Accept'} ${quest.title}`}>{state?.completed ? 'Accept Again' : 'Accept'}</button> :
                <strong>{state?.completed ? 'Completed' : ready ? 'Ready to deliver' : 'In progress'}</strong>}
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
  const active = activeQuestIds(character)
  const story = currentStory(character)
  const storyLocked = !!story && character.level < storyLevel(story)
  const evidence = storySteps.slice(0, character.storyStep).flatMap(step => step.evidence ? [step.evidence] : [])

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
      <section className="story-objective" aria-label="Main story">
        <p className="eyebrow">{story && !storyLocked ? `Main story · Chapter ${story.chapter} of ${chapters.length}` : 'Main story'}</p>
        {storyLocked && story ? <p>Continue the main story at level {storyLevel(story)}.</p>
          : <><h3>{story?.title ?? 'The Road Charter'}</h3>{story ? <><p>{story.objective}</p><p className="quest-destination">{storyDestination(story)}</p></>
            : <p>The roads are open. Launch campaign complete.</p>}</>}
        {!!evidence.length && <details><summary>Story journal</summary><ul>{evidence.map(entry => <li key={entry}>{entry}</li>)}</ul></details>}
      </section>
      {!active.length && <p>No active side quests.</p>}
      <ul className="tracked-quests">{active.map(id => {
        const quest = questFor(id)
        const count = questProgressCount(character, id)
        const ready = count === quest.count
        return <li key={id}>
          <h3>{quest.title}</h3>
          <p>{questObjective(character, id)} · <strong>{count}/{quest.count}</strong></p>
          <p className="quest-destination">{ready ? `Ready to turn in to ${recipientLabel(quest.recipient)}.` : quest.maps?.map(map => maps[map].name).join(' or ') ?? `Deliver to ${recipientLabel(quest.recipient)}.`}</p>
          {onAbandon && (confirm === id
            ? <div className="quest-confirm"><span>Discard this quest’s progress?</span><button className="button small" disabled={locked} onClick={() => { onAbandon(id); setConfirm(null) }}>Abandon Quest</button><button className="button quiet small" onClick={() => setConfirm(null)}>Keep Quest</button></div>
            : <button className="quest-abandon" disabled={locked} onClick={() => setConfirm(id)} aria-label={`Abandon ${quest.title}`}>Abandon</button>)}
        </li>
      })}</ul>
    </section>}
  </>
}

export function CharacterDetails({ character, onClose, onInventory, onSlot, onTree }: {
  character: Character; onClose: () => void; onInventory: () => void; onSlot: (slot: EquipmentSlot) => void; onTree: () => void
}) {
  const vitals = useRecoveredVitals(character)
  const values = stats(character)
  return <PaperDialog title={character.name} className="character-dialog" onClose={onClose}>
    <div className="character-dialog-body">
      <div className="character-dialog-art"><CharacterArt character={character} /></div>
      <div>
        <p className="character-level">Level {character.level} · {maps[character.mapId].name}</p>
        {character.level < LEVEL_CAP && <Progress label="Experience" value={character.xp} max={xpForLevel(character.level)} className="xp-meter" />}
        <RecoveryMeters character={character} vitals={vitals} />
        <dl className="stats"><div><dt>Max Health</dt><dd>{values.health}</dd></div><div><dt>Max Mana</dt><dd>{values.mana}</dd></div>
          <div><dt>Attack Power</dt><dd>{values.power}</dd></div><div><dt>Armor</dt><dd>{values.armor}</dd></div>
          <div><dt>Crit Chance</dt><dd>{values.critChance}%</dd></div><div><dt>Crit Damage</dt><dd>{values.critDamage}%</dd></div></dl>
        <div className="character-loadout" role="group" aria-label="Equipment slots">
          {equipmentSlots.map(slot => {
            const item = equipmentIn(character, slot)
            const icon = item?.icon ?? (slot === 'right' || slot === 'left' ? 'weapon' : slot === 'ring1' || slot === 'ring2' ? 'ring' : slot)
            return <button type="button" className={`button loadout-slot ${item ? `quality-${item.quality}` : ''}`} key={slot} onClick={() => onSlot(slot)}>
              <Icon kind={icon} /><span><small>{equipmentSlotLabels[slot]}{item && isTwoHanded(item) && ' · Both hands'}</small>
                <strong>{item?.name ?? 'Empty'}{item?.rank ? ` +${item.rank}` : ''}</strong></span>
            </button>
          })}
        </div>
        <p className="character-level">{character.level - character.learned.length} unspent skill points</p>
        <Coins amount={character.coins} />
      </div>
    </div>
    <footer className="character-dialog-actions">
      <button className="button quiet" onClick={onInventory}>Open Inventory</button>
      <button className="button quiet" onClick={onTree}>Open Skill Tree</button>
    </footer>
  </PaperDialog>
}
