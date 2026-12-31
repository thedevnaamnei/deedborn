import { useState } from 'react'
import { AvatarArt } from './AvatarArt'
import { armors, drinkPotion, LEVEL_CAP, potionDescription, potionIds, potions, stats, upgradeWeapon, weapons, xpForLevel, type Character, type InventoryItem, type Stats } from './game'
import { Coins, Icon, Progress, RecoveryMeters, useRecoveredVitals } from './ui'

interface Props {
  character: Character
  initialItem?: InventoryItem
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
  const [selected, select] = useState<InventoryItem>(initialItem ?? { kind: 'weapon', id: character.equipped })
  const [tab, setTab] = useState<InventoryItem['kind']>(selected.kind)
  const { health, mana, power, armor, critChance, critDamage } = stats(character)
  const vitals = useRecoveredVitals(character)
  const atForge = character.checkpoint === 'town'
  const locked = busy || conflict

  function changeTab(kind: InventoryItem['kind']) {
    setTab(kind)
    if (kind === 'weapon') select({ kind, id: character.equipped })
    if (kind === 'armor') select({ kind, id: character.armor })
    if (kind === 'material') select({ kind, id: 'scrap' })
    if (kind === 'potion') select({ kind, id: potionIds.find(id => character.potions[id] > 0) ?? 'smallHealth' })
  }

  function equip() {
    if (selected.kind === 'weapon' && character.ownedWeapons.includes(selected.id)) {
      onChange({ ...character, equipped: selected.id }, `${weapons[selected.id].name} equipped · Saved`)
    }
    if (selected.kind === 'armor' && character.ownedArmor.includes(selected.id)) {
      onChange({ ...character, armor: selected.id }, `${armors[selected.id].name} equipped · Saved`)
    }
  }

  const weapon = selected.kind === 'weapon' ? weapons[selected.id] : null
  const item = selected.kind === 'weapon' ? weapons[selected.id] : selected.kind === 'armor' ? armors[selected.id] : null
  const potion = selected.kind === 'potion' ? potions[selected.id] : null
  const canDrink = selected.kind === 'potion' && drinkPotion(character, selected.id, vitals.at) !== character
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
          <RecoveryMeters character={character} vitals={vitals} />
          <dl className="stats"><div><dt>Max Health</dt><dd>{health}</dd></div><div><dt>Max Mana</dt><dd>{mana}</dd></div><div><dt>Attack Power</dt><dd>{power}</dd></div><div><dt>Armor</dt><dd>{armor}</dd></div><div><dt>Crit Chance</dt><dd>{critChance}%</dd></div><div><dt>Crit Damage</dt><dd>{critDamage}%</dd></div></dl>
        </div>
      </section>
      <section className="satchel" aria-label="Inventory items">
        <div className="satchel-tabs" role="group" aria-label="Item categories">
          <button className="appearance-tab" aria-pressed={tab === 'weapon'} onClick={() => changeTab('weapon')}>Weapons</button>
          <button className="appearance-tab" aria-pressed={tab === 'armor'} onClick={() => changeTab('armor')}>Armor</button>
          <button className="appearance-tab" aria-pressed={tab === 'potion'} onClick={() => changeTab('potion')}>Potions</button>
          <button className="appearance-tab" aria-pressed={tab === 'material'} onClick={() => changeTab('material')}>Materials</button>
          <Coins amount={character.coins} />
        </div>
        <div className="satchel-slots">
          {tab === 'weapon' && character.ownedWeapons.map(id => <button className="satchel-slot" key={id} aria-pressed={selected.id === id} onClick={() => select({ kind: 'weapon', id })}>
            <Icon kind={weapons[id].icon} /><strong>{weapons[id].name}{character.upgrades[id] ? ' +1' : ''}</strong>{id === character.equipped && <small>Equipped</small>}
          </button>)}
          {tab === 'armor' && character.ownedArmor.map(id => <button className="satchel-slot" key={id} aria-pressed={selected.id === id} onClick={() => select({ kind: 'armor', id })}>
            <Icon kind="shield" /><strong>{armors[id].name}</strong>{id === character.armor && <small>Equipped</small>}
          </button>)}
          {tab === 'potion' && potionIds.filter(id => character.potions[id] > 0).map(id => <button className="satchel-slot" key={id} aria-pressed={selected.id === id} onClick={() => select({ kind: 'potion', id })}>
            <Icon kind={potions[id].icon} /><strong>{potions[id].name}</strong><small>×{character.potions[id]}</small>
          </button>)}
          {tab === 'potion' && potionIds.every(id => character.potions[id] === 0) && <p className="empty-satchel">Your potion pouch is empty.</p>}
          {tab === 'material' && (character.scrap > 0 ? <button className="satchel-slot" aria-pressed="true" onClick={() => select({ kind: 'material', id: 'scrap' })}><Icon kind="scrap" /><strong>Iron Scrap ×{character.scrap}</strong></button> : <p className="empty-satchel">Your materials pouch is empty.</p>)}
        </div>
        <div className="item-note" aria-label="Selected item">
          <div><h2>{item?.name ?? potion?.name ?? 'Iron Scrap'}{upgraded ? ' +1' : ''}</h2>
            {selected.kind === 'material' ? <p>{character.scrap} carried · Spend scrap on weapon upgrades in Ashford.</p> : selected.kind === 'potion' ? <>
              <p>{potionDescription(selected.id)} {character.potions[selected.id]} carried.</p>
              {potion && 'turns' in potion.effect && <p>Drink during combat from the skill strip.</p>}
            </> : <>
              <p>{item?.description}</p>{weapon && <p className="item-mods">{weaponModifiers(weapon.stats, upgraded * 2)}</p>}
              {(selected.id === 'club' || selected.id === 'maul' || selected.id === 'ironbark') && <p>Dropped by the Moss Troll at the Ruined Arch.</p>}
            </>}
          </div>
          {(selected.kind === 'weapon' || selected.kind === 'armor') && <div className="item-actions">
            <button className="button primary" disabled={locked || equipped} onClick={equip}>{equipped ? 'Equipped' : 'Equip'}</button>
            {weapon && atForge && <button className="button" disabled={locked || !canUpgrade} onClick={() => onChange(upgradeWeapon(character), 'Weapon upgraded · Saved')}>{upgraded ? 'Fully upgraded' : 'Upgrade · 1 Iron Scrap'}</button>}
          </div>}
          {selected.kind === 'potion' && potion && !('turns' in potion.effect) && <button className="button primary" disabled={locked || !canDrink} onClick={() => {
            const updated = drinkPotion(character, selected.id)
            if (updated !== character) onChange(updated, `${potion.name} used · Saved`)
          }}>Drink Potion</button>}
        </div>
      </section>
    </div>
  </main>
}

function weaponModifiers(modifiers: Partial<Stats>, upgrade: number) {
  const { power = 0, armor, mana, critChance, critDamage } = modifiers
  return [`+${power + upgrade} Attack`, armor && `+${armor} Armor`, mana && `+${mana} Mana`, critChance && `+${critChance}% Crit Chance`, critDamage && `+${critDamage}% Crit Damage`].filter(Boolean).join(' · ')
}
