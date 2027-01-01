import { armors, qualities, weaponIds, weapons, type Armor, type GearItem, type Material, type Quality, type Stats, type Weapon } from './game'
import { forgeMaterials, forgedModifiers, moldFor, type ForgedGear } from './forge-data'
import { findProfile, validFind } from './finds'

export const equipmentSlotLabels = {
  right: 'Right Hand', left: 'Left Hand', armor: 'Armor', necklace: 'Necklace', ring1: 'Ring 1', ring2: 'Ring 2', earring: 'Earring',
} as const
export type EquipmentSlot = keyof typeof equipmentSlotLabels
export const equipmentSlots = Object.keys(equipmentSlotLabels) as EquipmentSlot[]
export type Hand = 'right' | 'left'
export const hands = ['right', 'left'] as const
export type JewelryKind = 'ring' | 'necklace' | 'earring'
export type EquipmentKind = 'weapon' | 'shield' | 'armor' | JewelryKind
export type EquipmentIcon = 'sword' | 'axe' | 'bow' | 'spear' | 'staff' | 'tome' | 'club' | EquipmentKind
export type RelicTrait = 'warden' | 'reprisal' | 'channel' | 'surge' | 'focus' | 'vigor'
const relicTraits: readonly RelicTrait[] = ['warden', 'reprisal', 'channel', 'surge', 'focus', 'vigor']
export type EquipmentItem = { kind: 'equipment'; id: string }

export interface EquipmentProfile {
  name: string
  kind: EquipmentKind
  icon: EquipmentIcon
  quality: Quality
  rank: number
  level: number
  stats: Partial<Stats>
  description: string
  weapon?: Weapon
  spell?: { name: string; cost: number; bonus: number }
  catalog?: GearItem
  appearance?: 'jerkin' | 'padded'
  relic?: RelicTrait
  pairPart?: boolean
}
export type OwnedEquipment = EquipmentProfile & { id: string }
export interface EquipmentState {
  gear: OwnedEquipment[]
  loadout: Record<EquipmentSlot, string | null>
  nextGearId: number
}
export interface LegacyEquipment {
  equipped: Weapon
  armor: Armor
  ownedWeapons: Weapon[]
  ownedArmor: Armor[]
  spareWeapons: Partial<Record<Weapon, number>>
  spareArmor: Partial<Record<Armor, number>>
  upgrades: Record<Weapon, number>
  armorUpgrades: Record<Armor, number>
  forgedGear: ForgedGear[]
  forgedWeapon: string | null
  forgedArmor: string | null
  nextForgeId: number
}

export function emptyEquipment(): EquipmentState {
  return { gear: [], loadout: { right: null, left: null, armor: null, necklace: null, ring1: null, ring2: null, earring: null }, nextGearId: 1 }
}

export function addEquipment<C extends EquipmentState>(character: C, profiles: readonly EquipmentProfile[]) {
  const received = profiles.map((profile, index) => ({ ...profile, id: `g-${character.nextGearId + index}` }))
  return { character: { ...character, gear: [...character.gear, ...received], nextGearId: character.nextGearId + received.length }, received }
}

export function equipmentIn<C extends EquipmentState>(character: C, slot: EquipmentSlot) {
  return character.gear.find(item => item.id === character.loadout[slot])
}

export function isEquipped(character: EquipmentState, id: string) {
  return equipmentSlots.some(slot => character.loadout[slot] === id)
}

export function isTwoHanded(item: EquipmentProfile) {
  const style = item.weapon && weapons[item.weapon].style
  return style === 'bow' || style === 'spear' || style === 'club' || style === 'maul' || (style === 'staff' && item.weapon !== 'staff')
}

export function fitsSlot(item: EquipmentProfile, slot: EquipmentSlot) {
  if (slot === 'right' || slot === 'left') return item.kind === 'weapon' || item.kind === 'shield'
  if (slot === 'ring1' || slot === 'ring2') return item.kind === 'ring'
  return item.kind === slot
}

export function equipOwned<C extends EquipmentState & { level: number }>(character: C, itemId: string, slot: EquipmentSlot): C {
  const item = character.gear.find(gear => gear.id === itemId)
  if (!item || item.level > character.level || !fitsSlot(item, slot) || character.loadout[slot] === itemId) return character
  const loadout = { ...character.loadout }
  const outgoing = equipmentIn(character, slot)
  for (const key of equipmentSlots) {
    if (loadout[key] === itemId || (outgoing && isTwoHanded(outgoing) && loadout[key] === outgoing.id)) loadout[key] = null
  }
  if (isTwoHanded(item)) {
    loadout.right = loadout.left = itemId
  } else loadout[slot] = itemId
  return { ...character, loadout }
}

export function unequipOwned<C extends EquipmentState>(character: C, slot: EquipmentSlot): C {
  const id = character.loadout[slot]
  if (!id) return character
  const loadout = { ...character.loadout }
  for (const key of equipmentSlots) if (loadout[key] === id) loadout[key] = null
  return { ...character, loadout }
}

export function weaponIn(character: EquipmentState, hand: Hand) {
  const item = equipmentIn(character, hand)
  return item?.kind === 'weapon' ? item : undefined
}

export function primaryHand(character: EquipmentState): Hand {
  return weaponIn(character, 'right') || !weaponIn(character, 'left') ? 'right' : 'left'
}

export function equippedShield(character: EquipmentState) {
  return hands.map(hand => equipmentIn(character, hand)).find(item => item?.kind === 'shield')
}

function isSwordBundle(weapon: Weapon) {
  return weapons[weapon].style === 'sword' && weapon !== 'shortSword' && weapon !== 'buckler'
}

function splitSword(profile: EquipmentProfile, name: string): EquipmentProfile[] {
  const { armor, ...stats } = profile.stats
  const starter = profile.catalog?.kind === 'weapon' && profile.catalog.id === 'sword'
  return [
    { ...profile, name: starter ? 'Roadward Sword' : name, weapon: starter ? 'shortSword' : profile.weapon, pairPart: true, stats,
      description: 'A one-handed sword.', catalog: starter ? { kind: 'weapon', id: 'shortSword' } : profile.catalog },
    { ...profile, kind: 'shield', icon: 'shield', name: starter ? 'Roadward Buckler' : `${name} Shield`, pairPart: true, weapon: undefined, rank: 0, stats: { armor: armor ?? 0 },
      description: 'A one-handed shield. Enables learned shield skills.', catalog: starter ? { kind: 'weapon', id: 'buckler' } : undefined },
  ]
}

const weaponLevels: Partial<Record<Weapon, number>> = {
  club: 3, maul: 5, briarBow: 4, slateAxe: 10, fenStaff: 10, cryptTome: 15, cinderPike: 17,
  furnaceShield: 20, rimeAxe: 21, glacierStaff: 23, galeBow: 26, spireSword: 29, marchSpear: 31,
  copperAxe: 35, reedStaff: 33, brassStaff: 39, sunwardTome: 42, citadelBow: 46, glassSpear: 44, archiveSword: 49,
}
const armorLevels: Partial<Record<Armor, number>> = {
  ironbark: 3, quarryMail: 8, fenMantle: 10, silverMail: 14, cinderPlate: 17, vaultMantle: 20,
  winterMail: 21, glacierPlate: 24, spireMantle: 29, marchMail: 31, brassPlate: 36,
  sunCoat: 42, sunLamellar: 46, archivePlate: 49,
}

export function catalogLevel(item: GearItem, legacy = false) {
  if (item.kind === 'find') return findProfile(item.id).level
  const definition = item.kind === 'weapon' ? weapons[item.id] : armors[item.id]
  if ('level' in definition) return definition.level
  return legacy ? 1 : (item.kind === 'weapon' ? weaponLevels[item.id] : armorLevels[item.id]) ?? 1
}

export function catalogProfiles(item: GearItem, rank = 0, legacy = false): EquipmentProfile[] {
  if (item.kind === 'find') return [{ ...findProfile(item.id), rank }]
  const level = catalogLevel(item, legacy)
  if (item.kind === 'armor') {
    const gear = armors[item.id]
    return [{ ...gear, kind: 'armor', icon: 'armor', level, rank, catalog: item, appearance: item.id === 'jerkin' ? 'jerkin' : 'padded' }]
  }
  const gear = weapons[item.id]
  const profile: EquipmentProfile = { ...gear, kind: item.id === 'buckler' ? 'shield' : 'weapon', weapon: item.id === 'buckler' ? undefined : item.id,
    level, rank, catalog: item }
  return isSwordBundle(item.id) ? splitSword(profile, gear.name.replace(/\s*& Shield$/, '') + (gear.name.endsWith('& Shield') ? '' : ' Sword')) : [profile]
}

export function forgedProfiles(gear: ForgedGear, legacy = false): EquipmentProfile[] {
  const mold = moldFor(gear.mold)
  const profile: EquipmentProfile = {
    kind: mold.kind, name: mold.name,
    icon: mold.kind === 'weapon' ? weapons[mold.weapon].icon : mold.kind,
    weapon: mold.kind === 'weapon' ? mold.weapon : undefined,
    quality: gear.quality, rank: gear.rank, level: gear.level, stats: forgedModifiers(gear),
    description: gear.special ? `Forged with ${forgeMaterials[gear.special].name}.` : 'Forged at a town blacksmith.',
    appearance: mold.kind === 'armor' ? 'padded' : undefined,
  }
  if (!legacy && (gear.mold === 'castStaff' || gear.mold === 'spellTome')) {
    const staff = gear.mold === 'castStaff'
    profile.spell = { name: staff ? 'Forge Spark' : 'Forgeseal', cost: (staff ? 3 : 5) + Math.floor(gear.level / 25),
      bonus: (staff ? 5 : 8) + Math.floor(gear.level * (staff ? .35 : .48)) }
    profile.description = `${profile.description} Casts ${profile.spell.name}.`
  }
  return legacy && mold.kind === 'weapon' && isSwordBundle(mold.weapon)
    ? splitSword(profile, mold.name.replace(/\s*& Shield$/, '')) : [profile]
}

export function migrateEquipment(previous: LegacyEquipment): EquipmentState {
  const state = emptyEquipment()
  function take(profiles: readonly EquipmentProfile[]) {
    const records = profiles.map(profile => ({ ...profile, id: `g-${state.nextGearId++}` }))
    state.gear.push(...records)
    return records
  }
  function arm(items: OwnedEquipment[]) {
    const weapon = items[0]
    state.loadout.right = weapon.id
    state.loadout.left = isTwoHanded(weapon) ? weapon.id : items[1]?.id ?? null
  }

  for (const weapon of previous.ownedWeapons) {
    const item = { kind: 'weapon', id: weapon } as const
    const primary = take(catalogProfiles(item, previous.upgrades[weapon], true))
    if (!previous.forgedWeapon && previous.equipped === weapon) arm(primary)
    const copies = catalogProfiles(item, 0, true)
    for (let count = previous.spareWeapons[weapon] ?? 0; count > 0; count--) take(copies)
  }
  for (const armor of previous.ownedArmor) {
    const item = { kind: 'armor', id: armor } as const
    const primary = take(catalogProfiles(item, previous.armorUpgrades[armor], true))[0]
    if (!previous.forgedArmor && previous.armor === armor) state.loadout.armor = primary.id
    const copies = catalogProfiles(item, 0, true)
    for (let count = previous.spareArmor[armor] ?? 0; count > 0; count--) take(copies)
  }
  for (const forged of previous.forgedGear) {
    const gear = take(forgedProfiles(forged, true))
    if (forged.id === previous.forgedWeapon) arm(gear)
    if (forged.id === previous.forgedArmor) state.loadout.armor = gear[0].id
  }
  return state
}

const upgradeMaterials: readonly Material[] = ['scrap', 'resin', 'slate', 'silver', 'glass', 'core']

export function ownedUpgradeCost(item: EquipmentProfile) {
  if (item.rank >= qualities[item.quality].cap) return null
  return { id: upgradeMaterials[item.rank], count: item.rank ? 2 : 1 }
}

const validKinds: readonly EquipmentKind[] = ['weapon', 'shield', 'armor', 'ring', 'necklace', 'earring']
const validIcons: readonly EquipmentIcon[] = ['weapon', 'sword', 'axe', 'bow', 'spear', 'staff', 'tome', 'club', 'shield', 'armor', 'ring', 'necklace', 'earring']
const statKeys = ['health', 'mana', 'power', 'armor', 'critChance', 'critDamage']

export function validEquipment(state: EquipmentState & { level: number }, cap: number) {
  if (!Array.isArray(state.gear) || !state.loadout || !Number.isSafeInteger(state.nextGearId) || state.nextGearId < 1) return false
  const entries = new Map<string, OwnedEquipment>()
  for (const item of state.gear) {
    if (!item || typeof item.id !== 'string' || !/^g-[1-9]\d*$/.test(item.id) || Number(item.id.slice(2)) >= state.nextGearId
      || entries.has(item.id) || !validKinds.includes(item.kind) || !validIcons.includes(item.icon)
      || !Object.prototype.hasOwnProperty.call(qualities, item.quality) || !Number.isInteger(item.level) || item.level < 1 || item.level > cap
      || !Number.isInteger(item.rank) || item.rank < 0 || item.rank > qualities[item.quality].cap
      || typeof item.name !== 'string' || typeof item.description !== 'string'
      || (item.kind === 'weapon' ? !item.weapon || !weaponIds.includes(item.weapon) : item.weapon !== undefined)
      || (item.spell && (item.kind !== 'weapon' || typeof item.spell.name !== 'string'
        || !Number.isSafeInteger(item.spell.cost) || item.spell.cost < 1 || !Number.isSafeInteger(item.spell.bonus) || item.spell.bonus < 1))
      || !item.stats || Object.entries(item.stats).some(([key, value]) => !statKeys.includes(key) || !Number.isFinite(value))
      || (item.relic !== undefined && !relicTraits.includes(item.relic))
      || (item.catalog && !(item.catalog.kind === 'weapon' ? weaponIds.includes(item.catalog.id)
        : item.catalog.kind === 'find' ? validFind(item.catalog.id) : item.catalog.kind === 'armor' && Object.hasOwn(armors, item.catalog.id)))) return false
    entries.set(item.id, item)
  }
  const equipped = new Set<string>()
  return equipmentSlots.every(slot => {
    const id = state.loadout[slot]
    if (id === null) return true
    const item = entries.get(id)
    if (!item || !fitsSlot(item, slot) || item.level > state.level) return false
    if (isTwoHanded(item)) return state.loadout.left === id && state.loadout.right === id
    if (equipped.has(id)) return false
    equipped.add(id)
    return true
  })
}
