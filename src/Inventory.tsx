import { useState } from 'react'
import { CharacterArt } from './AvatarArt'
import { drinkPotion, equipmentInfo, LEVEL_CAP, materialIds, materialNames, qualities, potionDescription, potionIds, potions, stats, upgradeGear, xpForLevel, type Character, type InventoryItem, type Stats } from './game'
import { equipmentSlots, equipmentSlotLabels, equipOwned, fitsSlot, isEquipped, isTwoHanded, ownedUpgradeCost, unequipOwned, type EquipmentKind, type EquipmentSlot, type OwnedEquipment } from './equipment'
import { forgeMaterialIds, forgeMaterials, materialRarities } from './forge-data'
import { Coins, Icon, Progress, RecoveryMeters, useRecoveredVitals } from './ui'

interface Props {
  character: Character
  initialItem?: InventoryItem
  initialSlot?: EquipmentSlot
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

const categories = { weapon: 'Hand Gear', armor: 'Armor', jewelry: 'Jewelry', potion: 'Potions', material: 'Materials', forgeMaterial: 'Forging Materials' } as const
type Category = keyof typeof categories
const gearCategory = (kind?: EquipmentKind) => kind === 'armor' ? 'armor' : !kind || kind === 'weapon' || kind === 'shield' ? 'weapon' : 'jewelry'
const gearItem = ({ id }: OwnedEquipment) => ({ kind: 'equipment' as const, id })

export function Inventory({ character, initialItem, initialSlot, busy, notice, error, conflict, onChange, onSave, onBack, onTree, onReload }: Props) {
  const first = initialSlot ? character.gear.find(item => item.id === character.loadout[initialSlot]) ?? character.gear.find(item => fitsSlot(item, initialSlot))
    : character.gear.find(item => item.id === character.loadout.right) ?? character.gear[0]
  const [selected, select] = useState<InventoryItem | undefined>(initialItem ?? (first && gearItem(first)))
  const [tab, setTab] = useState<Category>(initialSlot ? initialSlot === 'right' || initialSlot === 'left' ? 'weapon' : initialSlot === 'armor' ? 'armor' : 'jewelry'
    : selected?.kind === 'potion' || selected?.kind === 'material' || selected?.kind === 'forgeMaterial' ? selected.kind
    : gearCategory(selected?.kind === 'equipment' ? equipmentInfo(character, selected)?.kind : undefined))
  const [target, setTarget] = useState(initialSlot)
  const { health, mana, power, armor, critChance, critDamage } = stats(character)
  const vitals = useRecoveredVitals(character)
  const atForge = character.checkpoint === 'town'
  const locked = busy || conflict

  const heldForging = forgeMaterialIds.filter(id => (character.forgeMaterials[id] ?? 0) > 0)
  function changeTab(kind: Category) {
    setTab(kind)
    setTarget(undefined)
    if (kind === 'weapon' || kind === 'armor' || kind === 'jewelry') {
      const next = character.gear.find(item => gearCategory(item.kind) === kind)
      select(next && gearItem(next))
    }
    if (kind === 'material') select({ kind, id: materialIds.find(id => character.materials[id] > 0) ?? 'scrap' })
    if (kind === 'potion') select({ kind, id: potionIds.find(id => character.potions[id] > 0) ?? 'smallHealth' })
    if (kind === 'forgeMaterial') select({ kind, id: heldForging[0] ?? 'bogIron' })
  }

  const gear = selected?.kind === 'equipment' ? selected : null
  const item = gear ? equipmentInfo(character, gear) : null
  const options = character.gear.filter(option => gearCategory(option.kind) === tab && (!target || fitsSlot(option, target)))
  const potion = selected?.kind === 'potion' ? potions[selected.id] : null
  const ingredient = selected?.kind === 'forgeMaterial' && heldForging.includes(selected.id) ? forgeMaterials[selected.id] : null
  const canDrink = selected?.kind === 'potion' && drinkPotion(character, selected.id, vitals.at) !== character
  const upgraded = item?.rank ?? 0
  const cost = item ? ownedUpgradeCost(item) : null
  const canUpgrade = cost && character.materials[cost.id] >= cost.count
  const targets = item ? equipmentSlots.filter(slot => fitsSlot(item, slot) && (!target || slot === target)
    && (!isTwoHanded(item) || slot === (target ?? 'right'))) : []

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
        <div className="camp-portrait"><CharacterArt character={character} /></div>
        <div className="character-summary"><h2>{character.name}</h2>
          <p className="character-level">Level {character.level}{character.level < LEVEL_CAP ? ' · Experience' : ' · Level cap'}</p>
          {character.level < LEVEL_CAP && <Progress label="Experience" value={character.xp} max={xpForLevel(character.level)} className="xp-meter" />}
          <RecoveryMeters character={character} vitals={vitals} />
          <dl className="stats"><div><dt>Max Health</dt><dd>{health}</dd></div><div><dt>Max Mana</dt><dd>{mana}</dd></div><div><dt>Attack Power</dt><dd>{power}</dd></div><div><dt>Armor</dt><dd>{armor}</dd></div><div><dt>Crit Chance</dt><dd>{critChance}%</dd></div><div><dt>Crit Damage</dt><dd>{critDamage}%</dd></div></dl>
        </div>
      </section>
      <section className="satchel" aria-label="Inventory items">
        <div className="satchel-tabs" role="group" aria-label="Item categories">
          {(Object.keys(categories) as Category[]).map(kind => <button key={kind} className="appearance-tab" aria-pressed={tab === kind} onClick={() => changeTab(kind)}>{categories[kind]}</button>)}
          <Coins amount={character.coins} />
        </div>
        {target && <p className="slot-filter">{equipmentSlotLabels[target]} <button className="button small quiet" onClick={() => setTarget(undefined)}>Show all {categories[tab].toLowerCase()}</button></p>}
        <div className="satchel-slots">
          {options.map(info =>
            <button className={`satchel-slot quality-${info.quality}`} key={info.id} aria-pressed={selected?.id === info.id} onClick={() => select(gearItem(info))}>
              <Icon kind={info.icon} /><strong>{info.name}{info.rank ? ` +${info.rank}` : ''}</strong>
              <small>{qualities[info.quality].name} · Lv. {info.level}{isEquipped(character, info.id) ? ' · Equipped' : ''}</small>
            </button>)}
          {(tab === 'weapon' || tab === 'armor' || tab === 'jewelry') && !options.length && <p className="empty-satchel">No matching gear carried.</p>}
          {tab === 'potion' && potionIds.filter(id => character.potions[id] > 0).map(id => <button className="satchel-slot" key={id} aria-pressed={selected?.id === id} onClick={() => select({ kind: 'potion', id })}>
            <Icon kind={potions[id].icon} /><strong>{potions[id].name}</strong><small>×{character.potions[id]}</small>
          </button>)}
          {tab === 'potion' && potionIds.every(id => character.potions[id] === 0) && <p className="empty-satchel">Your potion pouch is empty.</p>}
          {tab === 'material' && materialIds.filter(id => character.materials[id] > 0).map(id => <button key={id} className="satchel-slot" aria-pressed={selected?.id === id} onClick={() => select({ kind: 'material', id })}><Icon kind="scrap" /><strong>{materialNames[id]}</strong><small>×{character.materials[id]}</small></button>)}
          {tab === 'material' && materialIds.every(id => character.materials[id] === 0) && <p className="empty-satchel">Your materials pouch is empty.</p>}
          {tab === 'forgeMaterial' && heldForging.map(id => <button key={id} className="satchel-slot" aria-pressed={selected?.id === id} onClick={() => select({ kind: 'forgeMaterial', id })}>
            <Icon kind="scrap" /><strong>{forgeMaterials[id].name}</strong><small>×{character.forgeMaterials[id]}</small>
          </button>)}
          {tab === 'forgeMaterial' && !heldForging.length && <p className="empty-satchel">Your forging materials pouch is empty.</p>}
        </div>
        {selected && <div className="item-note" aria-label="Selected item">
          <div><h2>{item?.name ?? potion?.name ?? ingredient?.name ?? (selected.kind === 'material' ? materialNames[selected.id] : '')}{upgraded ? ' +' + upgraded : ''}</h2>
            {selected.kind === 'forgeMaterial' && ingredient && <>
              <p>{materialRarities[ingredient.rarity]} Forging Material · {character.forgeMaterials[selected.id]} carried</p>
              <p className="item-mods">{gearModifiers(ingredient.stats, 'weapon', 0)}</p>
            </>}
            {selected.kind === 'material' ? <p>{character.materials[selected.id]} carried · Used to upgrade gear at a town outfitter.</p> : selected.kind === 'potion' ? <>
              <p>{potionDescription(selected.id)} {character.potions[selected.id]} carried.</p>
              {potion && 'turns' in potion.effect && <p>Drink during combat from the skill strip.</p>}
            </> : <>
              {item && gear && <><p className={`quality-label quality-${item.quality}`}>{qualities[item.quality].name} · {item.level > 1 && `Lv. ${item.level} · `}Up to +{qualities[item.quality].cap}</p>
                <p>{item.description}</p><p className="item-mods">{gearModifiers(item.stats, item.kind, upgraded)}</p>
                {item.kind === 'weapon' && <p>{isTwoHanded(item) ? 'Two-handed' : 'One-handed'}</p>}</>}
            </>}
          </div>
          {gear && item && <div className="item-actions">
            {character.level < item.level && <p>Requires Lv. {item.level}</p>}
            {targets.map(slot => {
              const equipped = character.loadout[slot] === item.id
              const next = equipped ? unequipOwned(character, slot) : equipOwned(character, item.id, slot)
              const name = isTwoHanded(item) ? 'Both Hands' : equipmentSlotLabels[slot]
              const change = statsChange(stats(character), stats(next))
              return <div key={slot} className="equip-choice"><button className="button primary" disabled={locked || next === character}
                onClick={() => onChange(next, `${item.name} ${equipped ? 'unequipped' : 'equipped'} · Saved`)}>{equipped ? 'Unequip' : 'Equip'} · {name}</button>
                {change && <small>{change}</small>}</div>
            })}
            {gear && atForge && <button className="button" disabled={locked || !canUpgrade} onClick={() => onChange(upgradeGear(character, gear), `Upgraded to +${upgraded + 1} · Saved`)}>{cost ? `Upgrade +${upgraded + 1} · ${cost.count} ${materialNames[cost.id]}` : 'Fully upgraded'}</button>}
          </div>}
          {selected.kind === 'potion' && potion && !('turns' in potion.effect) && <button className="button primary" disabled={locked || !canDrink} onClick={() => {
            const updated = drinkPotion(character, selected.id)
            if (updated !== character) onChange(updated, `${potion.name} used · Saved`)
          }}>Drink Potion</button>}
        </div>}
      </section>
    </div>
  </main>
}

function gearModifiers(modifiers: Partial<Stats>, kind: EquipmentKind, rank: number) {
  const { power = 0, armor = 0, mana, health, critChance, critDamage } = modifiers
  const attack = power + (kind === 'weapon' ? rank * 2 : 0)
  const defense = armor + (kind === 'armor' || kind === 'shield' ? rank : 0)
  const life = (health ?? 0) + (kind === 'necklace' ? rank * 2 : 0)
  const magic = (mana ?? 0) + (kind === 'earring' ? rank : 0)
  const critical = (critChance ?? 0) + (kind === 'ring' ? rank : 0)
  return [attack && `+${attack} Attack`, defense && `+${defense} Armor`, life && `+${life} Health`, magic && `+${magic} Mana`, critical && `+${critical}% Crit Chance`, critDamage && `+${critDamage}% Crit Damage`].filter(Boolean).join(' · ')
}

const statNames = { health: 'HP', mana: 'Mana', power: 'Attack', armor: 'Armor', critChance: '% Crit Chance', critDamage: '% Crit Damage' }
function statsChange(before: Stats, after: Stats) {
  return (Object.keys(statNames) as (keyof Stats)[]).filter(key => before[key] !== after[key]).map(key => {
    const delta = after[key] - before[key]
    return `${delta > 0 ? '+' : ''}${delta}${statNames[key].startsWith('%') ? '' : ' '}${statNames[key]}`
  }).join(' · ')
}
