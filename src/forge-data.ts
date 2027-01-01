import type { Quality, Stats, Weapon } from './game'
import type { DungeonId, TownId } from './world-data'

type Family = 'metal' | 'wood' | 'fiber' | 'gem'
interface MaterialDefinition {
  name: string
  family: Family | 'special'
  rarity: 0 | 1 | 2 | 3
  stats: Partial<Stats>
}

export const forgeMaterials = {
  bogIron: { name: 'Bog Iron', family: 'metal', rarity: 1, stats: { power: 1 } },
  ashTimber: { name: 'Ash Timber', family: 'wood', rarity: 1, stats: { critChance: 2 } },
  flaxTwine: { name: 'Flax Twine', family: 'fiber', rarity: 1, stats: { health: 2 } },
  temperedSteel: { name: 'Tempered Steel', family: 'metal', rarity: 2, stats: { power: 2, armor: 1 } },
  fenYew: { name: 'Fen Yew', family: 'wood', rarity: 2, stats: { critChance: 4 } },
  silverSilk: { name: 'Silver Silk', family: 'fiber', rarity: 2, stats: { health: 4, mana: 1 } },
  rimeSteel: { name: 'Rime Steel', family: 'metal', rarity: 3, stats: { power: 3, armor: 2 } },
  whitepineBurl: { name: 'Whitepine Burl', family: 'wood', rarity: 3, stats: { critChance: 6 } },
  frostWeave: { name: 'Frostweave Fiber', family: 'fiber', rarity: 3, stats: { health: 6, mana: 2 } },
  quarryIron: { name: 'Quarry Iron', family: 'metal', rarity: 1, stats: { armor: 1 } },
  cryptLinen: { name: 'Crypt Linen', family: 'fiber', rarity: 2, stats: { mana: 3 } },
  emberwood: { name: 'Emberwood', family: 'wood', rarity: 2, stats: { power: 2 } },
  spireAlloy: { name: 'Spire Alloy', family: 'metal', rarity: 3, stats: { armor: 4 } },
  foundryBrass: { name: 'Foundry Brass', family: 'metal', rarity: 2, stats: { power: 2, critDamage: 5 } },
  archiveSilk: { name: 'Archive Silk', family: 'fiber', rarity: 3, stats: { mana: 4, critChance: 2 } },
  lockOak: { name: 'Lock Oak', family: 'wood', rarity: 2, stats: { armor: 2, health: 3 } },
  graveYew: { name: 'Grave Yew', family: 'wood', rarity: 3, stats: { power: 3, critDamage: 6 } },
  lampsteel: { name: 'Lampsteel', family: 'metal', rarity: 3, stats: { power: 4, armor: 3 } },
  silverWire: { name: 'Silver Wire', family: 'metal', rarity: 1, stats: { mana: 2 } },
  riverQuartz: { name: 'River Quartz', family: 'gem', rarity: 1, stats: { health: 4 } },
  garnet: { name: 'Garnet', family: 'gem', rarity: 2, stats: { critDamage: 6 } },
  moonstone: { name: 'Moonstone', family: 'gem', rarity: 2, stats: { mana: 4 } },
  frostOpal: { name: 'Frost Opal', family: 'gem', rarity: 3, stats: { armor: 3, health: 4 } },
  lanternAmber: { name: 'Lantern Amber', family: 'gem', rarity: 3, stats: { critChance: 3, mana: 3 } },
  mossHeart: { name: 'Moss Heart', family: 'special', rarity: 0, stats: { power: 3 } },
  wardstone: { name: 'Wardstone', family: 'special', rarity: 0, stats: { armor: 3 } },
  spiritThread: { name: 'Spirit Thread', family: 'special', rarity: 0, stats: { mana: 5 } },
  windglass: { name: 'Windglass', family: 'special', rarity: 0, stats: { critChance: 7 } },
  emberPearl: { name: 'Ember Pearl', family: 'special', rarity: 0, stats: { health: 8 } },
  lockBronze: { name: 'Lockkeeper’s Bronze', family: 'special', rarity: 0, stats: { armor: 8 } },
  moorAsh: { name: 'Grave Ash', family: 'special', rarity: 0, stats: { health: 16 } },
  beaconLens: { name: 'Beacon Lens', family: 'special', rarity: 0, stats: { critChance: 11 } },
} as const satisfies Record<string, MaterialDefinition>

export type ForgeMaterial = keyof typeof forgeMaterials
export type ForgeTier = 1 | 2 | 3
export const forgeMaterialIds = Object.keys(forgeMaterials) as ForgeMaterial[]
export const materialRarities = ['Special', 'Common', 'Uncommon', 'Rare'] as const
export const ordinaryMaterials: Record<ForgeTier, readonly ForgeMaterial[]> = {
  1: ['bogIron', 'ashTimber', 'flaxTwine'],
  2: ['temperedSteel', 'fenYew', 'silverSilk'],
  3: ['rimeSteel', 'whitepineBurl', 'frostWeave'],
}

export const dungeonMaterials: Record<DungeonId, readonly [ForgeMaterial, ForgeMaterial, ForgeMaterial]> = {
  rootcellar: ['bogIron', 'ashTimber', 'flaxTwine'],
  quarry: ['quarryIron', 'ashTimber', 'flaxTwine'],
  crypt: ['temperedSteel', 'fenYew', 'cryptLinen'],
  vault: ['temperedSteel', 'emberwood', 'silverSilk'],
  spire: ['spireAlloy', 'whitepineBurl', 'frostWeave'],
  brassworks: ['foundryBrass', 'emberwood', 'silverSilk'],
  archive: ['rimeSteel', 'fenYew', 'archiveSilk'],
  lockVault: ['temperedSteel', 'lockOak', 'archiveSilk'],
  relayVault: ['spireAlloy', 'graveYew', 'frostWeave'],
  lampworks: ['lampsteel', 'graveYew', 'archiveSilk'],
}

interface MoldPattern {
  name: string
  families: readonly [readonly Family[], readonly Family[]]
  stats: Partial<Stats>
}
type Mold = MoldPattern & ({ kind: 'weapon'; weapon: Weapon } | { kind: 'armor' | 'shield' | 'ring' | 'necklace' | 'earring' })

const legacyMolds = {
  roadSword: { town: 'ashford', level: 1, name: 'Roadward Sword & Shield', kind: 'weapon', weapon: 'sword', families: [['metal'], ['wood', 'fiber']], stats: { power: 5, armor: 1 } },
  trailCoat: { town: 'ashford', level: 2, name: 'Road Quilted Coat', kind: 'armor', families: [['fiber'], ['wood', 'metal']], stats: { health: 4, armor: 1 } },
  ashBow: { town: 'ashford', level: 3, name: 'Ashwood Longbow', kind: 'weapon', weapon: 'bow', families: [['wood'], ['fiber', 'metal']], stats: { power: 7, critChance: 7 } },
  hearthStaff: { town: 'ashford', level: 5, name: 'Hearth Staff', kind: 'weapon', weapon: 'staff', families: [['wood'], ['metal', 'fiber']], stats: { power: 8, mana: 4 } },
  quarryAxe: { town: 'greyhaven', level: 8, name: 'Stonecut Axe', kind: 'weapon', weapon: 'axe', families: [['metal'], ['wood', 'fiber']], stats: { power: 12, critDamage: 15 } },
  fenPike: { town: 'greyhaven', level: 10, name: 'Fenwatch Pike', kind: 'weapon', weapon: 'spear', families: [['metal'], ['wood', 'fiber']], stats: { power: 14, critChance: 4 } },
  marshMail: { town: 'greyhaven', level: 11, name: 'Marsh Guard Mail', kind: 'armor', families: [['metal'], ['fiber', 'wood']], stats: { health: 10, armor: 4 } },
  fenTome: { town: 'greyhaven', level: 13, name: 'Fenward Tome', kind: 'weapon', weapon: 'tome', families: [['fiber'], ['metal', 'wood']], stats: { power: 15, mana: 8 } },
  frostShield: { town: 'rimegate', level: 21, name: 'Rimeguard Sword & Shield', kind: 'weapon', weapon: 'sword', families: [['metal'], ['wood', 'fiber']], stats: { power: 28, armor: 5 } },
  summitStaff: { town: 'rimegate', level: 24, name: 'Summit Staff', kind: 'weapon', weapon: 'glacierStaff', families: [['wood'], ['metal', 'fiber']], stats: { power: 32, mana: 9 } },
  summitPlate: { town: 'rimegate', level: 25, name: 'Highland Plate', kind: 'armor', families: [['metal'], ['fiber', 'wood']], stats: { health: 24, armor: 10 } },
  crownBow: { town: 'rimegate', level: 27, name: 'Crown Longbow', kind: 'weapon', weapon: 'bow', families: [['wood'], ['fiber', 'metal']], stats: { power: 36, critChance: 12 } },
  marchPike: { town: 'merewatch', level: 32, name: 'March Pike', kind: 'weapon', weapon: 'spear', families: [['metal'], ['wood', 'fiber']], stats: { power: 44, critChance: 9 } },
  copperBow: { town: 'merewatch', level: 35, name: 'Copperleaf Bow', kind: 'weapon', weapon: 'bow', families: [['wood'], ['fiber', 'metal']], stats: { power: 48, critChance: 13 } },
  riverPlate: { town: 'merewatch', level: 37, name: 'River Guard Plate', kind: 'armor', families: [['metal'], ['wood', 'fiber']], stats: { health: 35, armor: 13 } },
  kilnStaff: { town: 'merewatch', level: 40, name: 'Kiln Staff', kind: 'weapon', weapon: 'brassStaff', families: [['wood'], ['metal', 'fiber']], stats: { power: 54, mana: 13 } },
  duneAxe: { town: 'sunward', level: 42, name: 'Dune Axe', kind: 'weapon', weapon: 'axe', families: [['metal'], ['wood', 'fiber']], stats: { power: 61, critDamage: 24 } },
  desertTome: { town: 'sunward', level: 45, name: 'Desert Codex', kind: 'weapon', weapon: 'sunwardTome', families: [['fiber'], ['wood', 'metal']], stats: { power: 64, mana: 17 } },
  sunPlate: { town: 'sunward', level: 47, name: 'Sunstone Plate', kind: 'armor', families: [['metal'], ['wood', 'fiber']], stats: { health: 44, armor: 18 } },
  citadelShield: { town: 'sunward', level: 50, name: 'Citadel Sword & Shield', kind: 'weapon', weapon: 'sword', families: [['metal'], ['wood', 'fiber']], stats: { power: 72, armor: 7 } },
  fordPike: { town: 'fordwatch', level: 51, name: 'Ford Pike', kind: 'weapon', weapon: 'fordSpear', families: [['metal'], ['wood', 'fiber']], stats: { power: 84, critChance: 6 } },
  riverBow: { town: 'fordwatch', level: 55, name: 'River Bow', kind: 'weapon', weapon: 'fordBow', families: [['wood'], ['fiber', 'metal']], stats: { power: 92, critChance: 10 } },
  lockStaff: { town: 'fordwatch', level: 59, name: 'Lock Staff', kind: 'weapon', weapon: 'fordStaff', families: [['wood'], ['metal', 'fiber']], stats: { power: 96, mana: 17 } },
  fordRings: { town: 'fordwatch', level: 62, name: 'Floodguard Rings', kind: 'armor', families: [['metal'], ['fiber', 'wood']], stats: { health: 68, armor: 35 } },
  borderAxe: { town: 'borderhaven', level: 65, name: 'Border Watch Axe', kind: 'weapon', weapon: 'borderAxe', families: [['metal'], ['wood', 'fiber']], stats: { power: 109, critDamage: 20 } },
  moorCodex: { town: 'borderhaven', level: 70, name: 'Moor Codex', kind: 'weapon', weapon: 'moorTome', families: [['fiber'], ['wood', 'metal']], stats: { power: 118, mana: 23 } },
  relayShield: { town: 'borderhaven', level: 74, name: 'Relay Sword & Shield', kind: 'weapon', weapon: 'sword', families: [['metal'], ['wood', 'fiber']], stats: { power: 126, armor: 17 } },
  borderPlate: { town: 'borderhaven', level: 78, name: 'Border Watch Plate', kind: 'armor', families: [['metal'], ['fiber', 'wood']], stats: { health: 91, armor: 49 } },
  beaconLongbow: { town: 'lanternhold', level: 79, name: 'Beacon Longbow', kind: 'weapon', weapon: 'lanternBow', families: [['wood'], ['fiber', 'metal']], stats: { power: 132, critChance: 14 } },
  lanternAxe: { town: 'lanternhold', level: 83, name: 'Lantern Watch Axe', kind: 'weapon', weapon: 'axe', families: [['metal'], ['wood', 'fiber']], stats: { power: 140, critDamage: 30 } },
  ridgeStaff: { town: 'lanternhold', level: 86, name: 'Ridge Staff', kind: 'weapon', weapon: 'ridgeStaff', families: [['wood'], ['metal', 'fiber']], stats: { power: 145, mana: 25 } },
  beaconPlate: { town: 'lanternhold', level: 88, name: 'Beacon Plate', kind: 'armor', families: [['metal'], ['fiber', 'wood']], stats: { health: 108, armor: 58 } },
  lastPike: { town: 'lanternhold', level: 93, name: 'Last Span Pike', kind: 'weapon', weapon: 'causewaySpear', families: [['metal'], ['wood', 'fiber']], stats: { power: 161, critChance: 11 } },
  gateAxe: { town: 'lanternhold', level: 94, name: 'Gatekeeper’s Axe', kind: 'weapon', weapon: 'axe', families: [['metal'], ['wood', 'fiber']], stats: { power: 165, critDamage: 28 } },
  lightCodex: { town: 'lanternhold', level: 95, name: 'Book of Beacon Light', kind: 'weapon', weapon: 'keepersTome', families: [['fiber'], ['metal', 'wood']], stats: { power: 165, mana: 30 } },
  spanBow: { town: 'lanternhold', level: 96, name: 'Longspan Bow', kind: 'weapon', weapon: 'lanternBow', families: [['wood'], ['fiber', 'metal']], stats: { power: 164, critChance: 17 } },
  causewayShield: { town: 'lanternhold', level: 97, name: 'Causeway Sword & Shield', kind: 'weapon', weapon: 'sword', families: [['metal'], ['wood', 'fiber']], stats: { power: 170, armor: 24 } },
  furnaceStaff: { town: 'lanternhold', level: 98, name: 'Lens Furnace Staff', kind: 'weapon', weapon: 'ridgeStaff', families: [['wood'], ['metal', 'fiber']], stats: { power: 170, mana: 30 } },
  crossingPlate: { town: 'lanternhold', level: 99, name: 'Crossing Plate', kind: 'armor', families: [['metal'], ['fiber', 'wood']], stats: { health: 125, armor: 71 } },
} as const satisfies Record<string, Mold & { town: TownId; level: number }>

export const forgePatterns = {
  swordShield: { name: 'Sword & Shield', kind: 'weapon', weapon: 'sword', families: [['metal'], ['wood', 'fiber']], stats: { power: 5, armor: 2 } },
  singleSword: { name: 'Sword', kind: 'weapon', weapon: 'shortSword', families: [['metal'], ['wood', 'fiber']], stats: { power: 5 } },
  shield: { name: 'Shield', kind: 'shield', families: [['metal', 'wood'], ['wood', 'fiber', 'metal']], stats: { armor: 2, health: 2 } },
  battleAxe: { name: 'Battle Axe', kind: 'weapon', weapon: 'axe', families: [['metal'], ['wood', 'fiber']], stats: { power: 7, critDamage: 15 } },
  longSpear: { name: 'Spear', kind: 'weapon', weapon: 'spear', families: [['metal'], ['wood', 'fiber']], stats: { power: 8 } },
  longbow: { name: 'Bow', kind: 'weapon', weapon: 'bow', families: [['wood'], ['fiber', 'metal']], stats: { power: 5, critChance: 6 } },
  castStaff: { name: 'Staff', kind: 'weapon', weapon: 'staff', families: [['wood'], ['metal', 'fiber']], stats: { power: 4, mana: 4 } },
  spellTome: { name: 'Sorcerer’s Tome', kind: 'weapon', weapon: 'tome', families: [['fiber'], ['metal', 'wood']], stats: { power: 3, mana: 6 } },
  quiltedArmor: { name: 'Quilted Coat', kind: 'armor', families: [['fiber'], ['wood', 'metal']], stats: { health: 6, armor: 1 } },
  plateArmor: { name: 'Plate Armor', kind: 'armor', families: [['metal'], ['fiber', 'wood']], stats: { health: 4, armor: 3 } },
  ring: { name: 'Ring', kind: 'ring', families: [['metal'], ['gem']], stats: { critChance: 1 } },
  necklace: { name: 'Necklace', kind: 'necklace', families: [['metal', 'fiber'], ['gem']], stats: { health: 3, armor: 1 } },
  earring: { name: 'Earring', kind: 'earring', families: [['metal'], ['gem']], stats: { mana: 2, critDamage: 3 } },
} as const satisfies Record<string, Mold>

const molds = { ...legacyMolds, ...forgePatterns }
export type ForgePatternId = keyof typeof forgePatterns
export type MoldId = keyof typeof molds
export const forgePatternIds = Object.keys(forgePatterns) as ForgePatternId[]
export const craftableMolds = forgePatternIds.filter(id => id !== 'swordShield')
export const moldIds = Object.keys(molds) as MoldId[]
export type ForgeMix = readonly [ForgeMaterial, ForgeMaterial]
export type ForgeQuantities = readonly [number, number]

export const MAX_BREAKAGE = 30
export const blacksmiths: Record<TownId, { name: string; step: number; levels: readonly [number, number] }> = {
  ashford: { name: 'Brenn', step: 0, levels: [1, 5] },
  greyhaven: { name: 'Orla', step: 1, levels: [8, 13] },
  rimegate: { name: 'Hollis', step: 2, levels: [21, 27] },
  merewatch: { name: 'Cadan', step: 3, levels: [32, 40] },
  sunward: { name: 'Iona', step: 4, levels: [42, 50] },
  fordwatch: { name: 'Merrin', step: 5, levels: [51, 62] },
  borderhaven: { name: 'Kest', step: 6, levels: [65, 78] },
  lanternhold: { name: 'Halden', step: 6, levels: [79, 99] },
}

export function blacksmithBreakage(town: TownId) {
  return Math.min(MAX_BREAKAGE, Math.floor((30 + 10 * blacksmiths[town].step) * 100 / 3) / 100)
}

export function forgeMaterialLimits(town: TownId) {
  const min = 2 + Math.floor(blacksmiths[town].step / 2)
  return { min, max: min + 2 }
}

export function validForgeQuantities(town: TownId, quantities: unknown): quantities is ForgeQuantities {
  if (!Array.isArray(quantities) || quantities.length !== 2 || !quantities.every(count => Number.isSafeInteger(count) && count > 0)) return false
  const { min, max } = forgeMaterialLimits(town)
  const total = quantities[0] + quantities[1]
  return total >= min && total <= max
}

export interface ForgedGear {
  id: string
  mold: MoldId
  level: number
  town?: TownId
  quality: Quality
  mix: ForgeMix
  quantities: ForgeQuantities
  special: ForgeMaterial | null
  rank: number
}

export function moldFor(id: MoldId): Mold {
  return molds[id]
}

export function legacyMoldLevel(id: MoldId) {
  const mold = molds[id]
  return mold && 'level' in mold ? mold.level : undefined
}

export function fitsMold(mold: MoldId, slot: 0 | 1, material: ForgeMaterial) {
  const family = forgeMaterials[material].family
  return family !== 'special' && moldFor(mold).families[slot].includes(family)
}

const qualitySteps: Record<Quality, number> = { normal: 0, uncommon: 1, rare: 2, mythical: 3, legendary: 4, unique: 5 }
const weaponMastery: Record<Quality, number> = { normal: 0, uncommon: 0, rare: 0, mythical: .2, legendary: .5, unique: 1.05 }

export function forgedModifiers(gear: ForgedGear): Partial<Stats> {
  const mold = moldFor(gear.mold)
  const quality = qualitySteps[gear.quality]
  const result = { ...mold.stats }
  const levels = gear.town ? gear.level - 1 : 0
  if (mold.kind === 'weapon') {
    result.power = (result.power ?? 0) + Math.round(levels * 1.65)
    if (result.armor) result.armor += Math.round(levels * .2)
    if (result.mana) result.mana += Math.round(levels * .23)
  } else if (mold.kind === 'armor') {
    result.armor = (result.armor ?? 0) + Math.round(levels * (gear.mold === 'plateArmor' ? .68 : .43))
    result.health = (result.health ?? 0) + Math.round(levels * (gear.mold === 'plateArmor' ? 1.05 : 1.22))
  } else if (mold.kind === 'shield') {
    result.armor = (result.armor ?? 0) + Math.round(levels * .23)
    result.health = (result.health ?? 0) + Math.round(levels * .25)
  } else if (mold.kind === 'necklace') {
    result.health = (result.health ?? 0) + Math.round(levels * .35)
  } else if (mold.kind === 'earring') {
    result.mana = (result.mana ?? 0) + Math.round(levels * .13)
  } else {
    result.critChance = (result.critChance ?? 0) + Math.floor(levels / 22)
  }
  const grade: Partial<Stats> = mold.kind === 'weapon'
    ? { power: 2 * quality + Math.round((result.power ?? 0) * weaponMastery[gear.quality] * (.25 + .75 * gear.level / 99)) }
    : { armor: quality, health: 2 * quality }
  const modifiers: { stats: Partial<Stats>; weight: number }[] = [{ stats: grade, weight: 1 }, ...gear.mix.map((id, slot) => ({
    stats: forgeMaterials[id].stats, weight: 1 + .25 * (gear.quantities[slot] - 1),
  }))]
  if (gear.special) modifiers.push({ stats: forgeMaterials[gear.special].stats, weight: 1 })
  for (const { stats: modifier, weight } of modifiers) {
    for (const key of Object.keys(modifier) as (keyof Stats)[]) {
      result[key] = (result[key] ?? 0) + Math.round((modifier[key] ?? 0) * weight)
    }
  }
  return result
}

const outcomes = ['breakage', 'normal', 'uncommon', 'rare', 'mythical', 'legendary', 'unique'] as const
const rates = [
  [10, 28, 22, 20, 12, 7, 1],
  [10, 24, 21, 22, 13, 8, 2],
  [10, 20, 20, 22, 16, 10, 2],
  [10, 16, 18, 23, 18, 12, 3],
  [10, 12, 16, 23, 20, 15, 4],
]

export function forgeOdds(town: TownId, mix: ForgeMix, quantities: ForgeQuantities) {
  const total = quantities[0] + quantities[1]
  const recipeRarity = (forgeMaterials[mix[0]].rarity * quantities[0] + forgeMaterials[mix[1]].rarity * quantities[1]) / total
  const scale = Math.min(4, 2 * (recipeRarity - 1) + .35 * (total - forgeMaterialLimits(town).min))
  const low = Math.floor(scale)
  const high = Math.ceil(scale)
  const breakage = blacksmithBreakage(town)
  return outcomes.map((outcome, index) => ({
    outcome,
    percent: index === 0 ? breakage : (rates[low][index] + (rates[high][index] - rates[low][index]) * (scale - low)) * (100 - breakage) / 90,
  }))
}
