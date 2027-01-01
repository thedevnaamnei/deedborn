import { useEffect, useRef, useState } from 'react'
import licenseUrl from '../LICENSE.txt?url&no-inline'
import { CharacterArt } from './AvatarArt'
import { Battle } from './Battle'
import { Blacksmith } from './Blacksmith'
import { GeneralStore } from './GeneralStore'
import { Creator } from './Creator'
import { Inventory } from './Inventory'
import { SkillTree } from './SkillTree'
import { CharacterDetails, GuildMail, QuestDialogue, StoryDialogue } from './QuestUi'
import { FieldMap, GuildScene, TownMap } from './World'
import { clearing, deedbornLogo, loadGameArt, loadImage, mapArt } from './art'
import { advanceStory, carryVitals, claimEncounter, qualities, turnInQuest, type BattleState, type Character, type Checkpoint, type InventoryItem, type LootItem } from './game'
import { abandonQuest, acceptQuest, availableGuildQuests, questFor, readGuildLetters, type QuestId, type QuestNpc } from './quests'
import { attemptForge, restoreRelic } from './forge'
import { useInstallPrompt } from './install'
import { type ForgeMaterial, type ForgeMix, type ForgePatternId, type ForgeQuantities } from './forge-data'
import type { EquipmentSlot, RelicTrait } from './equipment'
import { availableEncounters, availableMapLinks, chooseDungeonBranch, isTown, maps, travelToMap, type DungeonId, type Encounter, type MapId } from './world-data'
import { readSave, readSaveSlots, SaveConflict, writeSave, type SaveRecord, type SaveSlot, type SaveSlotEntry } from './saves'
import { atStoryDestination, currentStory, storyLetter, storySteps } from './story'
import { AudioToggle, battleMusic, mapMusic, setGameMusic, startGameAudio } from './game-audio'

type Screen = 'title' | 'startup' | 'menu' | 'creator' | 'loading' | 'inventory' | 'tree' | 'hunt' | 'store' | 'smith' | Checkpoint
type GameLaunch = { kind: 'new'; slot: SaveSlot; character: Character; expectedRevision: number | null } | { kind: 'load'; slot: SaveSlot }
type LandscapeOrientation = ScreenOrientation & { lock?: (orientation: 'landscape') => Promise<void> }

function minimumLoadTime() {
  return new Promise(resolve => window.setTimeout(resolve, 320))
}

function errorText(error: unknown) {
  return error instanceof Error ? error.message : 'Something went wrong. Try again.'
}

export function App() {
  const [screen, setScreen] = useState<Screen>('title')
  const [save, setSave] = useState<SaveRecord | null>(null)
  const [slots, setSlots] = useState<SaveSlotEntry[]>([])
  const [selectedSlot, setSelectedSlot] = useState<SaveSlot>(1)
  const [activeSlot, setActiveSlot] = useState<SaveSlot>(1)
  const [launch, setLaunch] = useState<GameLaunch | null>(null)
  const [hunt, setHunt] = useState<{ character: Character; encounter: Encounter } | null>(null)
  const [inventoryItem, setInventoryItem] = useState<InventoryItem>()
  const [inventorySlot, setInventorySlot] = useState<EquipmentSlot>()
  const [lastForged, setLastForged] = useState<string | null>(null)
  const [treeBack, setTreeBack] = useState<Screen>('town')
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [conflict, setConflict] = useState(false)
  const [saving, setSaving] = useState(false)
  const [confirmNew, setConfirmNew] = useState(false)
  const [questNpc, setQuestNpc] = useState<QuestNpc | null>(null)
  const [showCharacter, setShowCharacter] = useState(false)
  const [showStory, setShowStory] = useState(false)
  const [epilogue, setEpilogue] = useState(false)
  const operation = useRef(false)
  const wantsFullscreen = useRef(false)
  const mapId = save?.character.mapId
  const lastStoryScene = save?.character.storyStep === storySteps.length - 1
  const { canInstall, install, installInstructions } = useInstallPrompt()
  const selectedSave = slots.find(entry => entry.slot === selectedSlot)

  useEffect(() => {
    if (screen === 'hunt' && hunt) setGameMusic(battleMusic(hunt.encounter))
    else if (screen === 'guild' && (epilogue || (showStory && lastStoryScene))) setGameMusic('charter')
    else if (showStory) setGameMusic('witness')
    else if (mapId && (screen === 'field' || screen === 'town' || screen === 'store' || screen === 'smith' || screen === 'inventory' || screen === 'tree')) setGameMusic(mapMusic(mapId))
    else setGameMusic('hearth')
  }, [screen, hunt, epilogue, showStory, lastStoryScene, mapId])

  useEffect(() => {
    const heading = document.querySelector<HTMLElement>('main h1')
    heading?.setAttribute('tabindex', '-1')
    heading?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [screen])

  function leavePlayDisplay() {
    wantsFullscreen.current = false
    if (document.fullscreenElement === document.documentElement) {
      void document.exitFullscreen().catch(() => undefined)
    }
  }

  function requestPlayDisplay() {
    wantsFullscreen.current = true
    const root = document.documentElement
    if (!document.fullscreenEnabled || !root.requestFullscreen) return
    const entry = document.fullscreenElement === root ? Promise.resolve() : root.requestFullscreen()
    void entry.then(() => {
      if (!wantsFullscreen.current) {
        leavePlayDisplay()
        return
      }
      if (document.fullscreenElement === root && window.matchMedia('(pointer: coarse)').matches) {
        const orientation = window.screen.orientation as LandscapeOrientation | undefined
        return orientation?.lock?.('landscape')
      }
    }).catch(() => undefined)
  }

  function showMainMenu() {
    leavePlayDisplay()
    setScreen('menu')
  }

  async function enterMenu() {
    if (operation.current) return
    startGameAudio()
    leavePlayDisplay()
    operation.current = true
    setError('')
    setConflict(false)
    setQuestNpc(null)
    setShowCharacter(false)
    setShowStory(false)
    setEpilogue(false)
    setScreen('startup')
    try {
      const [characters] = await Promise.all([readSaveSlots(), minimumLoadTime()])
      setSlots(characters)
      setSelectedSlot(slot => characters.find(entry => entry.slot === slot && !entry.unavailable)?.slot
        ?? characters.find(entry => entry.record)?.slot ?? characters.find(entry => !entry.unavailable)?.slot ?? 1)
      setSave(null)
      setScreen('menu')
    } catch (error) {
      setError(errorText(error))
    } finally {
      operation.current = false
    }
  }

  async function launchGame(next: GameLaunch) {
    if (operation.current) return
    operation.current = true
    setError('')
    setConflict(false)
    setLaunch(next)
    setScreen('loading')
    try {
      let record: SaveRecord
      if (next.kind === 'new') {
        await Promise.all([loadGameArt(), minimumLoadTime()])
        record = await writeSave(next.character, next.expectedRevision, next.slot)
      } else {
        const [loaded] = await Promise.all([readSave(next.slot), loadGameArt(), minimumLoadTime()])
        if (!loaded) throw new Error('There is no local game to load.')
        await loadImage(mapArt[loaded.character.mapId])
        record = loaded
      }
      setSave(record)
      setActiveSlot(next.slot)
      setSlots(previous => previous.map(entry => entry.slot === next.slot ? { ...entry, record } : entry))
      setNotice(next.kind === 'new' ? 'Character created · Saved' : 'Checkpoint loaded')
      setScreen(record.character.checkpoint)
    } catch (error) {
      setError(errorText(error))
      setConflict(error instanceof SaveConflict)
    } finally {
      operation.current = false
    }
  }

  async function persist(character: Character, message: string, destination?: Screen) {
    if (operation.current || !save) return
    operation.current = true
    setSaving(true)
    setError('')
    try {
      const updated = character.vitals === save.character.vitals ? carryVitals(save.character, character) : character
      if (updated.mapId !== save.character.mapId) await loadImage(mapArt[updated.mapId]).catch(() => undefined)
      const record = await writeSave(updated, save.revision, activeSlot)
      setSave(record)
      setSlots(previous => previous.map(entry => entry.slot === activeSlot ? { ...entry, record } : entry))
      setNotice(message)
      if (destination === 'menu') showMainMenu()
      else if (destination) setScreen(destination)
      return true
    } catch (error) {
      setError(errorText(error))
      setConflict(error instanceof SaveConflict)
    } finally {
      operation.current = false
      setSaving(false)
    }
  }

  async function saveBattle(state: BattleState, loot: readonly LootItem[]) {
    if (operation.current || !hunt || !save) throw new Error('Progress is already being saved. Try again.')
    operation.current = true
    try {
      const current: Character = { ...save.character, vitals: { health: Math.max(1, state.health), mana: state.mana, at: Date.now() }, potions: state.potions }
      const character = state.outcome === 'victory'
        ? hunt.encounter.story ? advanceStory(current, 'field', hunt.encounter.id) : claimEncounter(current, hunt.encounter, loot)
        : state.outcome === 'defeat' ? travelToMap(current, current.lastTown) : current
      setSave(await writeSave(character, save.revision, activeSlot))
      setNotice(character.level > current.level ? `Level ${character.level} reached · Skill points available · Saved` : state.outcome === 'victory' ? 'Encounter reward collected · Saved' : '')
    } finally {
      operation.current = false
    }
  }

  function travel(destination: MapId) {
    if (!save) return
    const character = save.character
    if (!availableMapLinks(character).includes(destination) && !(character.checkpoint === 'guild' && destination === 'ashford')) return
    const next = travelToMap(character, destination)
    void persist(next, '', next.checkpoint)
  }

  function openInventory(item?: InventoryItem, slot?: EquipmentSlot) {
    setShowCharacter(false)
    setInventoryItem(item)
    setInventorySlot(slot)
    setHunt(null)
    setScreen('inventory')
  }

  function openTree(from: Screen) {
    setShowCharacter(false)
    setTreeBack(from)
    setScreen('tree')
  }

  function openQuests(npc: QuestNpc) {
    setNotice('')
    setQuestNpc(npc)
  }

  function openGuildLetter() {
    if (!save || operation.current || conflict) return
    const read = readGuildLetters(save.character)
    const next = storyLetter(read) && read.storyLetterRead !== read.storyStep ? { ...read, storyLetterRead: read.storyStep } : read
    if (next !== save.character) void persist(next, notice)
  }

  async function continueStory() {
    if (!save || operation.current || conflict || (screen !== 'guild' && screen !== 'town' && screen !== 'field')) return
    const current = save.character
    const step = currentStory(current)
    if (!step || !atStoryDestination(current, step, screen)) return
    if (step.encounter) {
      setShowStory(false)
      setHunt({ character: current, encounter: step.encounter })
      setScreen('hunt')
      return
    }
    const next = advanceStory(current, screen)
    const message = currentStory(next) ? `${step.title} completed · Saved` : 'The Road Charter signed · Launch campaign complete · Saved'
    if (next !== current && await persist(next, message)) {
      if (!currentStory(next)) setEpilogue(true)
      setShowStory(false)
    }
  }

  function changeQuest(id: QuestId, action: 'accept' | 'turn-in' | 'abandon') {
    if (!save || operation.current || conflict || (action !== 'abandon' && !questNpc)) return
    const current = save.character
    const next = action === 'abandon' ? abandonQuest(current, id)
      : action === 'accept' ? acceptQuest(current, questNpc!, id) : turnInQuest(current, questNpc!, id)
    if (next !== current) {
      const verb = action === 'accept' ? 'accepted' : action === 'turn-in' ? 'completed' : 'abandoned'
      const level = next.level > current.level ? ` · Level ${next.level} reached` : ''
      void persist(next, `${questFor(id).title} ${verb}${level} · Saved`)
    }
  }

  async function forge(mold: ForgePatternId, mix: ForgeMix, quantities: ForgeQuantities, special: ForgeMaterial | null) {
    if (!save || operation.current || conflict) return
    const result = attemptForge(save.character, mold, mix, quantities, special)
    if (!result) return
    const message = result.gear ? `${qualities[result.gear.quality].name} ${result.gear.name} · Lv. ${result.gear.level} · Saved` : 'The item broke. The selected materials were consumed · Saved'
    if (await persist(result.character, message)) setLastForged(result.gear?.id ?? null)
  }

  async function restore(relic: DungeonId, trait: RelicTrait) {
    if (!save || operation.current || conflict) return
    const result = restoreRelic(save.character, relic, trait)
    if (!result) return
    const gear = result.received[0]
    if (await persist(result.character, `${gear.name} restored · Saved`)) setLastForged(gear.id)
  }

  if (screen === 'title') return <main className="title-screen" style={{ backgroundImage: `linear-gradient(#40302312, #553b2a2b), url(${clearing})` }}>
    <section className="title-sheet">
      <h1 className="brand-heading"><img src={deedbornLogo} alt="Deedborn" width="2172" height="724" fetchPriority="high" /></h1>
      <p className="title-copy">A turn-based medieval RPG</p>
      <button className="button primary title-enter" onClick={enterMenu}>Enter <span aria-hidden="true">›</span></button>
    </section>
    <footer className="title-footer">
      <nav className="title-downloads" aria-label="Deedborn downloads">
        <a className="title-download" href={`${import.meta.env.BASE_URL}downloads/deedborn-wallpapers.zip`} download="Deedborn Wallpapers.zip">Download Artwork <span aria-hidden="true">↓</span></a>
        <a className="title-download" href={`${import.meta.env.BASE_URL}downloads/deedborn-soundtrack.zip`} download="Deedborn Original Soundtrack.zip">Download Music <span aria-hidden="true">↓</span></a>
      </nav>
      <small className="title-release">
        <span>Version 1.1.0</span>
        <span aria-hidden="true">·</span>
        <a href={licenseUrl} target="_blank" rel="noopener">© 2027 Sayantan Bakshi</a>
      </small>
    </footer>
  </main>

  if (screen === 'startup') return <Loading title="Opening Deedborn" status="Checking local saves…" error={error} onRetry={enterMenu} onBack={() => setScreen('title')} />

  if (screen === 'loading' && launch) {
    const character = launch.kind === 'new' ? launch.character : slots.find(entry => entry.slot === launch.slot)?.record?.character
    return <Loading title="The road ahead" status={`Preparing ${maps[character?.mapId ?? 'ashford'].name}…`} error={error}
      character={character} onRetry={conflict ? undefined : () => launchGame(launch)} onBack={enterMenu} />
  }

  if (screen === 'menu') return <main className="menu-screen" style={{ backgroundImage: `linear-gradient(#59443525, #4d35263b), url(${clearing})` }}>
    <section className="menu-sheet roster-sheet paper">
      <h1 className="brand-heading"><img src={deedbornLogo} alt="Deedborn" width="2172" height="724" /></h1>
      <div className="save-roster" role="group" aria-label="Character slots">
        {slots.map(({ slot, record, unavailable }) => <button key={slot} type="button" className="button save-slot" aria-pressed={selectedSlot === slot}
          disabled={unavailable} onClick={() => setSelectedSlot(slot)}>
          <small>Slot {slot}</small>
          <strong>{record?.character.name ?? (unavailable ? 'Unavailable' : 'Empty')}</strong>
          {record && <span>Lv. {record.character.level} · {record.character.checkpoint === 'guild' ? 'Guild Hall' : maps[record.character.mapId].name}</span>}
        </button>)}
      </div>
      <div className="menu-actions">
        <button className="button primary" disabled={!selectedSave || selectedSave.unavailable} onClick={() => {
          requestPlayDisplay()
          if (selectedSave?.record) setConfirmNew(true)
          else setScreen('creator')
        }}>New Game <span aria-hidden="true">›</span></button>
        <button className="button" disabled={!selectedSave?.record} onClick={() => {
          requestPlayDisplay()
          void launchGame({ kind: 'load', slot: selectedSlot })
        }}>Load Game <span aria-hidden="true">›</span></button>
        {canInstall && <button className="button quiet menu-install" onClick={() => void install()}>Install Deedborn</button>}
        {installInstructions && <p className="menu-install-help" role="status">{installInstructions}</p>}
        <button className="button menu-exit" onClick={() => setScreen('title')}>Exit</button>
        <div className="menu-audio"><AudioToggle /></div>
      </div>
    </section>
    {confirmNew && selectedSave?.record && <ReplaceDialog characterName={selectedSave.record.character.name} slot={selectedSlot}
      onCancel={() => { setConfirmNew(false); leavePlayDisplay() }} onConfirm={() => { setConfirmNew(false); setScreen('creator') }} />}
  </main>

  if (screen === 'creator') return <Creator onBack={showMainMenu} onCreate={character => launchGame({ kind: 'new', slot: selectedSlot, character, expectedRevision: selectedSave?.record?.revision ?? null })} />

  const guildQuests = save ? availableGuildQuests(save.character) : []
  const storyMail = save ? storyLetter(save.character) : undefined
  const guildMail = save && (guildQuests.length > 0 || storyMail)
    ? <GuildMail character={save.character} quests={guildQuests} story={storyMail} disabled={saving || conflict} onRead={openGuildLetter} /> : null

  if (screen === 'hunt' && hunt) return <Battle character={hunt.character} savedCharacter={save?.character ?? hunt.character} encounter={hunt.encounter} onSave={saveBattle}
    onLeave={() => { setScreen(save?.character.checkpoint ?? 'field'); setHunt(null) }} onInventory={openInventory} onReload={enterMenu} guildMail={guildMail} />

  if (!save) return null
  const step = currentStory(save.character)
  const showMarker = step && (screen === 'guild' || screen === 'town' || screen === 'field') && atStoryDestination(save.character, step, screen)
  const storyMarker = showMarker ? <button className="button gold story-marker" disabled={saving || conflict} aria-haspopup="dialog" onClick={() => { setError(''); setShowStory(true) }}>
    <span aria-hidden="true">✦</span><span><small>Main story</small><strong>{step.title}</strong></span></button> : null
  const storyDialog = showStory && step && <StoryDialogue step={step} error={error} busy={saving} conflict={conflict} onAdvance={continueStory} onClose={() => setShowStory(false)} onReload={enterMenu} />
  const mapStatus = { character: save.character, busy: saving, notice, error, conflict, onReload: enterMenu, onInventory: () => openInventory(), onTree: () => openTree(save.character.checkpoint), onSaveAndExit: () => persist(save.character, 'Progress saved', 'menu'),
    onCharacter: () => setShowCharacter(true), onAbandonQuest: (id: QuestId) => changeQuest(id, 'abandon'), guildMail, storyMarker }
  const sheet = showCharacter && <CharacterDetails character={save.character} onClose={() => setShowCharacter(false)} onInventory={mapStatus.onInventory}
    onSlot={slot => openInventory(undefined, slot)} onTree={mapStatus.onTree} />
  const questDialog = questNpc && <QuestDialogue npc={questNpc} character={save.character} busy={saving} conflict={conflict} error={error} notice={notice}
    onAccept={id => changeQuest(id, 'accept')} onTurnIn={id => changeQuest(id, 'turn-in')} onReload={enterMenu} onClose={() => setQuestNpc(null)} />

  if (screen === 'guild') return <>
    <GuildScene {...mapStatus} onQuests={() => openQuests('guildmaster')} onFinish={() => {
      setEpilogue(false)
      if (save.character.checkpoint === 'guild') travel('ashford')
      else setScreen('town')
    }} />
    {sheet}
    {questDialog}
    {storyDialog}
  </>

  if (screen === 'town') return <>
    <TownMap {...mapStatus} onGuild={() => setScreen('guild')} onMayor={openQuests} onTravel={travel} onStore={() => { setNotice(''); setScreen('store') }}
      onBlacksmith={() => { setNotice(''); setLastForged(null); setScreen('smith') }} />
    {sheet}
    {questDialog}
    {storyDialog}
  </>

  if (screen === 'smith' && isTown(save.character.mapId)) return <Blacksmith character={save.character} town={save.character.mapId} busy={saving} notice={notice} error={error}
    conflict={conflict} onForge={forge} onRestore={restore} onBack={() => setScreen('town')} onInventory={() => openInventory(lastForged ? { kind: 'equipment', id: lastForged } : undefined)} onReload={enterMenu} />

  if (screen === 'store' && isTown(save.character.mapId)) return <GeneralStore character={save.character} town={save.character.mapId} busy={saving} notice={notice} error={error} conflict={conflict}
    onTrade={(character, message) => persist(character, message)} onBack={() => setScreen('town')} onInventory={() => openInventory()} onReload={enterMenu} />

  if (screen === 'field') return <>
    <FieldMap {...mapStatus} onTravel={travel} onBranch={branch => {
      const next = chooseDungeonBranch(save.character, branch)
      if (next !== save.character) void persist(next, 'Passage chosen · Saved')
    }} onEncounter={encounter => {
      const map = maps[save.character.mapId]
      if (saving || conflict || map.kind === 'town' || !availableEncounters(map, save.character).includes(encounter)) return
      setHunt({ character: save.character, encounter })
      setError('')
      setScreen('hunt')
    }} />
    {sheet}
    {storyDialog}
  </>

  if (screen === 'inventory') return <Inventory character={save.character} initialItem={inventoryItem} initialSlot={inventorySlot} busy={saving} notice={notice} error={error} conflict={conflict}
    onChange={(character, message) => persist(character, message)} onSave={exit => persist(save.character, 'Progress saved', exit ? 'menu' : undefined)} onReload={enterMenu}
    onBack={() => setScreen(save.character.checkpoint)} onTree={() => openTree('inventory')} />

  if (screen === 'tree') return <SkillTree character={save.character} locked={saving || conflict} notice={notice} error={error} conflict={conflict}
    onInvest={(character, message) => persist(character, message)} onBack={() => setScreen(treeBack)} onReload={enterMenu} />

  return null
}

function Loading({ title, status, error, character, onRetry, onBack }: { title: string; status: string; error: string; character?: Character; onRetry?: () => void; onBack: () => void }) {
  return <main className="loading-screen">
    <section className="paper travel-card">
      {character ? <CharacterArt character={character} className="loading-avatar" /> : <div className="seal" aria-hidden="true">D</div>}
      <h1>{title}</h1>
      {error ? <><p role="alert">{error}</p><div className="center-actions"><button className="button" onClick={onBack}>Back</button>{onRetry && <button className="button primary" onClick={onRetry}>Retry</button>}</div></>
        : <><p role="status">{status}</p><div className="loading-track" aria-hidden="true"><i /></div></>}
    </section>
  </main>
}

function ReplaceDialog({ characterName, slot, onCancel, onConfirm }: { characterName: string; slot: SaveSlot; onCancel: () => void; onConfirm: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => { dialog.current?.showModal() }, [])
  return <dialog ref={dialog} className="paper replace-dialog" aria-labelledby="replace-title" onCancel={event => { event.preventDefault(); onCancel() }}>
    <h2 id="replace-title">Start a new game?</h2>
    <p>The new character will replace {characterName} in slot {slot} upon entering the Guild Hall.</p>
    <div className="center-actions"><button className="button" autoFocus onClick={onCancel}>Cancel</button><button className="button primary" onClick={onConfirm}>Create a New Character</button></div>
  </dialog>
}
