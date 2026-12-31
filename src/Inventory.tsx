import { useState } from 'react'
import { AvatarArt } from './AvatarArt'
import { armors, drinkPotion, gearCount, gearQuality, gearRank, LEVEL_CAP, materialIds, materialNames, qualities, potionDescription, potionIds, potions, stats, upgradeCost, upgradeGear, weapons, xpForLevel, type Character, type InventoryItem, type Stats } from './game'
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
    if (kind === 'material') select({ kind, id: materialIds.find(id => character.materials[id] > 0) ?? 'scrap' })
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

  const gear = selected.kind === 'weapon' || selected.kind === 'armor' ? selected : null
  const item = selected.kind === 'weapon' ? weapons[selected.id] : selected.kind === 'armor' ? armors[selected.id] : null
  const potion = selected.kind === 'potion' ? potions[selected.id] : null
  const canDrink = selected.kind === 'potion' && drinkPotion(character, selected.id, vitals.at) !== character
  const upgraded = gear ? gearRank(character, gear) : 0
  const copies = gear ? gearCount(character, gear) : 0
  const equipped = selected.kind === 'weapon' ? selected.id === character.equipped : selected.kind === 'armor' && selected.id === character.armor
  const cost = gear ? upgradeCost(character, gear) : null
  const canUpgrade = cost && character.materials[cost.id] >= cost.count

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
          {tab === 'weapon' && character.ownedWeapons.map(id => <button className={`satchel-slot quality-${weapons[id].quality}`} key={id} aria-pressed={selected.id === id} onClick={() => select({ kind: 'weapon', id })}>
            <Icon kind={weapons[id].icon} /><strong>{weapons[id].name}{character.upgrades[id] ? ' +' + character.upgrades[id] : ''}</strong>{id === character.equipped && <small>Equipped</small>}
          </button>)}
          {tab === 'armor' && character.ownedArmor.map(id => <button className={`satchel-slot quality-${armors[id].quality}`} key={id} aria-pressed={selected.id === id} onClick={() => select({ kind: 'armor', id })}>
            <Icon kind="shield" /><strong>{armors[id].name}{character.armorUpgrades[id] ? ` +${character.armorUpgrades[id]}` : ''}</strong>{id === character.armor && <small>Equipped</small>}
          </button>)}
          {tab === 'potion' && potionIds.filter(id => character.potions[id] > 0).map(id => <button className="satchel-slot" key={id} aria-pressed={selected.id === id} onClick={() => select({ kind: 'potion', id })}>
            <Icon kind={potions[id].icon} /><strong>{potions[id].name}</strong><small>×{character.potions[id]}</small>
          </button>)}
          {tab === 'potion' && potionIds.every(id => character.potions[id] === 0) && <p className="empty-satchel">Your potion pouch is empty.</p>}
          {tab === 'material' && materialIds.filter(id => character.materials[id] > 0).map(id => <button key={id} className="satchel-slot" aria-pressed={selected.id === id} onClick={() => select({ kind: 'material', id })}><Icon kind="scrap" /><strong>{materialNames[id]}</strong><small>×{character.materials[id]}</small></button>)}
          {tab === 'material' && materialIds.every(id => character.materials[id] === 0) && <p className="empty-satchel">Your materials pouch is empty.</p>}
        </div>
        <div className="item-note" aria-label="Selected item">
          <div><h2>{item?.name ?? potion?.name ?? (selected.kind === 'material' ? materialNames[selected.id] : '')}{upgraded ? ' +' + upgraded : ''}</h2>
            {selected.kind === 'material' ? <p>{character.materials[selected.id]} carried · Used to upgrade gear at a town outfitter.</p> : selected.kind === 'potion' ? <>
              <p>{potionDescription(selected.id)} {character.potions[selected.id]} carried.</p>
              {potion && 'turns' in potion.effect && <p>Drink during combat from the skill strip.</p>}
            </> : <>
              {item && gear && <><p className={`quality-label quality-${item.quality}`}>{qualities[item.quality].name} · Up to +{gearQuality(gear).cap}</p>
                <p>{item.description}</p><p className="item-mods">{gearModifiers(item.stats, gear.kind, upgraded)}</p>
                {copies > 1 && <p>{copies} carried · {copies - 1} spare</p>}</>}
            </>}
          </div>
          {(selected.kind === 'weapon' || selected.kind === 'armor') && <div className="item-actions">
            <button className="button primary" disabled={locked || equipped} onClick={equip}>{equipped ? 'Equipped' : 'Equip'}</button>
            {gear && atForge && <button className="button" disabled={locked || !canUpgrade} onClick={() => onChange(upgradeGear(character, gear), `Upgraded to +${upgraded + 1} · Saved`)}>{cost ? `Upgrade +${upgraded + 1} · ${cost.count} ${materialNames[cost.id]}` : 'Fully upgraded'}</button>}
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

function gearModifiers(modifiers: Partial<Stats>, kind: 'weapon' | 'armor', rank: number) {
  const { power = 0, armor = 0, mana, health, critChance, critDamage } = modifiers
  const attack = power + (kind === 'weapon' ? rank * 2 : 0)
  const defense = armor + (kind === 'armor' ? rank : 0)
  return [attack && `+${attack} Attack`, defense && `+${defense} Armor`, health && `+${health} Health`, mana && `+${mana} Mana`, critChance && `+${critChance}% Crit Chance`, critDamage && `+${critDamage}% Crit Damage`].filter(Boolean).join(' · ')
}
