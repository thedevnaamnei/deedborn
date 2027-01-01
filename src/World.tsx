import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { CharacterArt } from './AvatarArt'
import { enemyArt, guildHall, guildmaster, mapArt, mayorArt } from './art'
import type { Character } from './game'
import { availableEncounters, availableMapLinks, dungeonResetRemaining, encounterEnemy, encounterExperience, isDungeon, isTown, maps, recommendedFieldLevels, type Encounter, type MapId, type TownId } from './world-data'
import { RecoveryMeters, useRecoveredVitals } from './ui'
import { QuestTracker } from './QuestUi'
import { mayors, mayorsJobs, type QuestId } from './quests'
import { AudioToggle } from './game-audio'
import { dungeonBranches, expeditionRoutes, type DungeonBranch } from './expeditions'
import { forgeMaterials } from './forge-data'
import { townDevelopment } from './town-developments'

interface StatusProps {
  busy: boolean
  error: string
  conflict: boolean
  onReload: () => void
}

interface MapStatusProps extends StatusProps {
  character: Character
  notice: string
  onInventory: () => void
  onTree: () => void
  onSaveAndExit: () => void
  onCharacter: () => void
  onAbandonQuest: (id: QuestId) => void
  guildMail: ReactNode
  storyMarker: ReactNode
}

export function GuildScene({ character, busy, error, conflict, onFinish, onQuests, onReload, storyMarker }: StatusProps & { character: Character; onFinish: () => void; onQuests: () => void; storyMarker: ReactNode }) {
  const [line, setLine] = useState(0)
  const firstVisit = character.checkpoint === 'guild'
  const dialogue = firstVisit ? [
    `Come in, ${character.name}. I’m Elowen. I keep the guild hall here in Ashford.`,
    'A merchant came back through the North Gate with a broken cart and a story about a troll. The watch found goblin tracks in the hedgerow, too.',
    'Speak to the outfitter before you go. The town is safe. Once you’re past the gate, you can choose which encounters to take on.',
  ] : [`Welcome back, ${character.name}. If you’re headed out again, the outfitter can get you ready for the North Road.`]
  const lastLine = line === dialogue.length - 1

  return <main className="guild-scene" style={{ backgroundImage: `url(${guildHall})` }}>
    <h1 className="map-title">Ashford Guild Hall</h1>
    <div className="guild-stage">
      <CharacterArt character={character} className="guild-player" />
      <img className="guildmaster" src={guildmaster} alt="Guildmaster Elowen" />
    </div>
    <section className="guild-dialogue paper" aria-label="Guild conversation">
      <h2>Guildmaster Elowen</h2>
      <p aria-live="polite">{dialogue[line]}</p>
      <div className="dialogue-actions">
        <SaveNotice busy={busy} error={error} conflict={conflict} onReload={onReload} />
        {lastLine && storyMarker}
        {lastLine && <button className="button quiet" disabled={busy || conflict} onClick={onQuests}>Guild Quests</button>}
        <button className="button primary" disabled={busy || conflict} onClick={() => lastLine ? onFinish() : setLine(line + 1)}>{lastLine ? firstVisit ? 'Enter Ashford' : 'Back to Ashford' : 'Continue'} <span aria-hidden="true">›</span></button>
      </div>
    </section>
  </main>
}

type TravelProps = { onTravel: (destination: MapId) => void }

export function TownMap({ character, busy, error, conflict, notice, onReload, onGuild, onInventory, onTree, onTravel, onSaveAndExit, onStore, onBlacksmith, onMayor, onCharacter, onAbandonQuest, guildMail, storyMarker }: MapStatusProps & TravelProps & { onGuild: () => void; onStore: () => void; onBlacksmith: () => void; onMayor: (town: TownId) => void }) {
  const town = character.mapId
  if (!isTown(town)) return null
  const map = maps[town]
  const mayor = mayors[town]
  const jobs = mayorsJobs(character, town)
  const development = townDevelopment(character, town)
  const locked = busy || conflict
  return <main className={`map-page town-map town-${town}`} style={{ backgroundImage: `url(${mapArt[town]})` }}>
    <MapHeader name={map.name} description="Safe town" character={character} disabled={locked} onSaveAndExit={onSaveAndExit} onInventory={onInventory} onTree={onTree} onCharacter={onCharacter} onAbandonQuest={onAbandonQuest} guildMail={guildMail} />
    {storyMarker && <div className="map-story">{storyMarker}</div>}
    <div className="map-locations" aria-label="Town locations">
      <button className="town-npc" aria-label={mayor.name} aria-haspopup="dialog" style={{ '--npc-left': `${mayor.x}%`, '--npc-bottom': `${mayor.bottom}%` } as CSSProperties}
        disabled={locked} onClick={() => onMayor(town)}>
        <img src={mayorArt[town]} alt="" draggable={false} />
        <span className="town-npc-label"><strong>{mayor.name}</strong><small>{jobs ? `${jobs} ${jobs === 1 ? 'quest' : 'quests'}` : 'Speak'}</small></span>
      </button>
      {town === 'ashford' && <button className="map-marker marker-guild" disabled={locked} onClick={onGuild}><strong>Guild Hall</strong><span>Guildmaster Elowen</span></button>}
      <button className="map-marker marker-outfitter" disabled={locked} onClick={onInventory}><strong>Outfitter</strong><span>Inventory and upgrades</span></button>
      <button className="map-marker marker-smith" disabled={locked} onClick={onBlacksmith}><strong>Blacksmith</strong><span>Forge equipment</span></button>
      <button className="map-marker marker-store" disabled={locked} onClick={onStore}><strong>General Store</strong><span>Buy and sell</span></button>
      {town === 'ashford' && <button className="map-marker marker-gate" disabled={locked} onClick={() => onTravel('north-road')}><strong>North Gate</strong><span>Travel to North Road ›</span></button>}
      {development && <button className="town-landmark" type="button" disabled={locked}
        title={development.description} onClick={() => development.route ? onTravel(development.route) : onStore()}>
        <span className={`landmark-art landmark-${development.landmark}`} aria-hidden="true" />
        <span className="town-npc-label"><strong>{development.name}</strong><small>{development.route ? `Travel to ${maps[development.route].name} ›` : 'Extra gear at the store ›'}</small></span>
      </button>}
    </div>
    {character.mapId !== 'ashford' && <MapLinks character={character} locked={locked} onTravel={onTravel} />}
    <SaveNotice busy={busy} error={error} notice={notice} conflict={conflict} onReload={onReload} />
  </main>
}

export function FieldMap({ character, busy, error, conflict, notice, onReload, onTravel, onEncounter, onBranch, onSaveAndExit, onInventory, onTree, onCharacter, onAbandonQuest, guildMail, storyMarker }: MapStatusProps & TravelProps & { onEncounter: (encounter: Encounter) => void; onBranch: (branch: DungeonBranch) => void }) {
  const map = maps[character.mapId]
  if (map.kind === 'town') return null
  const levels = recommendedFieldLevels(map.encounters)
  const range = levels ? `Recommended Lv. ${levels.join('–')}` : ''
  const locked = busy || conflict
  const remaining = availableEncounters(map, character)
  const overleveled = levels && character.level > levels[1]
  const branchInfo = isDungeon(character.mapId) ? expeditionRoutes[character.mapId] : undefined
  const forkOpen = character.cleared.includes(map.encounters[0].id)
  const status = overleveled ? 'Above recommended level · No encounters'
    : remaining.length ? `${remaining.length} encounters left` : branchInfo && !character.dungeonBranch ? 'Choose a passage' : 'Area cleared'
  return <main className="map-page field-map" style={{ backgroundImage: `url(${mapArt[character.mapId]})` }}>
    <MapHeader name={map.name} description={`${map.kind === 'dungeon' ? 'Dungeon loot · Standard XP · ' : ''}${range} · ${status}`} character={character} disabled={locked} onSaveAndExit={onSaveAndExit} onInventory={onInventory} onTree={onTree} onCharacter={onCharacter} onAbandonQuest={onAbandonQuest} guildMail={guildMail} />
    {storyMarker && <div className="map-story">{storyMarker}</div>}
    <div className="map-locations encounter-locations" aria-label="Encounters">
      {remaining.map(encounter => {
        const enemy = encounterEnemy(encounter)
        const role = encounter.bossReward ? 'Boss' : encounter.wanderer ? 'Wanderer' : ''
        return <button key={encounter.id} className={`encounter-pin${encounter.bossReward ? ' boss-pin' : ''}`} disabled={locked} onClick={() => onEncounter(encounter)}
          style={{ '--pin-x': `${encounter.x}%`, '--pin-y': `${encounter.y}%` } as CSSProperties}
          aria-label={`${enemy.name} at ${encounter.place}, level ${encounter.level}${role ? `, ${role.toLowerCase()}` : ''}`}>
          <span className={`pin-portrait portrait-${enemy.id}`}><img src={enemyArt[enemy.id]} alt="" draggable={false} /><span aria-hidden="true" className="portrait-level">{encounter.level}</span></span>
          <span className="pin-label"><strong>{role ? enemy.name : encounter.place}</strong><small>{role && `${role} · `}Lv. {encounter.level} · {encounterExperience(encounter)} XP</small></span>
        </button>
      })}
    </div>
    {branchInfo && !overleveled && <section className="dungeon-fork paper" aria-label="Dungeon passages">
      {character.dungeonBranch ? <p><strong>{branchInfo[character.dungeonBranch]}</strong> · {remaining.some(encounter => encounter.branch) ? 'Defeat the passage guard to reach the boss.' : 'Passage cleared'}</p>
        : forkOpen ? <>
          <h2>Choose a Passage</h2>
          <div className="fork-paths">{dungeonBranches.map(branch => <button key={branch} className="button fork-path" type="button" disabled={locked} onClick={() => onBranch(branch)}>
            <strong>{branchInfo[branch]}</strong><small>{branch === 'workings' ? `Heavy opener · ${forgeMaterials[branchInfo.gem].name} and Silver Wire` : 'Guard and counter · Regional shield or jewelry'}</small>
          </button>)}</div>
        </> : <p>Clear {map.encounters[0].place} to reach the fork.</p>}
    </section>}
    <MapLinks character={character} locked={locked} onTravel={onTravel} />
    <SaveNotice busy={busy} error={error} notice={notice} conflict={conflict} onReload={onReload} />
  </main>
}

function MapLinks({ character, locked, onTravel }: TravelProps & { character: Character; locked: boolean }) {
  const [now, setNow] = useState(Date.now)
  const links = availableMapLinks(character)
  const hasTimer = links.some(id => isDungeon(id) && dungeonResetRemaining(character, id, now) > 0)
  useEffect(() => {
    if (!hasTimer) return
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [hasTimer])

  return <nav className="map-routes" aria-label="Travel routes">{links.map(id => {
    const destination = maps[id]
    const levels = destination.kind === 'town' ? null : recommendedFieldLevels(destination.encounters)
    const remaining = isDungeon(id) ? dungeonResetRemaining(character, id, now) : 0
    const seconds = Math.ceil(remaining / 1000)
    const detail = levels ? `Lv. ${levels.join('–')}` : 'Safe town'
    return <button className="map-route" key={id} disabled={locked} onClick={() => onTravel(id)}>
      <strong>{destination.name} <span aria-hidden="true">›</span></strong>
      <small>{destination.kind === 'dungeon' ? 'Dungeon · ' : ''}{detail}{seconds > 0 && ` · Reset in ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`}</small>
    </button>
  })}</nav>
}

function MapHeader({ name, description, character, disabled, onSaveAndExit, onInventory, onTree, onCharacter, onAbandonQuest, guildMail }:
  Pick<MapStatusProps, 'character' | 'onSaveAndExit' | 'onInventory' | 'onTree' | 'onCharacter' | 'onAbandonQuest' | 'guildMail'> & { name: string; description: string; disabled: boolean }) {
  const vitals = useRecoveredVitals(character)
  return <header className="map-header">
    <div className="map-heading"><div className="map-title"><h1>{name}</h1><p>{description}</p></div><RecoveryMeters character={character} vitals={vitals} /></div>
    <div className="map-controls">
      <div className="map-actions">
        <button className="button quiet character-badge" aria-haspopup="dialog" disabled={disabled} onClick={onCharacter}>{character.name} · Lv. {character.level}</button>
        <QuestTracker character={character} locked={disabled} onAbandon={onAbandonQuest} />
        <button className="button quiet" disabled={disabled} onClick={onInventory}>Inventory</button>
        <button className="button quiet" disabled={disabled} onClick={onTree}>Skill Tree</button>
        <button className="button quiet" disabled={disabled} onClick={onSaveAndExit}>Save and Exit</button>
      </div>
      <AudioToggle />
      {guildMail}
    </div>
  </header>
}

function SaveNotice({ busy, error, conflict, notice, onReload }: StatusProps & { notice?: string }) {
  const message = error || (busy ? 'Saving progress…' : notice)
  if (!message) return null
  return <div className="map-notice" role={error ? 'alert' : 'status'}>
    <span>{message}</span>{conflict && <button className="button small" onClick={onReload}>Return to Menu</button>}
  </div>
}
