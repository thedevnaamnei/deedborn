import { useState, type CSSProperties } from 'react'
import { AvatarArt } from './AvatarArt'
import { fieldMap, goblin, guildHall, guildmaster, townMap, troll } from './art'
import { enemies, encounterExperience, northRoad, recommendedFieldLevels, TOWN_NAME, type Character, type Encounter } from './game'
import { RecoveryMeters, useRecoveredVitals } from './ui'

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
}

export function GuildScene({ character, busy, error, conflict, onFinish, onReload }: StatusProps & { character: Character; onFinish: () => void }) {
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
      <AvatarArt avatar={character.avatar} weapon={character.equipped} className="guild-player" />
      <img className="guildmaster" src={guildmaster} alt="Guildmaster Elowen" />
    </div>
    <section className="guild-dialogue paper" aria-label="Guild conversation">
      <h2>Guildmaster Elowen</h2>
      <p aria-live="polite">{dialogue[line]}</p>
      <div className="dialogue-actions">
        <SaveNotice busy={busy} error={error} conflict={conflict} onReload={onReload} />
        <button className="button primary" disabled={busy || conflict} onClick={() => lastLine ? onFinish() : setLine(line + 1)}>{lastLine ? firstVisit ? 'Enter Ashford' : 'Back to Ashford' : 'Continue'} <span aria-hidden="true">›</span></button>
      </div>
    </section>
  </main>
}

export function TownMap({ character, busy, error, conflict, notice, onReload, onGuild, onInventory, onTree, onField, onSaveAndExit, onApothecary }: MapStatusProps & { onGuild: () => void; onField: () => void; onApothecary: () => void }) {
  const locked = busy || conflict
  return <main className="map-page town-map" style={{ backgroundImage: `url(${townMap})` }}>
    <MapHeader name={TOWN_NAME} description="Safe town" character={character} disabled={locked} onSaveAndExit={onSaveAndExit} onInventory={onInventory} onTree={onTree} />
    <div className="map-locations" aria-label="Town locations">
      <button className="map-marker marker-guild" disabled={locked} onClick={onGuild}><strong>Guild Hall</strong><span>Guildmaster Elowen</span></button>
      <button className="map-marker marker-outfitter" disabled={locked} onClick={onInventory}><strong>Outfitter</strong><span>Inventory and forge</span></button>
      <button className="map-marker marker-apothecary" disabled={locked} onClick={onApothecary}><strong>Apothecary</strong><span>Potions</span></button>
      <button className="map-marker marker-gate" disabled={locked} onClick={onField}><strong>North Gate</strong><span>Travel to the North Road ›</span></button>
    </div>
    <SaveNotice busy={busy} error={error} notice={notice} conflict={conflict} onReload={onReload} />
  </main>
}

export function FieldMap({ character, busy, error, conflict, notice, onReload, onTown, onEncounter, onSaveAndExit, onInventory, onTree }: MapStatusProps & { onTown: () => void; onEncounter: (encounter: Encounter) => void }) {
  const levels = recommendedFieldLevels(northRoad.encounters)
  const range = levels ? `Recommended Lv. ${levels[0] === levels[1] ? levels[0] : `${levels[0]}–${levels[1]}`}` : 'Boss encounter'
  const locked = busy || conflict
  const remaining = northRoad.encounters.filter(encounter => !character.cleared.includes(encounter.id))
  return <main className="map-page field-map" style={{ backgroundImage: `url(${fieldMap})` }}>
    <MapHeader name={northRoad.name} description={`${range} · ${remaining.length ? `${remaining.length} left` : 'Road cleared'}`} character={character} disabled={locked} onSaveAndExit={onSaveAndExit} onInventory={onInventory} onTree={onTree} />
    <div className="map-locations encounter-locations" aria-label="Field encounters">
      <button className="map-marker marker-town" disabled={locked} onClick={onTown}><strong>‹ Ashford</strong><span>Return to town</span></button>
      {remaining.map(encounter => {
        const enemy = enemies[encounter.enemy]
        const boss = 'bossReward' in encounter
        return <button key={encounter.id} className={`encounter-pin${boss ? ' boss-pin' : ''}`} disabled={locked} onClick={() => onEncounter(encounter)}
          style={{ '--pin-x': `${encounter.x}%`, '--pin-y': `${encounter.y}%` } as CSSProperties}
          aria-label={`${enemy.name} at ${encounter.place}, level ${encounter.level}${boss ? ', boss' : ''}`}>
          <span className={`pin-portrait portrait-${enemy.id}`}><img src={enemy.id === 'troll' ? troll : goblin} alt="" draggable={false} /><span aria-hidden="true" className="portrait-level">{encounter.level}</span></span>
          <span className="pin-label"><strong>{boss ? enemy.name : encounter.place}</strong><small>{boss ? 'Boss · ' : ''}Lv. {encounter.level} · {encounterExperience(encounter)} XP</small></span>
        </button>
      })}
    </div>
    <SaveNotice busy={busy} error={error} notice={notice} conflict={conflict} onReload={onReload} />
  </main>
}

function MapHeader({ name, description, character, disabled, onSaveAndExit, onInventory, onTree }: { name: string; description: string; character: Character; disabled: boolean; onSaveAndExit: () => void; onInventory: () => void; onTree: () => void }) {
  const vitals = useRecoveredVitals(character)
  return <header className="map-header">
    <div className="map-heading"><div className="map-title"><h1>{name}</h1><p>{description}</p></div><RecoveryMeters character={character} vitals={vitals} /></div>
    <div className="map-actions"><span>{character.name} · Lv. {character.level}</span><button className="button quiet" disabled={disabled} onClick={onInventory}>Inventory</button><button className="button quiet" disabled={disabled} onClick={onTree}>Skill Tree</button><button className="button quiet" disabled={disabled} onClick={onSaveAndExit}>Save and Exit</button></div>
  </header>
}

function SaveNotice({ busy, error, conflict, notice, onReload }: StatusProps & { notice?: string }) {
  const message = error || (busy ? 'Saving progress…' : notice)
  if (!message) return null
  return <div className="map-notice" role={error ? 'alert' : 'status'}>
    <span>{message}</span>{conflict && <button className="button small" onClick={onReload}>Return to Menu</button>}
  </div>
}
