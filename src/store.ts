import { equipmentInfo, gearCount, gearQuality, lootDetails, materialIds, materialNames, potionDescription, potionIds, potions, qualities, receiveGear,
  type Armor, type Character, type InventoryItem, type Material, type Potion, type Weapon } from './game'
import { isEquipped } from './equipment'
import { shopFinds } from './finds'
import { forgeMaterials, forgeMaterialIds, materialRarities } from './forge-data'
import type { TownId } from './world-data'
import { townDevelopment } from './town-developments'

export const STOCK_INTERVAL = 30 * 60 * 1000

export interface StoreVisit {
  window: number
  bought: Record<string, number>
}

interface Assortment {
  essentials: readonly Potion[]
  potions: readonly Potion[]
  weapons: readonly Weapon[]
  armor: readonly Armor[]
  materials: readonly Material[]
}

const assortments: Record<TownId, Assortment> = {
  ashford: {
    essentials: ['smallHealth', 'smallMana'],
    potions: ['lowHealth', 'lowMana', 'largeHealth', 'largeMana', 'ironhideTonic', 'battleTonic'],
    weapons: ['shortSword', 'buckler', 'axe', 'club', 'spear', 'bow', 'staff', 'tome'],
    armor: ['jerkin', 'coat', 'ironbark'],
    materials: ['scrap', 'resin'],
  },
  greyhaven: {
    essentials: ['largeHealth', 'largeMana'],
    potions: ['lowHealth', 'lowMana', 'highHealth', 'highMana', 'ironhideTonic', 'battleTonic'],
    weapons: ['maul', 'briarBow', 'fenStaff'],
    armor: ['quarryMail', 'fenMantle'],
    materials: ['scrap', 'resin', 'slate', 'silver'],
  },
  rimegate: {
    essentials: ['highHealth', 'highMana'],
    potions: ['largeHealth', 'largeMana', 'superiorHealth', 'superiorMana', 'ironhideTonic', 'battleTonic'],
    weapons: ['rimeAxe', 'cinderPike', 'glacierStaff'],
    armor: ['winterMail', 'glacierPlate'],
    materials: ['silver', 'glass', 'core'],
  },
  merewatch: {
    essentials: ['highHealth', 'highMana'],
    potions: ['largeHealth', 'largeMana', 'superiorHealth', 'superiorMana', 'ironhideTonic', 'battleTonic'],
    weapons: ['marchSpear', 'copperAxe', 'reedStaff'],
    armor: ['marchMail', 'brassPlate'],
    materials: ['slate', 'silver', 'core'],
  },
  sunward: {
    essentials: ['superiorHealth', 'superiorMana'],
    potions: ['largeHealth', 'largeMana', 'highHealth', 'highMana', 'ironhideTonic', 'battleTonic'],
    weapons: ['sunwardTome', 'citadelBow', 'glassSpear'],
    armor: ['sunCoat', 'sunLamellar'],
    materials: ['silver', 'glass', 'core'],
  },
  fordwatch: {
    essentials: ['superiorHealth', 'superiorMana'], potions: ['largeHealth', 'largeMana', 'highHealth', 'highMana', 'ironhideTonic', 'battleTonic'],
    weapons: ['fordSpear', 'fordBow', 'fordStaff'], armor: ['fordMail', 'sunCoat'], materials: ['resin', 'slate', 'silver', 'glass', 'core'],
  },
  borderhaven: {
    essentials: ['superiorHealth', 'superiorMana'], potions: ['highHealth', 'highMana', 'ironhideTonic', 'battleTonic'],
    weapons: ['borderAxe', 'borderSpear', 'moorTome'], armor: ['borderMail', 'fordMail'], materials: ['slate', 'silver', 'glass', 'core'],
  },
  lanternhold: {
    essentials: ['superiorHealth', 'superiorMana'], potions: ['highHealth', 'highMana', 'ironhideTonic', 'battleTonic'],
    weapons: ['lanternBow', 'lanternShield', 'ridgeStaff', 'causewaySpear'], armor: ['lanternPlate', 'causewayMail'], materials: ['resin', 'slate', 'silver', 'glass', 'core'],
  },
}

const gearPrices = [8, 18, 32, 60, 110, 200]
type StockedItem = Exclude<InventoryItem, { kind: 'equipment' | 'forgeMaterial' }>
const materialPrices: Record<Material, number> = { scrap: 4, resin: 6, slate: 10, silver: 14, glass: 18, core: 24 }
type StockRange = readonly [minimum: number, maximum: number]
const materialRanges: Record<Material, StockRange> = { scrap: [13, 15], resin: [10, 12], slate: [7, 9], silver: [5, 6], glass: [3, 4], core: [1, 2] }
const potionRanges: Record<Potion, StockRange> = {
  smallHealth: [10, 12], smallMana: [10, 12], lowHealth: [7, 9], lowMana: [7, 9], largeHealth: [5, 6], largeMana: [5, 6],
  highHealth: [3, 4], highMana: [3, 4], superiorHealth: [1, 2], superiorMana: [1, 2], perfectHealth: [0, 0], perfectMana: [0, 0],
  ironhideTonic: [2, 4], battleTonic: [2, 4],
}

function retail(item: StockedItem) {
  if (item.kind === 'potion') return potions[item.id].price
  if (item.kind === 'material') return materialPrices[item.id]
  return gearPrices[gearQuality(item).cap - 1]
}

export function stockWindow(now: number) {
  return Math.floor(now / STOCK_INTERVAL)
}

export function storeKey(item: InventoryItem) {
  return `${item.kind}:${item.id}`
}

function selectFrom<T>(pool: readonly T[], window: number, count: number): T[] {
  return Array.from({ length: count }, (_, index) => pool[(window + index) % pool.length])
}

function shipmentSize(item: StockedItem, town: TownId, window: number) {
  if (item.kind === 'weapon' || item.kind === 'armor' || item.kind === 'find') return 1
  const [min, max] = item.kind === 'potion' ? potionRanges[item.id] : materialRanges[item.id]
  const offset = Array.from(town + item.id).reduce((sum, char) => sum + char.charCodeAt(0), 0)
  return min + (window + offset) % (max - min + 1)
}

export function storeStock(character: Character, town: TownId, now: number) {
  const window = stockWindow(now)
  const stock = assortments[town]
  const visit = character.stores[town]
  const bought = visit?.window === window ? visit.bought : {}
  const entries: StockedItem[] = [
    ...[...stock.essentials, ...selectFrom(stock.potions, window, 4)].map(id => ({ kind: 'potion' as const, id })),
    ...selectFrom(stock.weapons, window, 2).map(id => ({ kind: 'weapon' as const, id })),
    ...selectFrom(stock.armor, window, 1).map(id => ({ kind: 'armor' as const, id })),
    ...selectFrom(shopFinds(town), window, townDevelopment(character, town)?.stock ? 3 : 2).map(id => ({ kind: 'find' as const, id })),
    ...selectFrom(stock.materials, window, 2).map(id => ({ kind: 'material' as const, id })),
  ]
  return entries.map(item => {
    const limit = shipmentSize(item, town, window)
    return { item, price: retail(item), quantity: Math.max(0, limit - (bought[storeKey(item)] ?? 0)) }
  })
}

export function storeInventory(character: Character): InventoryItem[] {
  return [
    ...character.gear.map(({ id }) => ({ kind: 'equipment' as const, id })),
    ...potionIds.filter(id => character.potions[id] > 0).map(id => ({ kind: 'potion' as const, id })),
    ...materialIds.filter(id => character.materials[id] > 0).map(id => ({ kind: 'material' as const, id })),
    ...forgeMaterialIds.filter(id => (character.forgeMaterials[id] ?? 0) > 0).map(id => ({ kind: 'forgeMaterial' as const, id })),
  ]
}

export function itemCount(character: Character, item: InventoryItem) {
  if (item.kind === 'potion') return character.potions[item.id]
  if (item.kind === 'material') return character.materials[item.id]
  if (item.kind === 'forgeMaterial') return character.forgeMaterials[item.id] ?? 0
  return item.kind === 'equipment' ? Number(Boolean(equipmentInfo(character, item))) : gearCount(character, item)
}

export function storeItemDetails(character: Character, item: InventoryItem) {
  if (item.kind === 'material') return { name: materialNames[item.id], icon: 'scrap' as const, description: 'Equipment upgrade material.' }
  if (item.kind === 'forgeMaterial') {
    const material = forgeMaterials[item.id]
    return { name: material.name, icon: 'scrap' as const, description: `${materialRarities[material.rarity]} Forging Material` }
  }
  if (item.kind === 'equipment') {
    const gear = equipmentInfo(character, item)
    if (!gear) return { name: 'Unavailable item', icon: 'scrap' as const, description: '' }
    return { name: `${gear.name}${gear.rank ? ` +${gear.rank}` : ''}`, icon: gear.icon, description: `${qualities[gear.quality].name} · Lv. ${gear.level} · ${gear.description}` }
  }
  const details = lootDetails(item)
  return { name: details.name, icon: details.icon,
    description: item.kind === 'potion' ? potionDescription(item.id) : `${gearQuality(item).name}${'level' in details ? ` · Lv. ${details.level}` : ''} · ${'description' in details ? details.description : ''}` }
}

export function buyFromStore(character: Character, town: TownId, item: InventoryItem, now = Date.now()): Character {
  if (character.checkpoint !== 'town' || character.mapId !== town || item.kind === 'equipment' || item.kind === 'forgeMaterial') return character
  const key = storeKey(item)
  const offer = storeStock(character, town, now).find(entry => storeKey(entry.item) === key)
  if (!offer || offer.quantity === 0 || offer.price <= 0 || character.coins < offer.price) return character
  const window = stockWindow(now)
  const visit = character.stores[town]
  const bought = visit?.window === window ? visit.bought : {}
  const updated: Character = { ...character, coins: character.coins - offer.price,
    stores: { ...character.stores, [town]: { window, bought: { ...bought, [key]: (bought[key] ?? 0) + 1 } } } }
  if (item.kind === 'potion') return { ...updated, potions: { ...updated.potions, [item.id]: updated.potions[item.id] + 1 } }
  if (item.kind === 'material') return { ...updated, materials: { ...updated.materials, [item.id]: updated.materials[item.id] + 1 } }
  return receiveGear(updated, item)
}

export function salePrice(character: Character, item: InventoryItem): number {
  const count = itemCount(character, item)
  if (!count) return 0
  if (item.kind === 'potion') return potions[item.id].price === 0 ? 25 : Math.max(1, Math.floor(retail(item) / 2))
  if (item.kind === 'material') return Math.floor(retail(item) / 2)
  if (item.kind === 'forgeMaterial') return (forgeMaterials[item.id].rarity || 5) * 4
  if (item.kind !== 'equipment' || isEquipped(character, item.id)) return 0
  const gear = equipmentInfo(character, item)!
  const price = gearPrices[qualities[gear.quality].cap - 1]
  return Math.floor(price * (gear.pairPart ? .25 : .5)) + gear.rank * 2
}

export function sellToStore(character: Character, town: TownId, item: InventoryItem): Character {
  if (character.checkpoint !== 'town' || character.mapId !== town) return character
  const price = salePrice(character, item)
  if (!price) return character
  const updated = { ...character, coins: character.coins + price }
  if (item.kind === 'potion') return { ...updated, potions: { ...updated.potions, [item.id]: updated.potions[item.id] - 1 } }
  if (item.kind === 'material') return { ...updated, materials: { ...updated.materials, [item.id]: updated.materials[item.id] - 1 } }
  if (item.kind === 'forgeMaterial') return { ...updated, forgeMaterials: { ...updated.forgeMaterials, [item.id]: (updated.forgeMaterials[item.id] ?? 0) - 1 } }
  if (item.kind === 'equipment') return { ...updated, gear: updated.gear.filter(gear => gear.id !== item.id) }
  return character
}
