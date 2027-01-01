import type { Character, GearItem, Material } from './game'
import type { ForgeTier } from './forge-data'

export type EnemyId = 'goblin' | 'troll' | 'wolf' | 'stone' | 'wisp' | 'knight' | 'rimewolf' | 'warden' | 'revenant' | 'stalker' | 'sentinel' | 'sunRevenant'
export type TownId = 'ashford' | 'greyhaven' | 'rimegate' | 'merewatch' | 'sunward'
export type DungeonId = 'rootcellar' | 'quarry' | 'crypt' | 'vault' | 'spire' | 'brassworks' | 'archive'
export type FieldId = 'north-road' | 'briarwood' | 'stonecut' | 'blackfen' | 'cinder' | 'whitepine' | 'glacier' | 'crown' | 'redwater' | 'copperwood' | 'glasswaste' | 'citadel' | DungeonId
export type MapId = TownId | FieldId
export type Stage = 'clearing' | 'forest' | 'dungeon' | 'snow' | 'dust'
export type EnemyMove = { name: string; damage: number; heavy?: boolean }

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
}

export interface MaterialDrop { id: Material; count: number }
interface GearChance { chance: number; item: GearItem }
interface BossReward { xp: number; coins: number; guaranteed: GearItem; bonus?: readonly GearChance[] }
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
  xpFactor?: number
  coins?: number
  wanderer?: boolean
  inDungeon?: boolean
  forgeDrop?: { tier: ForgeTier; slot: number }
  bossReward?: BossReward
}
export type EncounterId = Encounter['id']
export interface DungeonVisit { cleared: EncounterId[]; departedAt: number }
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
  xpFactor?: number
  forgeTier?: ForgeTier
  find?: readonly GearChance[]
  wanderer?: { enemy: EnemyId; place: string; level: number }
  boss?: { name: string; enemy: EnemyId; place: string; level: number; item: GearItem; bonus?: GearChance }
}

function makeRoute({ id, name, kind, links, range: [low, high], stage, types, sites, material, xpFactor = 1, forgeTier, find, boss, wanderer }: RouteDefinition): Expedition {
  const encounters: Encounter[] = sites.map((place, index) => {
    const [x, y] = positions[index]
    const supplies = routeSupplies[id]
    const salvage = supplies?.[index % supplies.length]
    const materials: MaterialDrop[] = [{ id: 'scrap', count: 1 }, { id: material, count: kind === 'dungeon' && index % 3 === 2 ? 2 : 1 }]
    if (salvage) materials.push({ id: salvage, count: 1 })
    return { id: `${id}-${index + 1}`, enemy: types[index % types.length], place, x, y, level: low + Math.round((high - low) * index / (sites.length - 1)),
      stage, inDungeon: kind === 'dungeon', xpFactor: xpFactor * (kind === 'dungeon' ? 1.28 : 1), coins: Math.min(12, 2 + Math.floor((low + index) / 4)),
      materials, gear: find, forgeDrop: forgeTier ? { tier: forgeTier, slot: index % 3 } : undefined }
  })
  if (wanderer) encounters.push({ id: `${id}-wanderer`, ...wanderer, x: 83, y: 43, stage, wanderer: true })
  if (boss) encounters.push({ id: `${id}-boss`, enemy: boss.enemy, name: boss.name, place: boss.place, x: 83, y: 43, stage, level: boss.level, inDungeon: true,
    materials: [{ id: 'scrap', count: 3 }, { id: material, count: 4 }],
    forgeDrop: forgeTier ? { tier: forgeTier, slot: 0 } : undefined,
    bossReward: { xp: enemyExperience(boss.level) * 3, coins: 4 + boss.level, guaranteed: boss.item, bonus: boss.bonus ? [boss.bonus] : [] } })
  return { kind, name, links, encounters }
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
  whitepine: makeRoute({ id: 'whitepine', name: 'Whitepine Reach', kind: 'field', links: ['cinder', 'rimegate'], range: [21, 24], stage: 'snow', types: ['rimewolf', 'knight', 'rimewolf'], material: 'glass', xpFactor: 1.18,
    sites: ['Snowmelt Bridge', 'Fir Bend', 'White Hollow', 'Timber Track', 'Fallen Pine', 'Cold Brook', 'Hunter’s Switchback', 'Firbank', 'Hush Clearing', 'Lantern Post', 'Drift Edge', 'Gate Slope'],
    find: [{ chance: .16, item: { kind: 'weapon', id: 'rimeAxe' } }, { chance: .14, item: { kind: 'armor', id: 'winterMail' } }],
    wanderer: { enemy: 'warden', place: 'Old Ice Cairn', level: 26 } }),
  rimegate: { kind: 'town', name: 'Rimegate', links: ['whitepine', 'glacier'] },
  glacier: makeRoute({ id: 'glacier', name: 'Glacier Step', kind: 'field', links: ['rimegate', 'crown', 'spire'], range: [25, 27], stage: 'snow', types: ['warden', 'rimewolf'], material: 'glass', xpFactor: 1.18,
    sites: ['Blue Bridge', 'Snowglass Bank', 'Ice Lantern', 'Upper Fork', 'Quiet Crevasse', 'Rope Crossing', 'Gleam Shelf', 'Frostwind Bend', 'Wayfarer’s Rest', 'Sky Stair', 'North Face', 'Ice Gate'],
    find: [{ chance: .16, item: { kind: 'weapon', id: 'glacierStaff' } }, { chance: .14, item: { kind: 'armor', id: 'glacierPlate' } }],
    wanderer: { enemy: 'revenant', place: 'Veiled Gate', level: 29 } }),
  crown: makeRoute({ id: 'crown', name: 'Storm Crown', kind: 'field', links: ['glacier', 'redwater'], range: [28, 30], stage: 'snow', types: ['revenant', 'warden', 'rimewolf'], material: 'glass', xpFactor: 1.18,
    sites: ['Watch Ridge', 'Windbreak', 'The Narrow', 'Broken Beacon', 'Shiver Stones', 'North Stair', 'Cairn Shelf', 'Snow Arch', 'Old Standard', 'Thunder Ledge', 'Summit Walk', 'High Watch'],
    find: [{ chance: .16, item: { kind: 'weapon', id: 'galeBow' } }, { chance: .14, item: { kind: 'armor', id: 'glacierPlate' } }] }),
  spire: makeRoute({ id: 'spire', name: 'Hollow Spire', kind: 'dungeon', links: ['glacier'], range: [25, 30], stage: 'dungeon', types: ['warden', 'revenant'], material: 'core', xpFactor: 1.18, forgeTier: 3,
    sites: ['Ice Threshold', 'Broken Lift', 'Blue Gallery', 'Lantern Shaft', 'North Vault', 'Glass Steps', 'Cold Chapel', 'Frozen Aqueduct', 'Lower Landing', 'Glaive Hall', 'Keep Stair', 'Throne Passage'],
    find: [{ chance: .16, item: { kind: 'weapon', id: 'galeBow' } }, { chance: .18, item: { kind: 'armor', id: 'glacierPlate' } }],
    boss: { name: 'Hollow Castellan', enemy: 'revenant', place: 'The Hollow Throne', level: 32, item: { kind: 'weapon', id: 'spireSword' }, bonus: { chance: .30, item: { kind: 'armor', id: 'spireMantle' } } } }),
  redwater: makeRoute({ id: 'redwater', name: 'Redwater March', kind: 'field', links: ['crown', 'merewatch'], range: [31, 35], stage: 'forest', types: ['stalker', 'revenant'], material: 'glass', xpFactor: 1.18,
    sites: ['Rust Banks', 'Oxbow Ford', 'Sedge Hollow', 'Red Reeds', 'Stone Footpath', 'Reed Bridge', 'Willow Drift', 'Far Sandbar', 'Lost Ferry', 'Silt Island', 'Water Stairs', 'Palisade Approach'],
    find: [{ chance: .16, item: { kind: 'weapon', id: 'marchSpear' } }, { chance: .15, item: { kind: 'armor', id: 'marchMail' } }],
    wanderer: { enemy: 'sentinel', place: 'Abandoned Sluice', level: 37 } }),
  merewatch: { kind: 'town', name: 'Merewatch', links: ['redwater', 'copperwood'] },
  copperwood: makeRoute({ id: 'copperwood', name: 'Copperwood', kind: 'field', links: ['merewatch', 'brassworks', 'glasswaste'], range: [36, 40], stage: 'forest', types: ['sentinel', 'stalker'], material: 'glass', xpFactor: 1.18,
    sites: ['Copper Treeline', 'Leaf Bridge', 'Old Mill Race', 'Fallen Bell', 'Woodcutters’ Bend', 'Coppice', 'Sluice Path', 'Amber Clearing', 'Brass Cairn', 'Foundry Gate', 'Dry Run', 'Southern Glade'],
    find: [{ chance: .16, item: { kind: 'weapon', id: 'copperAxe' } }, { chance: .15, item: { kind: 'armor', id: 'brassPlate' } }],
    wanderer: { enemy: 'sunRevenant', place: 'Buried Watchpost', level: 42 } }),
  brassworks: makeRoute({ id: 'brassworks', name: 'Old Brassworks', kind: 'dungeon', links: ['copperwood'], range: [35, 40], stage: 'dungeon', types: ['sentinel', 'stalker'], material: 'core', xpFactor: 1.18, forgeTier: 3,
    sites: ['Coal Ramp', 'Gear Hall', 'Broken Hoist', 'Water Gate', 'Crucible Steps', 'Copper Walk', 'Tuyere Room', 'Hammer Floor', 'Mold Gallery', 'Dross Chamber', 'Shutter Bridge', 'Furnace Door'],
    find: [{ chance: .18, item: { kind: 'armor', id: 'brassPlate' } }],
    boss: { name: 'Brass Foreman', enemy: 'sentinel', place: 'Central Hearth', level: 43, item: { kind: 'weapon', id: 'brassStaff' } } }),
  glasswaste: makeRoute({ id: 'glasswaste', name: 'Glasswaste', kind: 'field', links: ['copperwood', 'sunward'], range: [41, 45], stage: 'dust', types: ['sunRevenant', 'sentinel'], material: 'glass', xpFactor: 1.18,
    sites: ['Dusty Ford', 'Shard Verge', 'Covered Well', 'Glass Teeth', 'Salt Flat', 'Shade Rock', 'Wind Road', 'Long Dune', 'Lost Outpost', 'Dried Channel', 'Last Marker', 'Oasis Trail'],
    find: [{ chance: .16, item: { kind: 'weapon', id: 'sunwardTome' } }, { chance: .15, item: { kind: 'armor', id: 'sunCoat' } }],
    wanderer: { enemy: 'sunRevenant', place: 'Oasis Watch', level: 47 } }),
  sunward: { kind: 'town', name: 'Sunward', links: ['glasswaste', 'citadel'] },
  citadel: makeRoute({ id: 'citadel', name: 'High Citadel', kind: 'field', links: ['sunward', 'archive'], range: [46, 50], stage: 'dust', types: ['sunRevenant', 'sentinel'], material: 'glass', xpFactor: 1.18,
    sites: ['Outer Steps', 'South Bastion', 'Glaive Terrace', 'Dune Gate', 'Broken Parapet', 'Flag Court', 'Old Cistern', 'Lookout Wall', 'Red Stair', 'Top Walk', 'Sun Gate', 'Watch Tower'],
    find: [{ chance: .14, item: { kind: 'weapon', id: 'citadelBow' } }, { chance: .16, item: { kind: 'armor', id: 'sunCoat' } }] }),
  archive: makeRoute({ id: 'archive', name: 'Buried Archive', kind: 'dungeon', links: ['citadel'], range: [45, 50], stage: 'dungeon', types: ['sunRevenant', 'sentinel'], material: 'core', xpFactor: 1.18, forgeTier: 3,
    sites: ['Scroll Steps', 'Seal Gallery', 'Scribe Court', 'Dry Well', 'Index Hall', 'Storage Vault', 'Upper Stack', 'Bronze Screen', 'Lower Stack', 'Reading Hall', 'Seal Stair', 'Warden’s Door'],
    find: [{ chance: .17, item: { kind: 'weapon', id: 'citadelBow' } }, { chance: .14, item: { kind: 'armor', id: 'sunCoat' } }],
    boss: { name: 'Archive Warden', enemy: 'sunRevenant', place: 'The Inner Archive', level: 52, item: { kind: 'weapon', id: 'archiveSword' }, bonus: { chance: .30, item: { kind: 'armor', id: 'archivePlate' } } } }),
}

export const mapIds = Object.keys(maps) as MapId[]

export function isDungeon(id: MapId): id is DungeonId {
  return maps[id].kind === 'dungeon'
}

export function isTown(id: MapId): id is TownId {
  return maps[id]?.kind === 'town'
}

export function dungeonResetRemaining(character: Character, id: DungeonId, now = Date.now()) {
  const visit = character.dungeons[id]
  return visit ? Math.max(0, visit.departedAt + DUNGEON_RESET_MS - now) : 0
}

export function travelToMap(character: Character, destination: MapId, now = Date.now()): Character {
  if (destination === character.mapId && character.checkpoint !== 'guild') return character
  const current = character.mapId
  const dungeons = { ...character.dungeons }
  if (isDungeon(current) && character.cleared.length) {
    dungeons[current] = { cleared: character.cleared, departedAt: now }
  }
  let cleared: EncounterId[] = []
  if (isDungeon(destination)) {
    const visit = dungeons[destination]
    if (visit && dungeonResetRemaining(character, destination, now) > 0) cleared = visit.cleared
    delete dungeons[destination]
  }
  const town = isTown(destination)
  return { ...character, mapId: destination, lastTown: town ? destination : character.lastTown, checkpoint: town ? 'town' : 'field', cleared, dungeons }
}

export function availableEncounters(map: Expedition, character: Character) {
  const levels = recommendedFieldLevels(map.encounters)
  if (levels && character.level > levels[1]) return []
  return map.encounters.filter(encounter => !character.cleared.includes(encounter.id))
}

export function enemyExperience(level: number) {
  const growth = 1.38 ** Math.min(level - 1, 23) * 1.30 ** Math.max(0, level - 24)
  return Math.max(level, Math.floor(growth))
}

export function recommendedFieldLevels(encounters: readonly Encounter[]) {
  const levels = encounters.filter(encounter => !encounter.bossReward && !encounter.wanderer).map(encounter => encounter.level)
  return levels.length ? [Math.min(...levels), Math.max(...levels)] as const : null
}

export function encounterEnemy(encounter: Encounter): Enemy {
  const base = enemies[encounter.enemy]
  const extra = encounter.level - base.level
  const level = encounter.level
  const rareStrike = 11 + 1.25 * Math.min(4, level - 1) + 2.85 * Math.min(15, Math.max(0, level - 5)) + 2 * Math.max(0, level - 20)
  const targetHits = level <= 3 ? 3 : Math.min(10, 4 + Math.floor((level - 4) * 6 / 95))
  const baseHealth = Math.max(base.health + 5 * extra, Math.floor(rareStrike * (targetHits - 1)) + 1)
  const health = encounter.inDungeon ? Math.round(baseHealth * 1.3) : baseHealth
  return { ...base, name: encounter.name ?? base.name, level: encounter.level, health,
    // A creature archetype can appear at several levels without reauthoring its moves.
    moves: base.moves.map(move => move.damage > 0 ? { ...move, damage: Math.max(1, move.damage + extra) } : move) }
}

export function encounterExperience(encounter: Encounter) {
  return encounter.bossReward?.xp ?? Math.round(enemyExperience(encounter.level) * (encounter.xpFactor ?? 1))
}

export function encounterCoins(encounter: Encounter) {
  return encounter.bossReward?.coins ?? encounter.coins ?? Math.min(3, encounter.level)
}

export function encounterMaterials(encounter: Encounter): readonly MaterialDrop[] {
  return encounter.materials ?? [{ id: 'scrap', count: 1 }]
}
