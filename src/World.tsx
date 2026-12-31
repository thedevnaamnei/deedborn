import { useState } from 'react'
import { AvatarArt } from './AvatarArt'
import { fieldMap, guildHall, guildmaster, townMap } from './art'
import { enemies, enemyExperience, northRoad, TOWN_NAME, type Character, type EnemyId } from './game'

interface StatusProps {
  busy: boolean
  error: string
  conflict: boolean
  onReload: () => void
}

interface MapStatusProps extends StatusProps {
  character: Character
  notice: string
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

export function TownMap({ character, busy, error, conflict, notice, onReload, onGuild, onOutfitter, onField, onSaveAndExit }: MapStatusProps & { onGuild: () => void; onOutfitter: () => void; onField: () => void }) {
  const locked = busy || conflict
  return <main className="map-page town-map" style={{ backgroundImage: `url(${townMap})` }}>
    <MapHeader name={TOWN_NAME} description="Safe town" character={character} disabled={locked} onSaveAndExit={onSaveAndExit} />
    <div className="map-locations" aria-label="Town locations">
      <button className="map-marker marker-guild" disabled={locked} onClick={onGuild}><strong>Guild Hall</strong><span>Guildmaster Elowen</span></button>
      <button className="map-marker marker-outfitter" disabled={locked} onClick={onOutfitter}><strong>Outfitter</strong><span>Equipment, forge, and skills</span></button>
      <button className="map-marker marker-gate" disabled={locked} onClick={onField}><strong>North Gate</strong><span>Travel to the North Road ›</span></button>
    </div>
    <SaveNotice busy={busy} error={error} notice={notice} conflict={conflict} onReload={onReload} />
  </main>
}

export function FieldMap({ character, busy, error, conflict, notice, onReload, onTown, onEncounter, onSaveAndExit }: MapStatusProps & { onTown: () => void; onEncounter: (id: EnemyId) => void }) {
  const [minimum, maximum] = northRoad.levelRange
  const range = minimum === maximum ? `Enemy level ${minimum}` : `Enemy levels ${minimum}–${maximum}`
  const locked = busy || conflict
  return <main className="map-page field-map" style={{ backgroundImage: `url(${fieldMap})` }}>
    <MapHeader name={northRoad.name} description={range} character={character} disabled={locked} onSaveAndExit={onSaveAndExit} />
    <div className="map-locations" aria-label="Field encounters">
      <button className="map-marker marker-town" disabled={locked} onClick={onTown}><strong>‹ Ashford</strong><span>Return to town</span></button>
      {northRoad.encounters.map(id => {
        const enemy = enemies[id]
        return <button key={id} className={`map-marker marker-${id}`} disabled={locked} onClick={() => onEncounter(id)}>
          <strong>{enemy.name}</strong><span>{enemy.place} · Lv. {enemy.level} · {enemyExperience(enemy.level)} XP</span>
        </button>
      })}
    </div>
    <SaveNotice busy={busy} error={error} notice={notice} conflict={conflict} onReload={onReload} />
  </main>
}

function MapHeader({ name, description, character, disabled, onSaveAndExit }: { name: string; description: string; character: Character; disabled: boolean; onSaveAndExit: () => void }) {
  return <header className="map-header">
    <div className="map-title"><h1>{name}</h1><p>{description}</p></div>
    <div className="map-actions"><span>{character.name} · Lv. {character.level}</span><button className="button quiet" disabled={disabled} onClick={onSaveAndExit}>Save and Exit</button></div>
  </header>
}

function SaveNotice({ busy, error, conflict, notice, onReload }: StatusProps & { notice?: string }) {
  const message = error || (busy ? 'Saving progress…' : notice)
  if (!message) return null
  return <div className="map-notice" role={error ? 'alert' : 'status'}>
    <span>{message}</span>{conflict && <button className="button small" onClick={onReload}>Return to Menu</button>}
  </div>
}
