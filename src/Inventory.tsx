import { useState } from 'react'
import { AvatarArt } from './AvatarArt'
import { armorIds, armors, LEVEL_CAP, stats, upgradeWeapon, weapons, xpForLevel, type Armor, type Character, type Stats, type Weapon } from './game'
import { Icon, Progress } from './ui'

type Item = { kind: 'weapon'; id: Weapon } | { kind: 'armor'; id: Armor } | { kind: 'material'; id: 'scrap' }

interface Props {
  character: Character
  initialItem?: Weapon | 'scrap'
  busy: boolean
  notice: string
  error: string
  conflict: boolean
  onChange: (character: Character, message: string) => void
  onSave: (exit: boolean) => void
  onBack: () => void
  onTree: () => void
  onReload: () => void
}

export function Inventory({ character, initialItem, busy, notice, error, conflict, onChange, onSave, onBack, onTree, onReload }: Props) {
  const [selected, select] = useState<Item>(initialItem === 'scrap' ? { kind: 'material', id: 'scrap' } : { kind: 'weapon', id: initialItem ?? character.equipped })
  const [tab, setTab] = useState<Item['kind']>(selected.kind)
  const { health, mana, power, armor, critChance, critDamage } = stats(character)
  const atForge = character.checkpoint === 'town'
  const locked = busy || conflict

  function changeTab(kind: Item['kind']) {
    setTab(kind)
    if (kind === 'weapon') select({ kind, id: character.equipped })
    if (kind === 'armor') select({ kind, id: character.armor })
    if (kind === 'material') select({ kind, id: 'scrap' })
  }

  function equip() {
    if (selected.kind === 'weapon' && character.ownedWeapons.includes(selected.id)) {
      onChange({ ...character, equipped: selected.id }, `${weapons[selected.id].name} equipped · Saved`)
    }
    if (selected.kind === 'armor') onChange({ ...character, armor: selected.id }, `${armors[selected.id].name} equipped · Saved`)
  }

  const weapon = selected.kind === 'weapon' ? weapons[selected.id] : null
  const item = selected.kind === 'weapon' ? weapons[selected.id] : selected.kind === 'armor' ? armors[selected.id] : null
  const upgraded = selected.kind === 'weapon' ? character.upgrades[selected.id] : 0
  const equipped = selected.kind === 'weapon' ? selected.id === character.equipped : selected.kind === 'armor' && selected.id === character.armor
  const canUpgrade = selected.kind === 'weapon' && equipped && atForge && upgraded === 0 && character.scrap > 0

  return <main className="inventory-page interior page-width">
    <header className="page-heading">
      <div className="heading-actions"><button className="button quiet" onClick={onBack} disabled={locked}>‹ Map</button><h1>Inventory</h1></div>
      <div className="heading-actions"><button className="button quiet" onClick={onTree} disabled={locked}>Skill Tree</button><button className="button quiet" disabled={locked} onClick={() => onSave(false)}>Save Game</button><button className="button quiet" disabled={locked} onClick={() => onSave(true)}>Save and Exit</button></div>
    </header>
    <div className="save-status" role={error ? 'alert' : 'status'}>
      {error ? <><span>{error}</span>{conflict && <button className="button quiet" onClick={onReload}>Return to Menu</button>}</> : busy ? 'Saving progress…' : notice}
    </div>
    <div className="inventory-folio paper">
      <section className="inventory-figure" aria-label="Character and stats">
        <div className="camp-portrait"><AvatarArt avatar={character.avatar} weapon={character.equipped} /></div>
        <div className="character-summary"><h2>{character.name}</h2>
          <p className="character-level">Level {character.level}{character.level < LEVEL_CAP ? ' · Experience' : ' · Level cap'}</p>
          {character.level < LEVEL_CAP && <Progress label="Experience" value={character.xp} max={xpForLevel(character.level)} className="xp-meter" />}
          <dl className="stats"><div><dt>Max Health</dt><dd>{health}</dd></div><div><dt>Max Mana</dt><dd>{mana}</dd></div><div><dt>Attack Power</dt><dd>{power}</dd></div><div><dt>Armor</dt><dd>{armor}</dd></div><div><dt>Crit Chance</dt><dd>{critChance}%</dd></div><div><dt>Crit Damage</dt><dd>{critDamage}%</dd></div></dl>
        </div>
      </section>
      <section className="satchel" aria-label="Inventory items">
        <div className="satchel-tabs" role="group" aria-label="Item categories">
          <button className="appearance-tab" aria-pressed={tab === 'weapon'} onClick={() => changeTab('weapon')}>Weapons</button>
          <button className="appearance-tab" aria-pressed={tab === 'armor'} onClick={() => changeTab('armor')}>Armor</button>
          <button className="appearance-tab" aria-pressed={tab === 'material'} onClick={() => changeTab('material')}>Materials</button>
        </div>
        <div className="satchel-slots">
          {tab === 'weapon' && character.ownedWeapons.map(id => <button className="satchel-slot" key={id} aria-pressed={selected.id === id} onClick={() => select({ kind: 'weapon', id })}>
            <Icon kind={weapons[id].icon} /><strong>{weapons[id].name}{character.upgrades[id] ? ' +1' : ''}</strong>{id === character.equipped && <small>Equipped</small>}
          </button>)}
          {tab === 'armor' && armorIds.map(id => <button className="satchel-slot" key={id} aria-pressed={selected.id === id} onClick={() => select({ kind: 'armor', id })}>
            <Icon kind="shield" /><strong>{armors[id].name}</strong>{id === character.armor && <small>Equipped</small>}
          </button>)}
          {tab === 'material' && (character.scrap > 0 ? <button className="satchel-slot" aria-pressed="true" onClick={() => select({ kind: 'material', id: 'scrap' })}><Icon kind="scrap" /><strong>Iron Scrap ×{character.scrap}</strong></button> : <p className="empty-satchel">Your materials pouch is empty.</p>)}
        </div>
        <div className="item-note" aria-label="Selected item">
          <div><h2>{item?.name ?? 'Iron Scrap'}{upgraded ? ' +1' : ''}</h2>
            {selected.kind === 'material' ? <p>{character.scrap} carried · Spend scrap on weapon upgrades in Ashford.</p> : <>
              <p>{item?.description}</p>{weapon && <p className="item-mods">{weaponModifiers(weapon.stats, upgraded * 2)}</p>}
              {selected.id === 'club' && <p>Dropped by the Moss Troll at the Ruined Arch.</p>}
            </>}
          </div>
          {selected.kind !== 'material' && <div className="item-actions">
            <button className="button primary" disabled={locked || equipped} onClick={equip}>{equipped ? 'Equipped' : 'Equip'}</button>
            {weapon && atForge && <button className="button" disabled={locked || !canUpgrade} onClick={() => onChange(upgradeWeapon(character), 'Weapon upgraded · Saved')}>{upgraded ? 'Fully upgraded' : 'Upgrade · 1 Iron Scrap'}</button>}
          </div>}
        </div>
      </section>
    </div>
  </main>
}

function weaponModifiers(modifiers: Partial<Stats>, upgrade: number) {
  const { power = 0, armor, mana, critChance, critDamage } = modifiers
  return [`+${power + upgrade} Attack`, armor && `+${armor} Armor`, mana && `+${mana} Mana`, critChance && `+${critChance}% Crit Chance`, critDamage && `+${critDamage}% Crit Damage`].filter(Boolean).join(' · ')
}
