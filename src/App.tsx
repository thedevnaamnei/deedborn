import { useEffect, useRef, useState } from 'react'
import { AvatarArt } from './AvatarArt'
import { Battle } from './Battle'
import { Blacksmith } from './Blacksmith'
import { GeneralStore } from './GeneralStore'
import { Creator } from './Creator'
import { Inventory } from './Inventory'
import { SkillTree } from './SkillTree'
import { CharacterDetails, GuildMail, QuestDialogue } from './QuestUi'
import { FieldMap, GuildScene, TownMap } from './World'
import { clearing, deedbornLogo, loadGameArt, loadImage, mapArt } from './art'
import { activeWeapon, carryVitals, claimEncounter, qualities, turnInQuest, type BattleState, type Character, type Checkpoint, type InventoryItem, type LootItem } from './game'
import { abandonQuest, acceptQuest, availableGuildQuests, questFor, readGuildLetters, type QuestId, type QuestNpc } from './quests'
import { attemptForge } from './forge'
import { moldFor, type ForgeMaterial, type ForgeMix, type MoldId } from './forge-data'
import { availableEncounters, isTown, maps, travelToMap, type Encounter, type MapId } from './world-data'
import { readSave, SaveConflict, writeSave, type SaveRecord } from './saves'

type Screen = 'title' | 'startup' | 'menu' | 'creator' | 'loading' | 'inventory' | 'tree' | 'hunt' | 'store' | 'smith' | Checkpoint
type GameLaunch = { kind: 'new'; character: Character; expectedRevision: number | null } | { kind: 'load' }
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
  const [launch, setLaunch] = useState<GameLaunch | null>(null)
  const [hunt, setHunt] = useState<{ character: Character; encounter: Encounter } | null>(null)
  const [inventoryItem, setInventoryItem] = useState<InventoryItem>()
  const [lastForged, setLastForged] = useState<string | null>(null)
  const [treeBack, setTreeBack] = useState<Screen>('town')
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [conflict, setConflict] = useState(false)
  const [saving, setSaving] = useState(false)
  const [confirmNew, setConfirmNew] = useState(false)
  const [questNpc, setQuestNpc] = useState<QuestNpc | null>(null)
  const [showCharacter, setShowCharacter] = useState(false)
  const operation = useRef(false)
  const wantsFullscreen = useRef(false)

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
    leavePlayDisplay()
    operation.current = true
    setError('')
    setConflict(false)
    setQuestNpc(null)
    setShowCharacter(false)
    setScreen('startup')
    try {
      const [record] = await Promise.all([readSave(), minimumLoadTime()])
      setSave(record)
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
        record = await writeSave(next.character, next.expectedRevision)
      } else {
        const [loaded] = await Promise.all([readSave(), loadGameArt(), minimumLoadTime()])
        if (!loaded) throw new Error('There is no local game to load.')
        await loadImage(mapArt[loaded.character.mapId])
        record = loaded
      }
      setSave(record)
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
      setSave(await writeSave(updated, save.revision))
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
      const character = state.outcome === 'victory' ? claimEncounter(current, hunt.encounter, loot) : state.outcome === 'defeat' ? travelToMap(current, current.lastTown) : current
      setSave(await writeSave(character, save.revision))
      setNotice(character.level > current.level ? `Level ${character.level} reached · Skill points available · Saved` : state.outcome === 'victory' ? 'Encounter reward collected · Saved' : '')
    } finally {
      operation.current = false
    }
  }

  function travel(destination: MapId) {
    if (!save) return
    const character = save.character
    const current = maps[character.mapId]
    if (!(current.links as readonly MapId[]).includes(destination) && !(character.checkpoint === 'guild' && destination === 'ashford')) return
    const next = travelToMap(character, destination)
    void persist(next, '', next.checkpoint)
  }

  function openInventory(item?: InventoryItem) {
    setShowCharacter(false)
    setInventoryItem(item)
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
    const next = readGuildLetters(save.character)
    if (next !== save.character) void persist(next, notice)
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

  async function forge(mold: MoldId, mix: ForgeMix, special: ForgeMaterial | null) {
    if (!save || operation.current || conflict) return
    const result = attemptForge(save.character, mold, mix, special)
    if (!result) return
    const message = result.gear ? `${qualities[result.gear.quality].name} ${moldFor(mold).name} forged · Saved` : 'The item broke. The selected materials were consumed · Saved'
    if (await persist(result.character, message)) setLastForged(result.gear?.id ?? null)
  }

  if (screen === 'title') return <main className="title-screen" style={{ backgroundImage: `linear-gradient(#40302312, #553b2a2b), url(${clearing})` }}>
    <section className="title-sheet">
      <h1 className="brand-heading"><img src={deedbornLogo} alt="Deedborn" width="2172" height="724" fetchPriority="high" /></h1>
      <p className="title-copy">A turn-based medieval RPG</p>
      <button className="button primary title-enter" onClick={enterMenu}>Enter <span aria-hidden="true">›</span></button>
    </section>
    <footer className="title-footer"><span>Playable demo</span><a href="https://github.com/thedevnaamnei/deedborn/blob/main/docs/first-demo.md">Demo plan ↗</a></footer>
  </main>

  if (screen === 'startup') return <Loading title="Opening Deedborn" status="Checking local saves…" error={error} onRetry={enterMenu} onBack={() => setScreen('title')} />

  if (screen === 'loading' && launch) return <Loading title="The road ahead" status={`Preparing ${maps[launch.kind === 'new' ? launch.character.mapId : save?.character.mapId ?? 'ashford'].name}…`} error={error}
    character={launch.kind === 'new' ? launch.character : save?.character} onRetry={conflict ? undefined : () => launchGame(launch)} onBack={enterMenu} />

  if (screen === 'menu') return <main className="menu-screen" style={{ backgroundImage: `linear-gradient(#59443525, #4d35263b), url(${clearing})` }}>
    <section className="menu-sheet paper">
      <h1 className="brand-heading"><img src={deedbornLogo} alt="Deedborn" width="2172" height="724" /></h1>
      <div className="menu-actions">
        <button className="button primary" onClick={() => {
          requestPlayDisplay()
          if (save) setConfirmNew(true)
          else setScreen('creator')
        }}>New Game <span aria-hidden="true">›</span></button>
        <button className="button" disabled={!save} onClick={() => {
          requestPlayDisplay()
          void launchGame({ kind: 'load' })
        }}>Load Game <span aria-hidden="true">›</span></button>
        <p className="save-summary">{save ? `${save.character.name} · Level ${save.character.level} · ${save.character.checkpoint === 'guild' ? 'Ashford Guild Hall' : maps[save.character.mapId].name}` : 'No saved game'}</p>
        <button className="button menu-exit" onClick={() => setScreen('title')}>Exit</button>
      </div>
    </section>
    {confirmNew && <ReplaceDialog onCancel={() => { setConfirmNew(false); leavePlayDisplay() }} onConfirm={() => { setConfirmNew(false); setScreen('creator') }} />}
  </main>

  if (screen === 'creator') return <Creator onBack={showMainMenu} onCreate={character => launchGame({ kind: 'new', character, expectedRevision: save?.revision ?? null })} />

  const guildQuests = save ? availableGuildQuests(save.character) : []
  const guildMail = save && guildQuests.length > 0
    ? <GuildMail character={save.character} quests={guildQuests} disabled={saving || conflict} onRead={openGuildLetter} /> : null

  if (screen === 'hunt' && hunt) return <Battle character={hunt.character} savedCharacter={save?.character ?? hunt.character} encounter={hunt.encounter} onSave={saveBattle}
    onLeave={() => { setScreen(save?.character.checkpoint ?? 'field'); setHunt(null) }} onInventory={openInventory} onReload={enterMenu} guildMail={guildMail} />

  if (!save) return null
  const mapStatus = { character: save.character, busy: saving, notice, error, conflict, onReload: enterMenu, onInventory: () => openInventory(), onTree: () => openTree(save.character.checkpoint), onSaveAndExit: () => persist(save.character, 'Progress saved', 'menu'),
    onCharacter: () => setShowCharacter(true), onAbandonQuest: (id: QuestId) => changeQuest(id, 'abandon'), guildMail }
  const sheet = showCharacter && <CharacterDetails character={save.character} onClose={() => setShowCharacter(false)} onInventory={mapStatus.onInventory} onTree={mapStatus.onTree} />
  const questDialog = questNpc && <QuestDialogue npc={questNpc} character={save.character} busy={saving} conflict={conflict} error={error} notice={notice}
    onAccept={id => changeQuest(id, 'accept')} onTurnIn={id => changeQuest(id, 'turn-in')} onReload={enterMenu} onClose={() => setQuestNpc(null)} />

  if (screen === 'guild') return <>
    <GuildScene {...mapStatus} onQuests={() => openQuests('guildmaster')} onFinish={() => save.character.checkpoint === 'guild' ? travel('ashford') : setScreen('town')} />
    {questDialog}
  </>

  if (screen === 'town') return <>
    <TownMap {...mapStatus} onGuild={() => setScreen('guild')} onMayor={openQuests} onTravel={travel} onStore={() => { setNotice(''); setScreen('store') }}
      onBlacksmith={() => { setNotice(''); setLastForged(null); setScreen('smith') }} />
    {sheet}
    {questDialog}
  </>

  if (screen === 'smith' && isTown(save.character.mapId)) return <Blacksmith character={save.character} town={save.character.mapId} busy={saving} notice={notice} error={error}
    conflict={conflict} onForge={forge} onBack={() => setScreen('town')} onInventory={() => openInventory(lastForged ? { kind: 'forged', id: lastForged } : undefined)} onReload={enterMenu} />

  if (screen === 'store' && isTown(save.character.mapId)) return <GeneralStore character={save.character} town={save.character.mapId} busy={saving} notice={notice} error={error} conflict={conflict}
    onTrade={(character, message) => persist(character, message)} onBack={() => setScreen('town')} onInventory={() => openInventory()} onReload={enterMenu} />

  if (screen === 'field') return <>
    <FieldMap {...mapStatus} onTravel={travel} onEncounter={encounter => {
      const map = maps[save.character.mapId]
      if (saving || conflict || map.kind === 'town' || !availableEncounters(map, save.character).includes(encounter)) return
      setHunt({ character: save.character, encounter })
      setError('')
      setScreen('hunt')
    }} />
    {sheet}
  </>

  if (screen === 'inventory') return <Inventory character={save.character} initialItem={inventoryItem} busy={saving} notice={notice} error={error} conflict={conflict}
    onChange={(character, message) => persist(character, message)} onSave={exit => persist(save.character, 'Progress saved', exit ? 'menu' : undefined)} onReload={enterMenu}
    onBack={() => setScreen(save.character.checkpoint)} onTree={() => openTree('inventory')} />

  if (screen === 'tree') return <SkillTree character={save.character} locked={saving || conflict} notice={notice} error={error} conflict={conflict}
    onInvest={(character, message) => persist(character, message)} onBack={() => setScreen(treeBack)} onReload={enterMenu} />

  return null
}

function Loading({ title, status, error, character, onRetry, onBack }: { title: string; status: string; error: string; character?: Character; onRetry?: () => void; onBack: () => void }) {
  return <main className="loading-screen">
    <section className="paper travel-card">
      {character ? <AvatarArt avatar={character.avatar} weapon={activeWeapon(character)} className="loading-avatar" /> : <div className="seal" aria-hidden="true">D</div>}
      <h1>{title}</h1>
      {error ? <><p role="alert">{error}</p><div className="center-actions"><button className="button" onClick={onBack}>Back</button>{onRetry && <button className="button primary" onClick={onRetry}>Retry</button>}</div></>
        : <><p role="status">{status}</p><div className="loading-track" aria-hidden="true"><i /></div></>}
    </section>
  </main>
}

function ReplaceDialog({ onCancel, onConfirm }: { onCancel: () => void; onConfirm: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => { dialog.current?.showModal() }, [])
  return <dialog ref={dialog} className="paper replace-dialog" aria-labelledby="replace-title" onCancel={event => { event.preventDefault(); onCancel() }}>
    <h2 id="replace-title">Start a new game?</h2>
    <p>Your current save will be replaced when the new character enters the guild hall.</p>
    <div className="center-actions"><button className="button" autoFocus onClick={onCancel}>Cancel</button><button className="button primary" onClick={onConfirm}>Create a New Character</button></div>
  </dialog>
}
