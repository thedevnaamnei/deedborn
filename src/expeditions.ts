import type { DungeonId } from './world-data'
import { dungeonMaterials, type ForgeMaterial } from './forge-data'
import type { EquipmentProfile, RelicTrait } from './equipment'

export type DungeonBranch = 'workings' | 'guard'
export const dungeonBranches = ['workings', 'guard'] as const

interface ExpeditionRoutes {
  workings: string
  guard: string
  gem: ForgeMaterial
  relic: string
  relicKind: 'shield' | 'tome' | 'ring'
  level: number
}

export const expeditionRoutes: Record<DungeonId, ExpeditionRoutes> = {
  rootcellar: { workings: 'Smugglers’ Dig', guard: 'The Old Palisade', gem: 'riverQuartz', relic: 'Rootwatch Buckler', relicKind: 'shield', level: 3 },
  quarry: { workings: 'Ore Tram', guard: 'The Split Rampart', gem: 'garnet', relic: 'Mason’s Garnet Band', relicKind: 'ring', level: 10 },
  crypt: { workings: 'Silver Channel', guard: 'Stair of the Vigil', gem: 'moonstone', relic: 'Book of the Vigil', relicKind: 'tome', level: 15 },
  vault: { workings: 'Cooling Tunnels', guard: 'Furnace Rampart', gem: 'garnet', relic: 'Emberward Shield', relicKind: 'shield', level: 20 },
  spire: { workings: 'The Ice Conduit', guard: 'The Keep Wall', gem: 'frostOpal', relic: 'Castellan’s Winter Guard', relicKind: 'shield', level: 28 },
  brassworks: { workings: 'Casting Pits', guard: 'The Hammer Gate', gem: 'garnet', relic: 'Hammerwright’s Signet', relicKind: 'ring', level: 38 },
  archive: { workings: 'The Scribes’ Walk', guard: 'The Bronze Doors', gem: 'moonstone', relic: 'The Last Index', relicKind: 'tome', level: 48 },
  lockVault: { workings: 'Bypass Spillway', guard: 'The Floodgate Walk', gem: 'frostOpal', relic: 'Flood Mark Targe', relicKind: 'shield', level: 60 },
  relayVault: { workings: 'The Buried Conduit', guard: 'The Muster Gate', gem: 'lanternAmber', relic: 'Night Relay Signet', relicKind: 'ring', level: 76 },
  lampworks: { workings: 'Lens Cutters’ Hall', guard: 'The Furnace Watch', gem: 'lanternAmber', relic: 'Book of the Last Flame', relicKind: 'tome', level: 96 },
}

export type RelicState = Partial<Record<DungeonId, 'damaged' | 'restored'>>
const magic = (level: number, surge: boolean) => ({ name: surge ? 'Relic Surge' : 'Relic Channel',
  cost: (surge ? 6 : 3) + Math.floor(level / 28), bonus: (surge ? 10 : 4) + Math.floor(level * (surge ? .66 : .29)),
})

export const restorationForms: Record<RelicTrait, { name: string; description: (level: number) => string }> = {
  warden: { name: 'Ward', description: () => 'A successful Brace restores 3 mana.' },
  reprisal: { name: 'Reprisal', description: level => `Shield Bash deals ${4 + Math.floor(level / 5)} extra damage immediately after a successful block.` },
  channel: { name: 'Channel', description: level => `Relic Channel adds ${magic(level, false).bonus} damage for ${magic(level, false).cost} mana.` },
  surge: { name: 'Surge', description: level => `Relic Surge adds ${magic(level, true).bonus} damage for ${magic(level, true).cost} mana.` },
  focus: { name: 'Focus', description: () => 'A critical weapon hit restores 1 mana.' },
  vigor: { name: 'Vigor', description: () => 'A critical weapon hit restores 2 health.' },
}

export function relicForms(id: DungeonId): readonly RelicTrait[] {
  const kind = expeditionRoutes[id].relicKind
  return kind === 'shield' ? ['warden', 'reprisal'] : kind === 'tome' ? ['channel', 'surge'] : ['focus', 'vigor']
}

export function restorationCost(id: DungeonId, trait: RelicTrait): readonly [ForgeMaterial, number][] {
  const { gem, level } = expeditionRoutes[id]
  return [[gem, 1 + Math.floor(level / 35)], [relicForms(id)[0] === trait ? 'silverWire' : dungeonMaterials[id][0], 1]]
}

export function restoredRelic(id: DungeonId, trait: RelicTrait): EquipmentProfile {
  const { relic, relicKind, level } = expeditionRoutes[id]
  const base = {
    name: `${relic} of ${restorationForms[trait].name}`, rank: 0, quality: 'unique', level, relic: trait,
    description: restorationForms[trait].description(level),
  } as const
  if (relicKind === 'tome') return { ...base, kind: 'weapon', icon: 'tome', weapon: 'tome', spell: magic(level, trait === 'surge'),
    stats: { power: 4 + Math.round(level * 1.72), mana: 5 + Math.floor(level * .24) } }
  if (relicKind === 'ring') return { ...base, kind: 'ring', icon: 'ring',
    stats: { critChance: 3 + Math.floor(level / 19), critDamage: 4 + Math.floor(level / 12) } }
  return { ...base, kind: 'shield', icon: 'shield', stats: { armor: 2 + Math.floor(level * .23), health: 3 + Math.floor(level * .29),
    mana: trait === 'warden' ? 2 + Math.floor(level / 15) : 0 } }
}
