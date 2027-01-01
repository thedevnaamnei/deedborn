import type { Character, GearItem, Material } from './game'
import { dungeonMaterials, type ForgeMaterial, type ForgeTier } from './forge-data'
import { originalXpForLevel } from './progression'
import { dungeonBranches, expeditionRoutes, type DungeonBranch } from './expeditions'
import { townDevelopment } from './town-developments'

export type EnemyId = 'goblin' | 'troll' | 'wolf' | 'stone' | 'wisp' | 'knight' | 'rimewolf' | 'warden' | 'revenant' | 'stalker' | 'sentinel' | 'sunRevenant' | 'lockSentry' | 'moorRevenant' | 'beaconGuard' | 'vale'
export type TownId = 'ashford' | 'greyhaven' | 'rimegate' | 'merewatch' | 'sunward' | 'fordwatch' | 'borderhaven' | 'lanternhold'
export type DungeonId = 'rootcellar' | 'quarry' | 'crypt' | 'vault' | 'spire' | 'brassworks' | 'archive' | 'lockVault' | 'relayVault' | 'lampworks'
export type FieldId = 'north-road' | 'briarwood' | 'stonecut' | 'blackfen' | 'cinder' | 'whitepine' | 'glacier' | 'crown' | 'redwater' | 'copperwood' | 'glasswaste' | 'citadel' | 'salt-road' | 'reed-basin' | 'old-border' | 'high-moor' | 'beacon-road' | 'beacon-ridge' | 'last-causeway' | DungeonId
export type MapId = TownId | FieldId
export type Stage = 'clearing' | 'forest' | 'dungeon' | 'snow' | 'dust' | 'causeway'
export type EnemyMove = { name: string; damage: number; heavy?: boolean; guard?: boolean }

export interface Enemy {
  id: EnemyId
  name: string
  level: number
  health: number
  opening: string
  victory: string
  moves: readonly EnemyMove[]
}

export const enemies: Record<EnemyId, Enemy> = {
  goblin: { id: 'goblin', name: 'Roadside Goblin', level: 1, health: 14, opening: 'A goblin rushes into your path.', victory: 'The goblin falls.', moves: [{ name: 'Spear jab', damage: 5 }, { name: 'Hasty feint', damage: 0 }] },
  troll: { id: 'troll', name: 'Moss Troll', level: 5, health: 48, opening: 'The moss troll lumbers into the clearing.', victory: 'The moss troll falls.', moves: [{ name: 'Heavy swing', damage: 11, heavy: true }, { name: 'Club swipe', damage: 8 }, { name: 'Recover', damage: 0 }] },
  wolf: { id: 'wolf', name: 'Briar Wolf', level: 4, health: 31, opening: 'A wolf slips from the brush.', victory: 'The wolf falls.', moves: [{ name: 'Pounce', damage: 13, heavy: true }, { name: 'Snap', damage: 8 }, { name: 'Circle', damage: 0 }] },
  stone: { id: 'stone', name: 'Slate Guardian', level: 7, health: 49, opening: 'The slabs of a guardian grind together.', victory: 'The guardian breaks into loose stone.', moves: [{ name: 'Stone fist', damage: 17, heavy: true }, { name: 'Rubble strike', damage: 12 }, { name: 'Gather stone', damage: 0 }] },
  wisp: { id: 'wisp', name: 'Fen Wisp', level: 10, health: 62, opening: 'A cold light floats into your path.', victory: 'The wisp’s light goes out.', moves: [{ name: 'Cold flare', damage: 21, heavy: true }, { name: 'Mist lash', damage: 15 }, { name: 'Fade', damage: 0 }] },
  knight: { id: 'knight', name: 'Ashbound Knight', level: 14, health: 85, opening: 'A hollow suit of armor raises its hammer.', victory: 'The hammer hits the ground with a dull ring.', moves: [{ name: 'Hammerfall', damage: 26, heavy: true }, { name: 'Backswing', damage: 20 }, { name: 'Gather embers', damage: 0 }] },
  rimewolf: { id: 'rimewolf', name: 'Rime Wolf', level: 21, health: 112, opening: 'A rime wolf breaks cover in the snow.', victory: 'The wolf slumps beside its tracks.', moves: [{ name: 'Raking leap', damage: 34, heavy: true }, { name: 'Icefang bite', damage: 24 }, { name: 'Circle', damage: 0 }] },
  warden: { id: 'warden', name: 'Ice Warden', level: 25, health: 145, opening: 'The glacier cracks as the warden pulls itself free.', victory: 'The warden collapses into splinters of blue ice.', moves: [{ name: 'Glacier fist', damage: 40, heavy: true }, { name: 'Shard sweep', damage: 29 }, { name: 'Gather shards', damage: 0 }] },
  revenant: { id: 'revenant', name: 'Storm Revenant', level: 28, health: 156, opening: 'A weathered glaive lowers out of the snowfall.', victory: 'The glaive slips from its owner’s grasp.', moves: [{ name: 'Storm cleave', damage: 43, heavy: true }, { name: 'Glaive thrust', damage: 32 }, { name: 'Gather wind', damage: 0 }] },
  stalker: { id: 'stalker', name: 'Reed Stalker', level: 31, health: 186, opening: 'A russet beast springs from the reeds.', victory: 'The stalker falls into the reeds.', moves: [{ name: 'Reed rush', damage: 48, heavy: true }, { name: 'Raking claws', damage: 36 }, { name: 'Stalk', damage: 0 }] },
  sentinel: { id: 'sentinel', name: 'Brass Sentinel', level: 36, health: 221, opening: 'The brass plates begin to turn on their hinges.', victory: 'The sentinel seizes and goes still.', moves: [{ name: 'Iron press', damage: 55, heavy: true }, { name: 'Hammer strike', damage: 41 }, { name: 'Wind the spring', damage: 0 }] },
  sunRevenant: { id: 'sunRevenant', name: 'Sun Revenant', level: 42, health: 252, opening: 'A dust-worn spear catches the sun.', victory: 'The spear drops to the stone.', moves: [{ name: 'Searing sweep', damage: 62, heavy: true }, { name: 'Sunsteel thrust', damage: 45 }, { name: 'Gather heat', damage: 0 }] },
  lockSentry: { id: 'lockSentry', name: 'Lock Sentry', level: 55, health: 400, opening: 'The lock sentry heaves itself up from the water.', victory: 'The sentry settles into the silt.', moves: [{ name: 'Winch jam', damage: 83, heavy: true }, { name: 'Quick wrench', damage: 53 }, { name: 'Reset the gears', damage: 0 }] },
  moorRevenant: { id: 'moorRevenant', name: 'Moor Revenant', level: 69, health: 635, opening: 'A spear cuts through the heather.', victory: 'The revenant slips back into the moor.', moves: [{ name: 'False retreat', damage: 0 }, { name: 'Hook and pull', damage: 99, heavy: true }, { name: 'Thrust', damage: 70 }] },
  beaconGuard: { id: 'beaconGuard', name: 'Beacon Guard', level: 82, health: 920, opening: 'Light gathers behind the guard’s stone chest.', victory: 'The light in the guard goes out.', moves: [{ name: 'Beacon hammer', damage: 122, heavy: true }, { name: 'Backhand', damage: 81 }, { name: 'Cool the brazier', damage: 0 }] },
  vale: { id: 'vale', name: 'Marshal Vale', level: 99, health: 2000, opening: 'Vale plants the poleaxe across the bridge gate. The watch falls silent.', victory: 'Vale lowers the poleaxe and orders the watch to stand down.', moves: [{ name: 'Gatebreaker', damage: 154, heavy: true }, { name: 'Reset stance', damage: 0 }, { name: 'Guard the gate', damage: 0, guard: true }, { name: 'Poleaxe counter', damage: 109 }, { name: 'Watch falls back', damage: 0 }, { name: 'Overhand strike', damage: 132, heavy: true }] },
}

export interface MaterialDrop { id: Material; count: number }
interface GearChance { chance: number; item: GearItem }
interface BossReward { coins: number; guaranteed: GearItem; bonus?: readonly GearChance[]; specialPool?: readonly ForgeMaterial[] }
export interface Encounter {
  id: string
  enemy: EnemyId
  name?: string
  place: string
  x: number
  y: number
  level: number
  stage?: Stage
  materials?: readonly MaterialDrop[]
  gear?: readonly GearChance[]
  coins?: number
  wanderer?: boolean
  inDungeon?: boolean
  forgeDrop?: { tier: ForgeTier; slot: number; pool: readonly [ForgeMaterial, ForgeMaterial, ForgeMaterial] }
  bossReward?: BossReward
  moves?: readonly EnemyMove[]
  story?: true
  branch?: DungeonBranch
  dungeon?: DungeonId
}
export type EncounterId = Encounter['id']
export interface DungeonVisit { cleared: EncounterId[]; departedAt: number; branch?: DungeonBranch | null }
export const DUNGEON_RESET_MS = 18 * 60 * 1000

interface Town { kind: 'town'; name: string; links: readonly FieldId[] }
export interface Expedition { kind: 'field' | 'dungeon'; name: string; links: readonly MapId[]; encounters: readonly Encounter[] }
export type WorldMap = Town | Expedition

const northEncounters: Encounter[] = [
  { id: 'gate-ditch', enemy: 'goblin', place: 'Gate Ditch', x: 23, y: 72, level: 1 },
  { id: 'willow-bank', enemy: 'goblin', place: 'Willow Bank', x: 31, y: 62, level: 1 },
  { id: 'split-stump', enemy: 'goblin', place: 'Split Stump', x: 29, y: 44, level: 1 },
  { id: 'hedgerow', enemy: 'goblin', place: 'Hedgerow', x: 42, y: 48, level: 1 },
  { id: 'milestone', enemy: 'goblin', place: 'Old Milestone', x: 42, y: 70, level: 1 },
  { id: 'low-stones', enemy: 'goblin', place: 'Low Stones', x: 51, y: 59, level: 1 },
  { id: 'west-thicket', enemy: 'goblin', place: 'West Thicket', x: 54, y: 42, level: 1 },
  { id: 'cart-ruts', enemy: 'goblin', place: 'Cart Ruts', x: 59, y: 71, level: 1 },
  { id: 'reed-verge', enemy: 'goblin', place: 'Reed Verge', x: 18, y: 57, level: 1 },
  { id: 'fallen-log', enemy: 'goblin', place: 'Fallen Log', x: 33, y: 80, level: 1 },
  { id: 'ash-grove', enemy: 'goblin', place: 'Ash Grove', x: 64, y: 52, level: 2 },
  { id: 'stone-wall', enemy: 'goblin', place: 'Broken Wall', x: 70, y: 66, level: 2 },
  { id: 'bramble-rise', enemy: 'goblin', place: 'Bramble Rise', x: 75, y: 55, level: 3 },
  { id: 'arch-scout', enemy: 'goblin', place: 'Arch Lookout', x: 68, y: 35, level: 3 },
  { id: 'ruined-arch', enemy: 'troll', place: 'The Ruined Arch', x: 81, y: 39, level: 5, wanderer: true },
]

const positions = [[18, 57], [22, 73], [29, 45], [35, 63], [40, 78], [45, 50], [52, 65], [58, 40], [63, 73], [68, 53], [73, 66], [76, 31]] as const

const routeSupplies: Partial<Record<FieldId, readonly Material[]>> = {
  crypt: ['slate'],
  vault: ['resin', 'slate', 'silver', 'glass'],
  whitepine: ['resin', 'slate', 'silver', 'core'],
  glacier: ['core', 'resin', 'slate', 'silver'],
  crown: ['slate', 'core', 'resin', 'silver'],
  spire: ['glass', 'silver', 'slate', 'resin'],
  redwater: ['resin', 'slate', 'silver', 'core'],
  copperwood: ['silver', 'core', 'resin', 'slate'],
  brassworks: ['glass', 'silver', 'slate', 'resin'],
  glasswaste: ['core', 'silver', 'resin', 'slate'],
  citadel: ['core', 'silver', 'resin', 'slate'],
  archive: ['glass', 'silver', 'slate', 'resin'],
  'salt-road': ['resin', 'slate', 'silver'], 'reed-basin': ['resin', 'slate'], lockVault: ['silver', 'glass', 'resin'],
  'old-border': ['slate', 'silver', 'resin'], 'high-moor': ['silver', 'core'], relayVault: ['glass', 'silver', 'resin'],
  'beacon-road': ['resin', 'slate', 'silver'], 'beacon-ridge': ['slate', 'glass', 'core'], lampworks: ['glass', 'silver', 'resin'], 'last-causeway': ['resin', 'slate', 'silver', 'glass'],
}

interface RouteDefinition {
  id: FieldId
  name: string
  kind: Expedition['kind']
  links: readonly MapId[]
  range: readonly [number, number]
  stage: Stage
  types: readonly EnemyId[]
  sites: readonly string[]
  material: Material
  forgeTier?: ForgeTier
  find?: readonly GearChance[]
  wanderer?: { enemy: EnemyId; place: string; level: number }
  boss?: { name: string; enemy: EnemyId; place: string; level: number; item: GearItem; bonus?: GearChance; specialPool?: readonly ForgeMaterial[]; moves?: readonly EnemyMove[] }
}

function makeRoute({ id, name, kind, links, range: [low, high], stage, types, sites, material, forgeTier, find, boss, wanderer }: RouteDefinition): Expedition {
  const pool = kind === 'dungeon' ? dungeonMaterials[id as DungeonId] : undefined
  const encounters: Encounter[] = sites.map((place, index) => {
    const [x, y] = positions[index]
    const supplies = routeSupplies[id]
    const salvage = supplies?.[index % supplies.length]
    const materials: MaterialDrop[] = [{ id: 'scrap', count: 1 }, { id: material, count: kind === 'dungeon' && index % 3 === 2 ? 2 : 1 }]
    if (salvage) materials.push({ id: salvage, count: 1 })
    return { id: `${id}-${index + 1}`, enemy: types[index % types.length], place, x, y, level: low + Math.round((high - low) * index / (sites.length - 1)),
      stage, inDungeon: kind === 'dungeon', coins: Math.min(12, 2 + Math.floor((low + index) / 4)),
      materials, gear: find, forgeDrop: forgeTier && pool ? { tier: forgeTier, slot: index % 3, pool } : undefined }
  })
  if (wanderer) encounters.push({ id: `${id}-wanderer`, ...wanderer, x: 83, y: 43, stage, wanderer: true })
  if (boss) encounters.push({ id: `${id}-boss`, enemy: boss.enemy, name: boss.name, place: boss.place, x: 83, y: 43, stage, level: boss.level, inDungeon: true, moves: boss.moves, dungeon: id as DungeonId,
    materials: [{ id: 'scrap', count: 3 }, { id: material, count: 4 }],
    forgeDrop: forgeTier && pool ? { tier: forgeTier, slot: 0, pool } : undefined,
    bossReward: { coins: 4 + boss.level, guaranteed: boss.item, bonus: boss.bonus ? [boss.bonus] : [], specialPool: boss.specialPool } })
  if (kind === 'dungeon' && pool) {
    const dungeon = id as DungeonId
    const routes = expeditionRoutes[dungeon]
    for (const branch of dungeonBranches) {
      const workings = branch === 'workings'
      const enemy = workings ? types[0] : types.at(-1)!
      const level = high
      const strike = Math.max(5, enemies[enemy].moves.find(move => move.damage)?.damage ?? 5) + level - enemies[enemy].level
      encounters.push({ id: `${id}-${branch}`, name: `${routes[branch]} ${workings ? 'Raider' : 'Warden'}`, enemy, place: routes[branch], level, branch, dungeon,
        x: 78, y: 59, stage, inDungeon: true, materials: [{ id: material, count: 2 }, { id: 'scrap', count: 2 }],
        forgeDrop: { tier: forgeTier ?? 1, slot: workings ? 1 : 0, pool },
        moves: workings ? [{ name: 'Rush the passage', damage: Math.round(strike * 1.2), heavy: true }, { name: 'Catch breath', damage: 0 }, { name: 'Quick cut', damage: Math.round(strike * .7) }]
          : [{ name: 'Bar the passage', damage: 0, guard: true }, { name: 'Counterstroke', damage: Math.round(strike * 1.1), heavy: true }, { name: 'Reset stance', damage: 0 }] })
    }
  }
  return { kind, name, links, encounters: encounters.map(encounter => kind === 'dungeon' ? { ...encounter, dungeon: id as DungeonId } : encounter) }
}

export const maps: Record<MapId, WorldMap> = {
  ashford: { kind: 'town', name: 'Ashford', links: ['north-road'] },
  'north-road': { kind: 'field', name: 'North Road', links: ['ashford', 'rootcellar', 'briarwood'], encounters: northEncounters },
  rootcellar: makeRoute({ id: 'rootcellar', name: 'Old Rootcellar', kind: 'dungeon', links: ['north-road'], range: [1, 4], stage: 'dungeon', types: ['goblin'], material: 'resin', forgeTier: 1,
    sites: ['Root Steps', 'Fallen Lintel', 'Old Racks', 'Earth Gallery', 'Iron Niche', 'Candle Turn', 'Leaking Vault', 'Back Passage', 'Broken Stairs'],
    boss: { name: 'Cellar Knave', enemy: 'goblin', place: 'The Root Hall', level: 5, item: { kind: 'armor', id: 'ironbark' } } }),
  briarwood: makeRoute({ id: 'briarwood', name: 'Briarwood', kind: 'field', links: ['north-road', 'stonecut'], range: [4, 6], stage: 'forest', types: ['wolf', 'goblin', 'troll'], material: 'resin',
    sites: ['Brook Verge', 'Briar Crossing', 'Fox Hollow', 'Split Oak', 'Amber Glade', 'Old Snare', 'Hare Run', 'Fern Bridge', 'Rootbank', 'Deep Brake'],
    find: [{ chance: .16, item: { kind: 'weapon', id: 'briarBow' } }], wanderer: { enemy: 'stone', place: 'Hollow Oak', level: 8 } }),
  stonecut: makeRoute({ id: 'stonecut', name: 'Stonecut Pass', kind: 'field', links: ['briarwood', 'quarry', 'greyhaven'], range: [7, 9], stage: 'clearing', types: ['wolf', 'stone'], material: 'resin',
    sites: ['Pine Turn', 'Shale Bank', 'Scree Trail', 'Old Bridge', 'Cracked Marker', 'Ledge Gate', 'Broken Winch', 'Windward Shelf', 'Slate Road', 'Pass Approach'],
    wanderer: { enemy: 'wisp', place: 'Pass Gate', level: 11 } }),
  quarry: makeRoute({ id: 'quarry', name: 'Old Quarry', kind: 'dungeon', links: ['stonecut'], range: [8, 11], stage: 'dungeon', types: ['stone', 'goblin'], material: 'slate', forgeTier: 2,
    sites: ['Entry Gallery', 'Cut Steps', 'Haul Track', 'Tool Alcove', 'Slab Floor', 'Echo Gallery', 'Ore Shelf', 'Old Crane', 'Deep Face', 'Lower Ramp', 'Water Cut', 'Pillar Walk'],
    find: [{ chance: .12, item: { kind: 'armor', id: 'quarryMail' } }], boss: { name: 'Quarry Colossus', enemy: 'stone', place: 'Deep Excavation', level: 13, item: { kind: 'weapon', id: 'slateAxe' } } }),
  greyhaven: { kind: 'town', name: 'Greyhaven', links: ['stonecut', 'blackfen'] },
  blackfen: makeRoute({ id: 'blackfen', name: 'Blackfen', kind: 'field', links: ['greyhaven', 'crypt', 'cinder'], range: [10, 13], stage: 'forest', types: ['wisp', 'wolf'], material: 'resin',
    sites: ['Reed Bank', 'Silt Gate', 'Broken Causeway', 'Pool Walk', 'Sunken Post', 'Fever Hollow', 'Bent Willow', 'Mire Steps', 'Drowned Camp', 'Lantern Reach'],
    find: [{ chance: .14, item: { kind: 'armor', id: 'fenMantle' } }, { chance: .10, item: { kind: 'weapon', id: 'fenStaff' } }], wanderer: { enemy: 'knight', place: 'Drowned Shrine', level: 16 } }),
  crypt: makeRoute({ id: 'crypt', name: 'Sunken Crypt', kind: 'dungeon', links: ['blackfen'], range: [12, 16], stage: 'dungeon', types: ['wisp', 'knight', 'stone'], material: 'silver', forgeTier: 2,
    sites: ['Stone Descent', 'Hall of Niches', 'Sunken Vestry', 'Hollow Aisle', 'Flood Gate', 'Candle Stair', 'Silver Annex', 'Quiet Gallery', 'Old Reliquary', 'Vault Steps', 'Inner Hall', 'Keeper’s Walk'],
    find: [{ chance: .12, item: { kind: 'armor', id: 'silverMail' } }], boss: { name: 'Crypt Keeper', enemy: 'knight', place: 'Silver Reliquary', level: 18, item: { kind: 'weapon', id: 'cryptTome' }, bonus: { chance: .36, item: { kind: 'armor', id: 'silverMail' } } } }),
  cinder: makeRoute({ id: 'cinder', name: 'Cinder Heights', kind: 'field', links: ['blackfen', 'vault', 'whitepine'], range: [14, 20], stage: 'clearing', types: ['knight', 'stone', 'wisp'], material: 'glass',
    sites: ['Ash Verge', 'Ridge Walk', 'Red Cairn', 'Soot Shelf', 'Wind Gap', 'Cinder Spur', 'Sentry Stones', 'Fissure Edge', 'Old Redoubt', 'Basalt Saddle', 'High Road', 'Smoke Watch'],
    wanderer: { enemy: 'rimewolf', place: 'Snowline', level: 22 } }),
  vault: makeRoute({ id: 'vault', name: 'Ember Vault', kind: 'dungeon', links: ['cinder'], range: [17, 20], stage: 'dungeon', types: ['knight', 'stone'], material: 'core', forgeTier: 3,
    sites: ['Iron Threshold', 'Coal Bridge', 'Cinder Hall', 'Bellows Room', 'Dross Ramp', 'Cooling Gallery', 'Furnace Steps', 'Gate Chain', 'Black Grate', 'Inner Works', 'Fire Shelf', 'Vault Antechamber'],
    find: [{ chance: .13, item: { kind: 'armor', id: 'cinderPlate' } }, { chance: .10, item: { kind: 'weapon', id: 'cinderPike' } }], boss: { name: 'Furnace Guardian', enemy: 'knight', place: 'Heart Chamber', level: 22, item: { kind: 'weapon', id: 'furnaceShield' }, bonus: { chance: .30, item: { kind: 'armor', id: 'vaultMantle' } } } }),
  whitepine: makeRoute({ id: 'whitepine', name: 'Whitepine Reach', kind: 'field', links: ['cinder', 'rimegate'], range: [21, 24], stage: 'snow', types: ['rimewolf', 'knight', 'rimewolf'], material: 'glass',
    sites: ['Snowmelt Bridge', 'Fir Bend', 'White Hollow', 'Timber Track', 'Fallen Pine', 'Cold Brook', 'Hunter’s Switchback', 'Firbank', 'Hush Clearing', 'Lantern Post', 'Drift Edge', 'Gate Slope'],
    find: [{ chance: .16, item: { kind: 'weapon', id: 'rimeAxe' } }, { chance: .14, item: { kind: 'armor', id: 'winterMail' } }],
    wanderer: { enemy: 'warden', place: 'Old Ice Cairn', level: 26 } }),
  rimegate: { kind: 'town', name: 'Rimegate', links: ['whitepine', 'glacier'] },
  glacier: makeRoute({ id: 'glacier', name: 'Glacier Step', kind: 'field', links: ['rimegate', 'crown', 'spire'], range: [25, 27], stage: 'snow', types: ['warden', 'rimewolf'], material: 'glass',
    sites: ['Blue Bridge', 'Snowglass Bank', 'Ice Lantern', 'Upper Fork', 'Quiet Crevasse', 'Rope Crossing', 'Gleam Shelf', 'Frostwind Bend', 'Wayfarer’s Rest', 'Sky Stair', 'North Face', 'Ice Gate'],
    find: [{ chance: .16, item: { kind: 'weapon', id: 'glacierStaff' } }, { chance: .14, item: { kind: 'armor', id: 'glacierPlate' } }],
    wanderer: { enemy: 'revenant', place: 'Veiled Gate', level: 29 } }),
  crown: makeRoute({ id: 'crown', name: 'Storm Crown', kind: 'field', links: ['glacier', 'redwater'], range: [28, 30], stage: 'snow', types: ['revenant', 'warden', 'rimewolf'], material: 'glass',
    sites: ['Watch Ridge', 'Windbreak', 'The Narrow', 'Broken Beacon', 'Shiver Stones', 'North Stair', 'Cairn Shelf', 'Snow Arch', 'Old Standard', 'Thunder Ledge', 'Summit Walk', 'High Watch'],
    find: [{ chance: .16, item: { kind: 'weapon', id: 'galeBow' } }, { chance: .14, item: { kind: 'armor', id: 'glacierPlate' } }] }),
  spire: makeRoute({ id: 'spire', name: 'Hollow Spire', kind: 'dungeon', links: ['glacier'], range: [25, 30], stage: 'dungeon', types: ['warden', 'revenant'], material: 'core', forgeTier: 3,
    sites: ['Ice Threshold', 'Broken Lift', 'Blue Gallery', 'Lantern Shaft', 'North Vault', 'Glass Steps', 'Cold Chapel', 'Frozen Aqueduct', 'Lower Landing', 'Glaive Hall', 'Keep Stair', 'Throne Passage'],
    find: [{ chance: .16, item: { kind: 'weapon', id: 'galeBow' } }, { chance: .18, item: { kind: 'armor', id: 'glacierPlate' } }],
    boss: { name: 'Hollow Castellan', enemy: 'revenant', place: 'The Hollow Throne', level: 32, item: { kind: 'weapon', id: 'spireSword' }, bonus: { chance: .30, item: { kind: 'armor', id: 'spireMantle' } } } }),
  redwater: makeRoute({ id: 'redwater', name: 'Redwater March', kind: 'field', links: ['crown', 'merewatch'], range: [31, 35], stage: 'forest', types: ['stalker', 'revenant'], material: 'glass',
    sites: ['Rust Banks', 'Oxbow Ford', 'Sedge Hollow', 'Red Reeds', 'Stone Footpath', 'Reed Bridge', 'Willow Drift', 'Far Sandbar', 'Lost Ferry', 'Silt Island', 'Water Stairs', 'Palisade Approach'],
    find: [{ chance: .16, item: { kind: 'weapon', id: 'marchSpear' } }, { chance: .15, item: { kind: 'armor', id: 'marchMail' } }],
    wanderer: { enemy: 'sentinel', place: 'Abandoned Sluice', level: 37 } }),
  merewatch: { kind: 'town', name: 'Merewatch', links: ['redwater', 'copperwood'] },
  copperwood: makeRoute({ id: 'copperwood', name: 'Copperwood', kind: 'field', links: ['merewatch', 'brassworks', 'glasswaste'], range: [36, 40], stage: 'forest', types: ['sentinel', 'stalker'], material: 'glass',
    sites: ['Copper Treeline', 'Leaf Bridge', 'Old Mill Race', 'Fallen Bell', 'Woodcutters’ Bend', 'Coppice', 'Sluice Path', 'Amber Clearing', 'Brass Cairn', 'Foundry Gate', 'Dry Run', 'Southern Glade'],
    find: [{ chance: .16, item: { kind: 'weapon', id: 'copperAxe' } }, { chance: .15, item: { kind: 'armor', id: 'brassPlate' } }],
    wanderer: { enemy: 'sunRevenant', place: 'Buried Watchpost', level: 42 } }),
  brassworks: makeRoute({ id: 'brassworks', name: 'Old Brassworks', kind: 'dungeon', links: ['copperwood'], range: [35, 40], stage: 'dungeon', types: ['sentinel', 'stalker'], material: 'core', forgeTier: 3,
    sites: ['Coal Ramp', 'Gear Hall', 'Broken Hoist', 'Water Gate', 'Crucible Steps', 'Copper Walk', 'Tuyere Room', 'Hammer Floor', 'Mold Gallery', 'Dross Chamber', 'Shutter Bridge', 'Furnace Door'],
    find: [{ chance: .18, item: { kind: 'armor', id: 'brassPlate' } }],
    boss: { name: 'Brass Foreman', enemy: 'sentinel', place: 'Central Hearth', level: 43, item: { kind: 'weapon', id: 'brassStaff' } } }),
  glasswaste: makeRoute({ id: 'glasswaste', name: 'Glasswaste', kind: 'field', links: ['copperwood', 'sunward'], range: [41, 45], stage: 'dust', types: ['sunRevenant', 'sentinel'], material: 'glass',
    sites: ['Dusty Ford', 'Shard Verge', 'Covered Well', 'Glass Teeth', 'Salt Flat', 'Shade Rock', 'Wind Road', 'Long Dune', 'Lost Outpost', 'Dried Channel', 'Last Marker', 'Oasis Trail'],
    find: [{ chance: .16, item: { kind: 'weapon', id: 'sunwardTome' } }, { chance: .15, item: { kind: 'armor', id: 'sunCoat' } }],
    wanderer: { enemy: 'sunRevenant', place: 'Oasis Watch', level: 47 } }),
  sunward: { kind: 'town', name: 'Sunward', links: ['glasswaste', 'citadel'] },
  citadel: makeRoute({ id: 'citadel', name: 'High Citadel', kind: 'field', links: ['sunward', 'archive', 'salt-road'], range: [46, 50], stage: 'dust', types: ['sunRevenant', 'sentinel'], material: 'glass',
    sites: ['Outer Steps', 'South Bastion', 'Glaive Terrace', 'Dune Gate', 'Broken Parapet', 'Flag Court', 'Old Cistern', 'Lookout Wall', 'Red Stair', 'Top Walk', 'Sun Gate', 'Watch Tower'],
    find: [{ chance: .14, item: { kind: 'weapon', id: 'citadelBow' } }, { chance: .16, item: { kind: 'armor', id: 'sunCoat' } }] }),
  archive: makeRoute({ id: 'archive', name: 'Buried Archive', kind: 'dungeon', links: ['citadel'], range: [45, 50], stage: 'dungeon', types: ['sunRevenant', 'sentinel'], material: 'core', forgeTier: 3,
    sites: ['Scroll Steps', 'Seal Gallery', 'Scribe Court', 'Dry Well', 'Index Hall', 'Storage Vault', 'Upper Stack', 'Bronze Screen', 'Lower Stack', 'Reading Hall', 'Seal Stair', 'Warden’s Door'],
    find: [{ chance: .17, item: { kind: 'weapon', id: 'citadelBow' } }, { chance: .14, item: { kind: 'armor', id: 'sunCoat' } }],
    boss: { name: 'Archive Warden', enemy: 'sunRevenant', place: 'The Inner Archive', level: 52, item: { kind: 'weapon', id: 'archiveSword' }, bonus: { chance: .30, item: { kind: 'armor', id: 'archivePlate' } } } }),
  'salt-road': makeRoute({ id: 'salt-road', name: 'Salt Road', kind: 'field', links: ['citadel', 'fordwatch', 'reed-basin'], range: [51, 57], stage: 'dust', types: ['stalker', 'lockSentry'], material: 'glass',
    sites: ['Salt Marker', 'Spillway', 'Reed Bank', 'Mooring Post', 'White Rocks', 'North Sluice', 'Wagon Wharf', 'Drainage Cut', 'Gravel Shelf', 'Signpost', 'Old Toll', 'Ford Approach'],
    find: [{ chance: .2, item: { kind: 'weapon', id: 'fordSpear' } }, { chance: .16, item: { kind: 'armor', id: 'fordMail' } }], wanderer: { enemy: 'lockSentry', place: 'Flooded Ramp', level: 61 } }),
  fordwatch: { kind: 'town', name: 'Fordwatch', links: ['salt-road', 'reed-basin'] },
  'reed-basin': makeRoute({ id: 'reed-basin', name: 'Reed Basin', kind: 'field', links: ['salt-road', 'fordwatch', 'lockVault', 'old-border'], range: [58, 64], stage: 'forest', types: ['lockSentry', 'stalker'], material: 'glass',
    sites: ['Rush Bank', 'Float Bridge', 'White Pier', 'Shallow Lock', 'Flooded Meadow', 'Barge Reach', 'Spare Gate', 'Boathouse', 'Braided Channel', 'Cattail Bend', 'Broken Weir', 'Water Road'],
    find: [{ chance: .2, item: { kind: 'weapon', id: 'fordBow' } }, { chance: .15, item: { kind: 'armor', id: 'fordMail' } }] }),
  lockVault: makeRoute({ id: 'lockVault', name: 'Lock Vault', kind: 'dungeon', links: ['reed-basin'], range: [56, 62], stage: 'dungeon', types: ['lockSentry', 'sentinel'], material: 'core', forgeTier: 3,
    sites: ['Intake Grate', 'Lower Stairs', 'Screen Pit', 'Sluice Gallery', 'Overflow Pipe', 'Counterweight', 'Wet Steps', 'Pulley Walk', 'Silt Room', 'Spare Shaft', 'Flood Gate', 'Lock Deck'],
    find: [{ chance: .22, item: { kind: 'weapon', id: 'fordStaff' } }], boss: { name: 'The Deep Lockkeeper', enemy: 'lockSentry', place: 'Counterweight Hall', level: 65, item: { kind: 'weapon', id: 'lockOath' } } }),
  'old-border': makeRoute({ id: 'old-border', name: 'Old Border Road', kind: 'field', links: ['reed-basin', 'borderhaven', 'high-moor'], range: [65, 71], stage: 'forest', types: ['moorRevenant', 'knight'], material: 'glass',
    sites: ['Boundary Cairn', 'Old Stile', 'Birch Rise', 'Half Gate', 'Whetstone', 'South Bell', 'Lookout', 'Brush Path', 'Long Wall', 'Broken Camp', 'Mill Road', 'Heather Step'],
    find: [{ chance: .18, item: { kind: 'weapon', id: 'borderAxe' } }, { chance: .14, item: { kind: 'armor', id: 'borderMail' } }], wanderer: { enemy: 'moorRevenant', place: 'The Boundary Stone', level: 75 } }),
  borderhaven: { kind: 'town', name: 'Borderhaven', links: ['old-border', 'high-moor'] },
  'high-moor': makeRoute({ id: 'high-moor', name: 'High Moor', kind: 'field', links: ['old-border', 'borderhaven', 'relayVault', 'beacon-road'], range: [72, 78], stage: 'snow', types: ['moorRevenant', 'rimewolf'], material: 'glass',
    sites: ['Covered Post', 'Heather Bank', 'Mud Shelf', 'High Stones', 'Fog Gate', 'Sheep Fold', 'Ridge Sign', 'Broken Relay', 'Boulder Trail', 'Scrub Oak', 'Cloud Fork', 'Moor Crest'],
    find: [{ chance: .18, item: { kind: 'weapon', id: 'moorTome' } }, { chance: .15, item: { kind: 'armor', id: 'borderMail' } }] }),
  relayVault: makeRoute({ id: 'relayVault', name: 'Relay Vault', kind: 'dungeon', links: ['high-moor'], range: [72, 78], stage: 'dungeon', types: ['moorRevenant', 'sentinel'], material: 'core', forgeTier: 3,
    sites: ['Round Arch', 'Lantern Rack', 'Cold Store', 'Cable Shaft', 'Long Cellar', 'Rock Cut', 'Relay Well', 'Black Step', 'Cog Room', 'Anchor Post', 'Stair Hall', 'Signal Lift'],
    find: [{ chance: .18, item: { kind: 'weapon', id: 'moorTome' } }], boss: { name: 'Relay Revenant', enemy: 'moorRevenant', place: 'Signal Engine', level: 81, item: { kind: 'armor', id: 'relayMantle' } } }),
  'beacon-road': makeRoute({ id: 'beacon-road', name: 'Beacon Road', kind: 'field', links: ['high-moor', 'lanternhold', 'beacon-ridge'], range: [79, 85], stage: 'dust', types: ['beaconGuard', 'knight'], material: 'glass',
    sites: ['Lamp Stone', 'Crooked Mile', 'Brazier Slope', 'Ocher Field', 'North Pillar', 'Rook Perch', 'Flat Bridge', 'Warden’s Walk', 'High Pines', 'Clay Step', 'Signal Lane', 'Watch Gate'],
    find: [{ chance: .19, item: { kind: 'weapon', id: 'lanternBow' } }, { chance: .17, item: { kind: 'armor', id: 'lanternPlate' } }], wanderer: { enemy: 'beaconGuard', place: 'First Beacon', level: 90 } }),
  lanternhold: { kind: 'town', name: 'Lanternhold', links: ['beacon-road', 'beacon-ridge'] },
  'beacon-ridge': makeRoute({ id: 'beacon-ridge', name: 'Beacon Ridge', kind: 'field', links: ['beacon-road', 'lanternhold', 'lampworks', 'last-causeway'], range: [86, 92], stage: 'clearing', types: ['beaconGuard', 'moorRevenant'], material: 'glass',
    sites: ['Weatherpost', 'Ledge Path', 'Amber Crag', 'Dove Shelf', 'Glass Road', 'Overlook', 'Watch Picket', 'Forked Cairn', 'Flint Step', 'Beacon Seat', 'South Tower', 'Ridge Gate'],
    find: [{ chance: .16, item: { kind: 'weapon', id: 'ridgeStaff' } }, { chance: .16, item: { kind: 'armor', id: 'lanternPlate' } }] }),
  lampworks: makeRoute({ id: 'lampworks', name: 'Lampworks', kind: 'dungeon', links: ['beacon-ridge'], range: [85, 99], stage: 'dungeon', types: ['beaconGuard', 'sentinel'], material: 'core', forgeTier: 3,
    sites: ['Glass Rack', 'Forge Mouth', 'Charcoal Cut', 'Wick Store', 'Lamplight Hall', 'Red Tongs', 'Stack Door', 'Fitting Bench', 'Grand Furnace', 'Oil Store', 'Cooling Bed', 'Foundry Stairs'],
    find: [{ chance: .2, item: { kind: 'weapon', id: 'ridgeStaff' } }], boss: {
      name: 'The Keeper of Cinders', enemy: 'beaconGuard', place: 'The Lens Furnace', level: 99, item: { kind: 'weapon', id: 'keepersTome' },
      specialPool: ['mossHeart', 'wardstone', 'spiritThread', 'windglass', 'emberPearl', 'lockBronze', 'moorAsh', 'beaconLens'],
      moves: [{ name: 'Furnace hammer', damage: 158, heavy: true }, { name: 'Seal the lens', damage: 0, guard: true },
        { name: 'Cinder sweep', damage: 109 }, { name: 'Vent the furnace', damage: 0 }],
    } }),
  'last-causeway': makeRoute({ id: 'last-causeway', name: 'Last Causeway', kind: 'field', links: ['beacon-ridge'], range: [93, 99], stage: 'causeway', types: ['beaconGuard', 'moorRevenant', 'lockSentry'], material: 'core',
    sites: ['First Span', 'West Verge', 'Dry Dock', 'Broken Arch', 'Bridge Foot', 'Pennant Walk', 'Supply Ramp', 'Guard Post', 'South Span', 'Lift Walk', 'Gate Approach', 'Far Pier'],
    find: [{ chance: .2, item: { kind: 'weapon', id: 'causewaySpear' } }, { chance: .16, item: { kind: 'armor', id: 'causewayMail' } }] }),
}

export const mapIds = Object.keys(maps) as MapId[]

export function isDungeon(id: MapId): id is DungeonId {
  return maps[id].kind === 'dungeon'
}

export function isTown(id: MapId): id is TownId {
  return maps[id]?.kind === 'town'
}

export function availableMapLinks(character: Character): readonly MapId[] {
  const { mapId } = character
  const links: readonly MapId[] = maps[mapId].links
  const shortcut = isTown(mapId) ? townDevelopment(character, mapId)?.route : undefined
  return shortcut ? [...links, shortcut] : links
}

export function dungeonResetRemaining(character: Character, id: DungeonId, now = Date.now()) {
  const visit = character.dungeons[id]
  return visit ? Math.max(0, visit.departedAt + DUNGEON_RESET_MS - now) : 0
}

export function travelToMap(character: Character, destination: MapId, now = Date.now()): Character {
  if (destination === character.mapId && character.checkpoint !== 'guild') return character
  const current = character.mapId
  const dungeons = { ...character.dungeons }
  if (isDungeon(current) && (character.cleared.length || character.dungeonBranch)) {
    dungeons[current] = { cleared: character.cleared, departedAt: character.dungeonDepartedAt ?? now, branch: character.dungeonBranch }
  }
  let cleared: EncounterId[] = []
  let dungeonBranch: DungeonBranch | null = null
  let dungeonDepartedAt: number | null = null
  if (isDungeon(destination)) {
    const visit = dungeons[destination]
    if (visit && dungeonResetRemaining(character, destination, now) > 0) {
      cleared = visit.cleared
      dungeonBranch = visit.branch ?? null
      dungeonDepartedAt = visit.departedAt
    }
    delete dungeons[destination]
  }
  const town = isTown(destination)
  return { ...character, mapId: destination, lastTown: town ? destination : character.lastTown, checkpoint: town ? 'town' : 'field', cleared, dungeons, dungeonBranch, dungeonDepartedAt }
}

export function chooseDungeonBranch(character: Character, branch: DungeonBranch): Character {
  if (!isDungeon(character.mapId) || character.dungeonBranch || !dungeonBranches.includes(branch)) return character
  const map = maps[character.mapId] as Expedition
  const levels = recommendedFieldLevels(map.encounters)
  if (!levels || character.level > levels[1] || !character.cleared.includes(map.encounters[0].id)) return character
  return { ...character, dungeonBranch: branch }
}

export function availableEncounters(map: Expedition, character: Character) {
  const levels = recommendedFieldLevels(map.encounters)
  if (levels && character.level > levels[1]) return []
  return map.encounters.filter(encounter => !character.cleared.includes(encounter.id) && (!encounter.branch || encounter.branch === character.dungeonBranch)
    && (!encounter.bossReward || !encounter.dungeon || character.dungeonBranch && character.cleared.includes(`${encounter.dungeon}-${character.dungeonBranch}`)))
}

export function enemyExperience(level: number) {
  if (level > 50) {
    const wins = level <= 80 ? 89 + (level - 50) * 26 / 30 : 115 + (level - 80) * 60 / 18
    return Math.round(originalXpForLevel(level) / (wins * 1.18))
  }
  const growth = 1.38 ** Math.min(level - 1, 23) * 1.30 ** Math.max(0, level - 24)
  return Math.max(level, Math.floor(growth))
}

export function recommendedFieldLevels(encounters: readonly Encounter[]) {
  const levels = encounters.filter(encounter => !encounter.wanderer).map(encounter => encounter.level)
  return levels.length ? [Math.min(...levels), Math.max(...levels)] as const : null
}

export function encounterEnemy(encounter: Encounter): Enemy {
  const base = enemies[encounter.enemy]
  const extra = encounter.level - base.level
  const level = encounter.level
  const rareStrike = encounter.story
    ? 11 + 1.25 * Math.min(4, level - 1) + 2.85 * Math.min(15, Math.max(0, level - 5)) + 2 * Math.max(0, level - 20) + .23 * Math.max(0, level - 50)
    : level <= 3 ? 11 + 1.25 * (level - 1) : 15 + 2.22 * level
  const targetHits = level <= 3 ? 3 : 4 + Math.floor((level - 4) * 6 / 95)
  const healthFloor = Math.floor(rareStrike * (targetHits - 1)) + 1
  const baseHealth = Math.max(base.health + 5 * extra, encounter.bossReward ? Math.round(healthFloor * 1.12) : healthFloor)
  const health = encounter.inDungeon ? Math.round(baseHealth * 1.3) : baseHealth
  return { ...base, name: encounter.name ?? base.name, level: encounter.level, health,
    // A creature archetype can appear at several levels without reauthoring its moves.
    moves: encounter.moves ?? base.moves.map(move => move.damage > 0 ? { ...move, damage: Math.max(1, move.damage + extra) } : move) }
}

export function encounterExperience(encounter: Encounter) {
  return Math.round(enemyExperience(encounter.level) * (encounter.level >= 21 ? 1.18 : 1))
}

export function encounterCoins(encounter: Encounter) {
  if (encounter.story) return 0
  return encounter.bossReward?.coins ?? encounter.coins ?? Math.min(3, encounter.level)
}

export function encounterMaterials(encounter: Encounter): readonly MaterialDrop[] {
  if (encounter.story) return []
  return encounter.materials ?? [{ id: 'scrap', count: 1 }]
}
