import type { EquipmentProfile } from './equipment'
import type { TownId } from './world-data'

const regions = {
  ashford: { level: 2, sword: 'Hedgerow Blade', tome: 'Wayfarer’s Primer', shield: 'Cartguard Targe', jewel: 'Green Thread Ring' },
  greyhaven: { level: 10, sword: 'Slate-Edge Sword', tome: 'Mire Almanac', shield: 'Quarry Watch Buckler', jewel: 'Fenlight Pendant' },
  rimegate: { level: 22, sword: 'Snowline Saber', tome: 'Blue-Ice Grimoire', shield: 'Whitepine Targe', jewel: 'Snowmelt Stud' },
  merewatch: { level: 33, sword: 'Oxbow Saber', tome: 'Sluice Ledger', shield: 'Hammerwright’s Buckler', jewel: 'Copperleaf Ring' },
  sunward: { level: 43, sword: 'Glasstooth Saber', tome: 'Book of the Covered Well', shield: 'Sunward Mirror Shield', jewel: 'Cistern Glass Pendant' },
  fordwatch: { level: 53, sword: 'Bargehand’s Sword', tome: 'Tide Table Grimoire', shield: 'Lockgate Targe', jewel: 'Spillway Stud' },
  borderhaven: { level: 67, sword: 'Muster Sword', tome: 'Register of the Fallen', shield: 'Heatherwood Shield', jewel: 'Cairn Signet' },
  lanternhold: { level: 81, sword: 'Lamplighter’s Saber', tome: 'The Long Watch', shield: 'Ridge Watch Buckler', jewel: 'Furnace Glass Pendant' },
  causeway: { level: 94, sword: 'Liftsman’s Blade', tome: 'Last Watch Testament', shield: 'Far Pier Shield', jewel: 'Last Span Stud' },
} as const

export type FindRegion = keyof typeof regions
export type FindRole = 'sword' | 'shield' | 'tome' | 'jewel'
export type FindId = `${FindRegion}:${FindRole}`
const jewelKinds = {
  ashford: 'ring', greyhaven: 'necklace', rimegate: 'earring', merewatch: 'ring', sunward: 'necklace',
  fordwatch: 'earring', borderhaven: 'ring', lanternhold: 'necklace', causeway: 'earring',
} as const
const regionalSpells = {
  ashford: 'Roadspark', greyhaven: 'Mirelight', rimegate: 'Blue-Ice Shard', merewatch: 'Oxbow Current', sunward: 'Wellfire',
  fordwatch: 'Flood Script', borderhaven: 'Cairn Flame', lanternhold: 'Long Watch Beacon', causeway: 'Last Watch Flare',
} as const

export function findId(region: FindRegion, role: FindRole): FindId {
  return `${region}:${role}`
}

export function findRegion(level: number): FindRegion {
  const ordered = Object.entries(regions) as [FindRegion, typeof regions[FindRegion]][]
  return ordered.reverse().find(([, region]) => level >= region.level)?.[0] ?? 'ashford'
}

export function findProfile(id: FindId): EquipmentProfile {
  const [region, role] = id.split(':') as [FindRegion, FindRole]
  const table = regions[region]
  const level = table.level
  const name = table[role]
  const quality = level < 10 ? 'uncommon' : 'rare'
  const power = 5 + Math.round((level - 1) * 1.68)
  const base = { name, level, rank: 0, quality, catalog: { kind: 'find', id } } as const
  if (role === 'sword') return { ...base, kind: 'weapon', icon: 'sword', weapon: 'shortSword',
    stats: { power, critChance: 3 + Math.floor(level / 16) }, description: 'A quick one-handed blade with improved critical chance.' }
  if (role === 'tome') return { ...base, kind: 'weapon', icon: 'tome', weapon: 'tome',
    stats: { power: power - 2, mana: 4 + Math.floor(level * .24) },
    spell: { name: regionalSpells[region], cost: 4 + Math.floor(level / 22), bonus: 6 + Math.floor(level * .46) },
    description: `A one-handed spellbook that casts ${regionalSpells[region]}.` }
  if (role === 'shield') return { ...base, kind: 'shield', icon: 'shield',
    stats: { armor: 2 + Math.floor(level * .25), health: 3 + Math.floor(level * .25) }, description: 'A one-handed shield. Enables learned shield skills.' }
  const kind = jewelKinds[region]
  if (kind === 'ring') return { ...base, kind, icon: kind, stats: { critChance: 2 + Math.floor(level / 21), critDamage: 4 }, description: 'An engraved band made to improve critical hits.' }
  if (kind === 'necklace') return { ...base, kind, icon: kind, stats: { health: 5 + Math.floor(level * .48), armor: 1 + Math.floor(level / 23) }, description: 'A travel charm with life and armor bonuses.' }
  return { ...base, kind, icon: kind, stats: { mana: 3 + Math.floor(level * .21), power: Math.floor(level / 18) }, description: 'A polished stud that expands your mana reserve.' }
}

export function validFind(id: FindId) {
  const [region, role, extra] = id.split(':')
  return extra === undefined && Object.hasOwn(regions, region) && ['sword', 'shield', 'tome', 'jewel'].includes(role)
}

export function shopFinds(town: TownId): readonly FindId[] {
  const roles: FindRole[] = ['sword', 'shield', 'tome', 'jewel']
  return roles.map(role => findId(town, role)).concat(town === 'lanternhold' ? roles.map(role => findId('causeway', role)) : [])
}
