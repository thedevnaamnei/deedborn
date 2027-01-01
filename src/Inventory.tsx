import { useState } from 'react'
import { AvatarArt } from './AvatarArt'
import { activeWeapon, drinkPotion, equipmentCount, equipmentInfo, equipItem, equippedItem, LEVEL_CAP, materialIds, materialNames, qualities, potionDescription, potionIds, potions, stats, upgradeCost, upgradeGear, xpForLevel, type Character, type EquipmentItem, type InventoryItem, type Stats } from './game'
import { forgeMaterialIds, forgeMaterials, materialRarities } from './forge-data'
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
  const [selected, select] = useState<InventoryItem>(initialItem ?? equippedItem(character, 'weapon'))
  const [tab, setTab] = useState<Exclude<InventoryItem['kind'], 'forged'>>(selected.kind === 'forged' ? equipmentInfo(character, selected)?.kind ?? 'weapon' : selected.kind)
  const { health, mana, power, armor, critChance, critDamage } = stats(character)
  const vitals = useRecoveredVitals(character)
  const atForge = character.checkpoint === 'town'
  const locked = busy || conflict

  const heldForging = forgeMaterialIds.filter(id => (character.forgeMaterials[id] ?? 0) > 0)
  function changeTab(kind: typeof tab) {
    setTab(kind)
    if (kind === 'weapon' || kind === 'armor') select(equippedItem(character, kind))
    if (kind === 'material') select({ kind, id: materialIds.find(id => character.materials[id] > 0) ?? 'scrap' })
    if (kind === 'potion') select({ kind, id: potionIds.find(id => character.potions[id] > 0) ?? 'smallHealth' })
    if (kind === 'forgeMaterial') select({ kind, id: heldForging[0] ?? 'bogIron' })
  }

  const gear = selected.kind === 'weapon' || selected.kind === 'armor' || selected.kind === 'forged' ? selected : null
  const item = gear ? equipmentInfo(character, gear) : null
  const options: EquipmentItem[] = [
    ...character.ownedWeapons.map(id => ({ kind: 'weapon' as const, id })),
    ...character.ownedArmor.map(id => ({ kind: 'armor' as const, id })),
    ...character.forgedGear.map(({ id }) => ({ kind: 'forged' as const, id })),
  ]
  const potion = selected.kind === 'potion' ? potions[selected.id] : null
  const ingredient = selected.kind === 'forgeMaterial' && heldForging.includes(selected.id) ? forgeMaterials[selected.id] : null
  const canDrink = selected.kind === 'potion' && drinkPotion(character, selected.id, vitals.at) !== character
  const upgraded = item?.rank ?? 0
  const copies = gear ? equipmentCount(character, gear) : 0
  const equipped = item && equippedItem(character, item.kind).id === selected.id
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
        <div className="camp-portrait"><AvatarArt avatar={character.avatar} weapon={activeWeapon(character)} /></div>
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
          <button className="appearance-tab" aria-pressed={tab === 'forgeMaterial'} onClick={() => changeTab('forgeMaterial')}>Forging Materials</button>
          <Coins amount={character.coins} />
        </div>
        <div className="satchel-slots">
          {(tab === 'weapon' || tab === 'armor') && options.map(option => {
            const info = equipmentInfo(character, option)
            if (!info || info.kind !== tab) return null
            return <button className={`satchel-slot quality-${info.quality}`} key={option.id} aria-pressed={selected.id === option.id} onClick={() => select(option)}>
              <Icon kind={info.icon} /><strong>{info.name}{info.rank ? ` +${info.rank}` : ''}</strong>
              {option.kind === 'forged' && <small>{qualities[info.quality].name} · Lv. {info.level} · {option.id.toUpperCase()}</small>}
              {equippedItem(character, tab).id === option.id && <small>Equipped</small>}
            </button>
          })}
          {tab === 'potion' && potionIds.filter(id => character.potions[id] > 0).map(id => <button className="satchel-slot" key={id} aria-pressed={selected.id === id} onClick={() => select({ kind: 'potion', id })}>
            <Icon kind={potions[id].icon} /><strong>{potions[id].name}</strong><small>×{character.potions[id]}</small>
          </button>)}
          {tab === 'potion' && potionIds.every(id => character.potions[id] === 0) && <p className="empty-satchel">Your potion pouch is empty.</p>}
          {tab === 'material' && materialIds.filter(id => character.materials[id] > 0).map(id => <button key={id} className="satchel-slot" aria-pressed={selected.id === id} onClick={() => select({ kind: 'material', id })}><Icon kind="scrap" /><strong>{materialNames[id]}</strong><small>×{character.materials[id]}</small></button>)}
          {tab === 'material' && materialIds.every(id => character.materials[id] === 0) && <p className="empty-satchel">Your materials pouch is empty.</p>}
          {tab === 'forgeMaterial' && heldForging.map(id => <button key={id} className="satchel-slot" aria-pressed={selected.id === id} onClick={() => select({ kind: 'forgeMaterial', id })}>
            <Icon kind="scrap" /><strong>{forgeMaterials[id].name}</strong><small>×{character.forgeMaterials[id]}</small>
          </button>)}
          {tab === 'forgeMaterial' && !heldForging.length && <p className="empty-satchel">Your forging materials pouch is empty.</p>}
        </div>
        <div className="item-note" aria-label="Selected item">
          <div><h2>{item?.name ?? potion?.name ?? ingredient?.name ?? (selected.kind === 'material' ? materialNames[selected.id] : '')}{upgraded ? ' +' + upgraded : ''}</h2>
            {selected.kind === 'forgeMaterial' && ingredient && <>
              <p>{materialRarities[ingredient.rarity]} Forging Material · {character.forgeMaterials[selected.id]} carried</p>
              <p className="item-mods">{gearModifiers(ingredient.stats, 'weapon', 0)}</p>
            </>}
            {selected.kind === 'material' ? <p>{character.materials[selected.id]} carried · Used to upgrade gear at a town outfitter.</p> : selected.kind === 'potion' ? <>
              <p>{potionDescription(selected.id)} {character.potions[selected.id]} carried.</p>
              {potion && 'turns' in potion.effect && <p>Drink during combat from the skill strip.</p>}
            </> : <>
              {item && gear && <><p className={`quality-label quality-${item.quality}`}>{qualities[item.quality].name} · {gear.kind === 'forged' && `Lv. ${item.level} · `}Up to +{qualities[item.quality].cap}</p>
                <p>{item.description}</p><p className="item-mods">{gearModifiers(item.stats, item.kind, upgraded)}</p>
                {copies > 1 && <p>{copies} carried · {copies - 1} spare</p>}</>}
            </>}
          </div>
          {gear && item && <div className="item-actions">
            <button className="button primary" disabled={locked || equipped || character.level < item.level} onClick={() => onChange(equipItem(character, gear), `${item.name} equipped · Saved`)}>{equipped ? 'Equipped' : character.level < item.level ? `Requires Lv. ${item.level}` : 'Equip'}</button>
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
