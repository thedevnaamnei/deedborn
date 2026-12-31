import { AvatarArt } from './AvatarArt'
import { clearing } from './art'
import { CAMP_NAME, LEVEL_CAP, learnSkill, skills, stats, upgradeWeapon, weapons, xpForLevel, type Character, type Skill, type Weapon } from './game'
import { Icon, Progress } from './ui'

const weaponIds: Weapon[] = ['sword', 'spear']
const skillPaths: Skill[][] = [['guard', 'brace'], ['steady', 'bash']]

interface CampProps {
  character: Character
  busy: boolean
  notice: string
  error: string
  conflict: boolean
  onChange: (character: Character, message: string) => void
  onSave: (exit: boolean) => void
  onHunt: () => void
  onReload: () => void
}

export function Camp({ character, busy, notice, error, conflict, onChange, onSave, onHunt, onReload }: CampProps) {
  const { health, power, armor } = stats(character)
  const points = character.level - character.learned.length
  const canUpgrade = character.upgrades[character.equipped] === 0
  const locked = busy || conflict

  return <main className="interior page-width camp">
    <header className="page-heading camp-heading">
      <div><p className="eyebrow">The Road to Ashford</p><h1>{CAMP_NAME}</h1></div>
      <div className="heading-actions">
        <button className="button quiet" disabled={locked} onClick={() => onSave(false)}>Save Game</button>
        <button className="button quiet" disabled={locked} onClick={() => onSave(true)}>Save and Exit</button>
      </div>
    </header>
    <div className="save-status" role={error ? 'alert' : 'status'}>
      {error ? <><span>{error}</span>{conflict && <button className="button quiet" onClick={onReload}>Return to Menu</button>}</> : busy ? 'Saving progress…' : notice || 'Camp checkpoint saved'}
    </div>
    <div className="camp-layout">
      <section className="paper character-card" aria-label="Character and stats">
        <div className="camp-portrait"><div className="portrait-circle" /><AvatarArt avatar={character.avatar} weapon={character.equipped} /></div>
        <div className="character-summary">
          <h2>{character.name}</h2>
          <p className="character-level">Level {character.level}{character.level < LEVEL_CAP ? ' · Experience' : ' · Level cap'}</p>
          {character.level < LEVEL_CAP && <Progress label="Experience" value={character.xp} max={xpForLevel(character.level)} className="xp-meter" />}
          <dl className="stats"><div><dt>Health</dt><dd>{health}</dd></div><div><dt>Attack Power</dt><dd>{power}</dd></div><div><dt>Armor</dt><dd>{armor}</dd></div></dl>
        </div>
      </section>

      <div className="camp-main">
        <section className="hunt-card" aria-labelledby="hunt-title" style={{ backgroundImage: `linear-gradient(100deg, #253624f5, #2b3a28b3), url(${clearing})` }}>
          <div><p className="eyebrow">Hunt</p><h2 id="hunt-title">The Moss Troll</h2><p>A troll has taken the road at the ruined arch.</p></div>
          <button className="button gold" disabled={locked} onClick={onHunt}>Start Hunt <span aria-hidden="true">›</span></button>
        </section>

        <section className="paper camp-panel" aria-labelledby="gear-title">
          <div className="panel-heading"><h2 id="gear-title">Weapons</h2><span className="scrap"><Icon kind="scrap" /> {character.scrap} Iron Scrap</span></div>
          <div className="weapon-list">
            {weaponIds.map(weapon => {
              const loadout = weapons[weapon]
              const { power, armor } = stats(character, weapon)
              const equipped = character.equipped === weapon
              return <button key={weapon} className="weapon-choice" aria-pressed={equipped} disabled={locked} onClick={() => {
                if (!equipped) onChange({ ...character, equipped: weapon }, `${loadout.name} equipped · Saved`)
              }}>
                <Icon kind={loadout.icon} />
                <span><strong>{loadout.name}{character.upgrades[weapon] ? ' +1' : ''}</strong><small>{power} attack · {armor} armor</small><small className="weapon-description">{loadout.description}</small></span>
                {equipped && <span className="weapon-mark" aria-label="Equipped">✓</span>}
              </button>
            })}
          </div>
          <div className="forge">
            <div><h3>Forge</h3><p>{canUpgrade ? `${weapons[character.equipped].name} · ${power} → ${power + 2} attack power` : `${weapons[character.equipped].name} is fully upgraded.`}</p></div>
            <button className="button primary" disabled={locked || !canUpgrade || character.scrap === 0} onClick={() => onChange(upgradeWeapon(character), 'Weapon upgraded · Saved')}>Upgrade · 1 Scrap</button>
          </div>
        </section>

        <section className="paper camp-panel" aria-labelledby="skill-title">
          <div className="panel-heading"><h2 id="skill-title">Skill Tree</h2><span className="points-count">{points} {points === 1 ? 'point' : 'points'} available</span></div>
          <div className="tree-paths">
            {skillPaths.map((path, index) => <div className="tree-path" key={path[0]}>
              <h3>{index === 0 ? 'Guard' : 'Weapons'}</h3>
              {path.map(id => {
                const node = skills[id]
                const learned = character.learned.includes(id)
                const blocked = node.requires !== null && !character.learned.includes(node.requires)
                return <div className={`tree-node${learned ? ' learned' : ''}`} key={id}>
                  <div><span className="node-type">{node.type}</span><h4>{node.name}</h4><p>{node.description}</p></div>
                  <button className="button small" disabled={locked || learned || blocked || points === 0} onClick={() => onChange(learnSkill(character, id), `${node.name} learned · Saved`)} aria-label={`Learn ${node.name}`}>
                    {learned ? 'Learned' : blocked ? 'Locked' : 'Learn · 1 point'}
                  </button>
                </div>
              })}
            </div>)}
          </div>
        </section>
      </div>
    </div>
  </main>
}
