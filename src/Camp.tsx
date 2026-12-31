import { AvatarArt } from './AvatarArt'
import { clearing } from './art'
import { armorIds, armors, LEVEL_CAP, learnSkill, skills, stats, TOWN_NAME, upgradeWeapon, weaponIds, weapons, xpForLevel, type Character, type Skill } from './game'
import { Icon, Progress } from './ui'

const skillPaths: Skill[][] = [['guard', 'brace'], ['steady', 'bash']]
const statNodes: Skill[] = ['vigor', 'focus', 'plating', 'force', 'precision', 'severity']

interface CampProps {
  character: Character
  busy: boolean
  notice: string
  error: string
  conflict: boolean
  onChange: (character: Character, message: string) => void
  onSave: (exit: boolean) => void
  onTown: () => void
  onReload: () => void
}

export function Camp({ character, busy, notice, error, conflict, onChange, onSave, onTown, onReload }: CampProps) {
  const { health, mana, power, armor, critChance, critDamage } = stats(character)
  const points = character.level - character.learned.length
  const canUpgrade = character.upgrades[character.equipped] === 0
  const locked = busy || conflict

  return <main className="interior page-width camp">
    <header className="page-heading camp-heading">
      <div><p className="eyebrow">{TOWN_NAME}</p><h1>Outfitter</h1></div>
      <div className="heading-actions">
        <button className="button quiet" disabled={locked} onClick={onTown}>‹ Town Map</button>
        <button className="button quiet" disabled={locked} onClick={() => onSave(false)}>Save Game</button>
        <button className="button quiet" disabled={locked} onClick={() => onSave(true)}>Save and Exit</button>
      </div>
    </header>
    <div className="save-status" role={error ? 'alert' : 'status'}>
      {error ? <><span>{error}</span>{conflict && <button className="button quiet" onClick={onReload}>Return to Menu</button>}</> : busy ? 'Saving progress…' : notice || 'Camp checkpoint saved'}
    </div>
    <div className="camp-layout">
      <section className="paper character-card" aria-label="Character and stats">
        <div className="camp-portrait"><AvatarArt avatar={character.avatar} weapon={character.equipped} /></div>
        <div className="character-summary">
          <h2>{character.name}</h2>
          <p className="character-level">Level {character.level}{character.level < LEVEL_CAP ? ' · Experience' : ' · Level cap'}</p>
          {character.level < LEVEL_CAP && <Progress label="Experience" value={character.xp} max={xpForLevel(character.level)} className="xp-meter" />}
          <dl className="stats"><div><dt>Max Health</dt><dd>{health}</dd></div><div><dt>Max Mana</dt><dd>{mana}</dd></div><div><dt>Attack Power</dt><dd>{power}</dd></div><div><dt>Armor</dt><dd>{armor}</dd></div><div><dt>Crit Chance</dt><dd>{critChance}%</dd></div><div><dt>Crit Damage</dt><dd>{critDamage}%</dd></div></dl>
        </div>
      </section>

      <div className="camp-main">
        <section className="hunt-card" aria-labelledby="outfitter-title" style={{ backgroundImage: `url(${clearing})` }}>
          <div><h2 id="outfitter-title">Outfitter Brenn</h2><p>“Check your gear before you go through the North Gate.”</p></div>
        </section>

        <section className="paper camp-panel" aria-labelledby="gear-title">
          <div className="panel-heading"><h2 id="gear-title">Equipment</h2><span className="scrap"><Icon kind="scrap" /> {character.scrap} Iron Scrap</span></div>
          <h3 className="equipment-heading">Weapons</h3>
          <div className="weapon-list">
            {weaponIds.map(weapon => {
              const loadout = weapons[weapon]
              const equipped = character.equipped === weapon
              const modifiers = weaponModifiers(loadout.stats, character.upgrades[weapon] * 2)
              return <button key={weapon} className="weapon-choice" aria-pressed={equipped} disabled={locked} onClick={() => {
                if (!equipped) onChange({ ...character, equipped: weapon }, `${loadout.name} equipped · Saved`)
              }}>
                <Icon kind={loadout.icon} />
                <span><strong>{loadout.name}{character.upgrades[weapon] ? ' +1' : ''}</strong><small>{modifiers}</small><small className="weapon-description">{loadout.description}</small></span>
                {equipped && <span className="weapon-mark" aria-label="Equipped">✓</span>}
              </button>
            })}
          </div>
          <h3 className="equipment-heading armor-heading">Armor</h3>
          <div className="weapon-list">
            {armorIds.map(id => <button key={id} className="weapon-choice armor-choice" aria-pressed={character.armor === id} disabled={locked} onClick={() => {
              if (character.armor !== id) onChange({ ...character, armor: id }, `${armors[id].name} equipped · Saved`)
            }}>
              <Icon kind="shield" /><span><strong>{armors[id].name}</strong><small>{armors[id].description}</small></span>
              {character.armor === id && <span className="weapon-mark" aria-label="Equipped">✓</span>}
            </button>)}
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
              {path.map(id => <NodeCard key={id} id={id} character={character} locked={locked} onChange={onChange} />)}
            </div>)}
          </div>
          <h3 className="equipment-heading armor-heading">Base Stat Nodes</h3>
          <div className="stat-nodes">{statNodes.map(id => <NodeCard key={id} id={id} character={character} locked={locked} onChange={onChange} />)}</div>
        </section>
      </div>
    </div>
  </main>
}

function NodeCard({ id, character, locked, onChange }: { id: Skill; character: Character; locked: boolean; onChange: CampProps['onChange'] }) {
  const node = skills[id]
  const learned = character.learned.includes(id)
  const blocked = node.requires !== null && !character.learned.includes(node.requires)
  return <div className={`tree-node${learned ? ' learned' : ''}`}>
    <div><span className="node-type">{node.type === 'Stat' ? 'Stat · Always on' : node.type}</span><h4>{node.name}</h4><p>{node.description}</p></div>
    <button className="button small" disabled={locked || learned || blocked || character.level === character.learned.length} onClick={() => onChange(learnSkill(character, id), `${node.name} learned · Saved`)} aria-label={`Learn ${node.name}`}>
      {learned ? 'Learned' : blocked ? 'Locked' : 'Learn · 1 point'}
    </button>
  </div>
}

function weaponModifiers(modifiers: Partial<ReturnType<typeof stats>>, upgrade: number) {
  const { power = 0, armor, mana, critChance, critDamage } = modifiers
  return [`+${power + upgrade} Attack`, armor && `+${armor} Armor`, mana && `+${mana} Mana`, critChance && `+${critChance}% Crit Chance`, critDamage && `+${critDamage}% Crit Damage`].filter(Boolean).join(' · ')
}
