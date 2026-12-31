import { encounterCoins, encounterExperience, encounterMaterials, type Encounter, type EncounterId, type DungeonId, type DungeonVisit, type MapId, type TownId, type Enemy } from './world-data'
import type { StoreVisit } from './store'

export const LEVEL_CAP = 99

export type Checkpoint = 'guild' | 'town' | 'field'

export const faces = ['Round', 'Square', 'Long', 'Soft', 'Angular', 'Weathered', 'Freckled', 'Bearded', 'Strong brow', 'Scarred'] as const
export const hairstyles = ['Windblown', 'Close crop', 'Side part', 'Braids', 'Long locks', 'High bun', 'Swept back', 'Curls', 'Ponytail', 'Undercut'] as const
export const skinColors = ['#f4c99e', '#e5a675', '#be7e54', '#955a3e', '#6d4031']
export const hairColors = ['#a34729', '#392722', '#6f4832', '#c79b49', '#aca6a0', '#252827']

export interface Avatar {
  body: 'male' | 'female'
  face: number
  hair: number
  skin: number
  hairColor: number
}

export const defaultAvatar: Avatar = { body: 'male', face: 0, hair: 0, skin: 0, hairColor: 0 }

export interface Stats {
  health: number
  mana: number
  power: number
  armor: number
  critChance: number
  critDamage: number
}

const baseStats: Stats = { health: 32, mana: 8, power: 3, armor: 0, critChance: 0, critDamage: 150 }

export const qualities = {
  normal: { name: 'Normal', cap: 1 }, uncommon: { name: 'Uncommon', cap: 2 }, rare: { name: 'Rare', cap: 3 },
  mythical: { name: 'Mythical', cap: 4 }, legendary: { name: 'Legendary', cap: 5 }, unique: { name: 'Unique', cap: 6 },
} as const

export type Quality = keyof typeof qualities
export type WeaponStyle = 'sword' | 'axe' | 'spear' | 'bow' | 'staff' | 'tome' | 'club' | 'maul'

interface WeaponDefinition {
  name: string
  icon: Exclude<WeaponStyle, 'maul'>
  style: WeaponStyle
  quality: Quality
  description: string
  stats: Partial<Stats>
  spell?: { name: string; cost: number; bonus: number }
}

export const weapons = {
  sword: { name: 'Sword & Shield', icon: 'sword', style: 'sword', quality: 'normal', stats: { power: 5, armor: 2 }, description: 'Shield protection and access to shield skills.' },
  axe: { name: 'Battle Axe', icon: 'axe', style: 'axe', quality: 'normal', stats: { power: 7, critChance: 5, critDamage: 25 }, description: 'Heavy hits and stronger critical strikes.' },
  spear: { name: 'Two-handed Spear', icon: 'spear', style: 'spear', quality: 'normal', stats: { power: 8 }, description: 'Reach and high damage on each Strike.' },
  bow: { name: 'Hunting Bow', icon: 'bow', style: 'bow', quality: 'normal', stats: { power: 6, critChance: 15 }, description: 'A ranged weapon with a higher critical chance.' },
  staff: { name: 'Ashwood Staff', icon: 'staff', style: 'staff', quality: 'normal', stats: { power: 4, mana: 4 }, description: 'Stores extra mana and casts Ember Bolt.', spell: { name: 'Ember Bolt', cost: 3, bonus: 5 } },
  tome: { name: 'Sorcerer’s Tome', icon: 'tome', style: 'tome', quality: 'normal', stats: { power: 3, mana: 6 }, description: 'A spellbook with a deeper mana pool and a costly burst.', spell: { name: 'Runic Burst', cost: 5, bonus: 8 } },
  club: { name: 'Mosswood Club', icon: 'club', style: 'club', quality: 'uncommon', stats: { power: 10 }, description: 'The Moss Troll’s club. A heavy two-handed weapon.' },
  maul: { name: 'Knotwood Maul', icon: 'club', style: 'maul', quality: 'rare', stats: { power: 11, critDamage: 25 }, description: 'A stone-bound maul from the troll’s hoard.' },
  briarBow: { name: 'Briar Bow', icon: 'bow', style: 'bow', quality: 'uncommon', stats: { power: 13, critChance: 17 }, description: 'Thornwood bends without losing its spring.' },
  slateAxe: { name: 'Slate Cleaver', icon: 'axe', style: 'axe', quality: 'rare', stats: { power: 17, critChance: 8, critDamage: 30 }, description: 'A broad axe recovered from the quarry.' },
  fenStaff: { name: 'Fenlight Staff', icon: 'staff', style: 'staff', quality: 'rare', stats: { power: 15, mana: 8 }, description: 'Its pale crystal holds marsh fire.', spell: { name: 'Fenfire', cost: 4, bonus: 10 } },
  cryptTome: { name: 'Cryptbound Tome', icon: 'tome', style: 'tome', quality: 'mythical', stats: { power: 21, mana: 14, critChance: 8 }, description: 'Silver clasps bind the leaves of the crypt keeper’s book.', spell: { name: 'Grave Light', cost: 5, bonus: 15 } },
  cinderPike: { name: 'Cinder Pike', icon: 'spear', style: 'spear', quality: 'legendary', stats: { power: 29, critChance: 12, critDamage: 35 }, description: 'A tempered spear carried by the ridge captain.' },
  furnaceShield: { name: 'Furnace Oath', icon: 'sword', style: 'sword', quality: 'unique', stats: { power: 34, armor: 7, mana: 7, critChance: 10 }, description: 'The Furnace Guardian’s sword and shield.' },
  rimeAxe: { name: 'Rimeforged Axe', icon: 'axe', style: 'axe', quality: 'legendary', stats: { power: 39, critChance: 12, critDamage: 35 }, description: 'A broad woodcutter’s blade edged with glacier steel.' },
  glacierStaff: { name: 'Glacier Staff', icon: 'staff', style: 'staff', quality: 'legendary', stats: { power: 42, mana: 14 }, description: 'The blue stone at its tip draws the chill from the air.', spell: { name: 'Frost Lance', cost: 5, bonus: 16 } },
  galeBow: { name: 'Galebend Bow', icon: 'bow', style: 'bow', quality: 'legendary', stats: { power: 48, critChance: 22 }, description: 'A lamination of whitepine and weathered horn.' },
  spireSword: { name: 'Oath of the Spire', icon: 'sword', style: 'sword', quality: 'unique', stats: { power: 53, armor: 11, critChance: 14 }, description: 'The Hollow Castellan’s sword and shield.' },
} as const satisfies Record<string, WeaponDefinition>

export type Weapon = keyof typeof weapons
export const weaponIds = Object.keys(weapons) as Weapon[]
export const startingWeapons: Weapon[] = ['sword', 'axe', 'spear', 'bow', 'staff', 'tome']
export const startingUpgrades = Object.fromEntries(weaponIds.map(id => [id, 0])) as Record<Weapon, number>
export const armors = {
  jerkin: { name: 'Leather Jerkin', quality: 'normal', stats: { armor: 1 }, description: 'Supple road leathers.' },
  coat: { name: 'Padded Coat', quality: 'normal', stats: { health: 4 }, description: 'A warm travel coat.' },
  ironbark: { name: 'Ironbark Coat', quality: 'uncommon', stats: { health: 6, armor: 1 }, description: 'Tough bark panels stitched to cloth.' },
  quarryMail: { name: 'Quarry Mail', quality: 'rare', stats: { health: 10, armor: 4 }, description: 'Slate plates fitted over ringmail.' },
  fenMantle: { name: 'Fenweave Mantle', quality: 'rare', stats: { health: 12, armor: 3, mana: 6 }, description: 'Oiled fibers keep the marsh water out.' },
  silverMail: { name: 'Silverglass Hauberk', quality: 'mythical', stats: { health: 16, armor: 6, mana: 6 }, description: 'Engraved mail from the sunken crypt.' },
  cinderPlate: { name: 'Cinderplate', quality: 'legendary', stats: { health: 24, armor: 9 }, description: 'Iron plates tempered on the ridge.' },
  vaultMantle: { name: 'Heart of the Vault', quality: 'unique', stats: { health: 30, armor: 11, mana: 8 }, description: 'A mantle built around the guardian’s furnace core.' },
  winterMail: { name: 'Whitepine Mail', quality: 'legendary', stats: { health: 32, armor: 13 }, description: 'Heavy winter wool under overlapping rings.' },
  glacierPlate: { name: 'Glacier Plate', quality: 'legendary', stats: { health: 38, armor: 15 }, description: 'Ice-blue steel fitted over a padded liner.' },
  spireMantle: { name: 'Mantle of the Castellan', quality: 'unique', stats: { health: 43, armor: 19, mana: 8 }, description: 'The mantle of the last keeper of Hollow Spire.' },
} as const satisfies Record<string, { name: string; quality: Quality; stats: Partial<Stats>; description: string }>

export type Armor = keyof typeof armors
export const armorIds = Object.keys(armors) as Armor[]
export const startingArmor: Armor[] = ['jerkin', 'coat']
export const startingArmorUpgrades = Object.fromEntries(armorIds.map(id => [id, 0])) as Record<Armor, number>
export type GearItem = { kind: 'weapon'; id: Weapon } | { kind: 'armor'; id: Armor }
export type LootItem = GearItem | { kind: 'potion'; id: Potion }

export const materialNames = { scrap: 'Iron Scrap', resin: 'Briar Resin', slate: 'Quarry Slate', silver: 'Crypt Silver', glass: 'Ember Glass', core: 'Vault Core' } as const
export type Material = keyof typeof materialNames
export const materialIds = Object.keys(materialNames) as Material[]
export const startingMaterials: Record<Material, number> = { scrap: 0, resin: 0, slate: 0, silver: 0, glass: 0, core: 0 }

type PotionEffect = { kind: 'health' | 'mana'; amount: number; full?: boolean } | { kind: 'armor' | 'power'; amount: number; turns: number }
interface PotionDefinition {
  name: string
  price: number
  icon: 'healthPotion' | 'manaPotion' | 'armorPotion' | 'powerPotion'
  effect: PotionEffect
}

export const potions = {
  smallHealth: { name: 'Diluted HP Potion', price: 2, icon: 'healthPotion', effect: { kind: 'health', amount: 8 } },
  lowHealth: { name: 'Low HP Potion', price: 3, icon: 'healthPotion', effect: { kind: 'health', amount: 12 } },
  largeHealth: { name: 'Mid HP Potion', price: 5, icon: 'healthPotion', effect: { kind: 'health', amount: 18 } },
  highHealth: { name: 'High HP Potion', price: 8, icon: 'healthPotion', effect: { kind: 'health', amount: 28 } },
  superiorHealth: { name: 'Superior HP Potion', price: 13, icon: 'healthPotion', effect: { kind: 'health', amount: 44 } },
  perfectHealth: { name: 'Perfect HP Potion', price: 0, icon: 'healthPotion', effect: { kind: 'health', amount: 0, full: true } },
  smallMana: { name: 'Diluted Mana Potion', price: 2, icon: 'manaPotion', effect: { kind: 'mana', amount: 4 } },
  lowMana: { name: 'Low Mana Potion', price: 3, icon: 'manaPotion', effect: { kind: 'mana', amount: 6 } },
  largeMana: { name: 'Mid Mana Potion', price: 5, icon: 'manaPotion', effect: { kind: 'mana', amount: 9 } },
  highMana: { name: 'High Mana Potion', price: 8, icon: 'manaPotion', effect: { kind: 'mana', amount: 14 } },
  superiorMana: { name: 'Superior Mana Potion', price: 13, icon: 'manaPotion', effect: { kind: 'mana', amount: 22 } },
  perfectMana: { name: 'Perfect Mana Potion', price: 0, icon: 'manaPotion', effect: { kind: 'mana', amount: 0, full: true } },
  ironhideTonic: { name: 'Ironhide Draught', price: 4, icon: 'armorPotion', effect: { kind: 'armor', amount: 3, turns: 3 } },
  battleTonic: { name: 'Battle Draught', price: 4, icon: 'powerPotion', effect: { kind: 'power', amount: 3, turns: 3 } },
} as const satisfies Record<string, PotionDefinition>

export type Potion = keyof typeof potions
export const potionIds = Object.keys(potions) as Potion[]
export const startingPotions = Object.fromEntries(potionIds.map(id => [id, id === 'smallHealth' || id === 'smallMana' ? 1 : 0])) as Record<Potion, number>
export const STARTING_COINS = 4

export type InventoryItem = LootItem | { kind: 'material'; id: Material }

export function lootDetails(item: LootItem) {
  return item.kind === 'weapon' ? weapons[item.id] : item.kind === 'armor' ? { ...armors[item.id], icon: 'shield' as const } : potions[item.id]
}
export type SkillAction = 'strike' | 'brace' | 'bash' | 'cast' | 'mend' | 'kindle' | 'trip'
export type Action = SkillAction | Potion

export const actions = {
  strike: { name: 'Strike', icon: 'sword' },
  brace: { name: 'Brace', icon: 'shield' },
  bash: { name: 'Shield Bash', icon: 'bash' },
  cast: { name: 'Cast', icon: 'spell' },
  mend: { name: 'Mend', icon: 'mend' },
  kindle: { name: 'Kindle', icon: 'spell' },
  trip: { name: 'Trip', icon: 'trip' },
} as const

export const skills = {
  guard: { name: 'Guard Training', type: 'Passive', description: 'Reduce the first unblocked heavy attack of an encounter by 3 damage.' },
  steady: { name: 'Steady Hands', type: 'Passive', description: 'Your opening weapon hit in each encounter deals 3 extra damage.' },
  brace: { name: 'Brace', type: 'Active', description: 'Block the next hit before your next turn. Requires a shield.' },
  bash: { name: 'Shield Bash', type: 'Active', description: 'Hit for 2 extra damage. After blocking, weaken the enemy’s next hit. Requires a shield.' },
  vigor: { name: 'Vigor', type: 'Stat', description: '+4 Max Health', stats: { health: 4 } },
  focus: { name: 'Focus', type: 'Stat', description: '+4 Max Mana', stats: { mana: 4 } },
  plating: { name: 'Resilience', type: 'Stat', description: '+1 Armor', stats: { armor: 1 } },
  force: { name: 'Force', type: 'Stat', description: '+1 Attack Power', stats: { power: 1 } },
  precision: { name: 'Precision', type: 'Stat', description: '+5 percentage points to critical chance', stats: { critChance: 5 } },
  severity: { name: 'Severity', type: 'Stat', description: '+15 percentage points to critical damage', stats: { critDamage: 15 } },
  mend: { name: 'Mend', type: 'Active', description: 'Restore 10 Health for 3 Mana.' },
  kindle: { name: 'Kindle', type: 'Active', description: 'Spend 3 Mana to deal 4 damage and burn the enemy for 3 damage on each of its next two turns.' },
  trip: { name: 'Trip', type: 'Active', description: 'Deal half your Attack Power as damage and weaken this turn’s incoming attack by 4.' },
  hardiness: { name: 'Hardiness', type: 'Stat', description: '+6 Max Health', stats: { health: 6 } },
  reserve: { name: 'Deep Reserve', type: 'Stat', description: '+6 Max Mana', stats: { mana: 6 } },
  ironhide: { name: 'Ironhide', type: 'Stat', description: '+2 Armor', stats: { armor: 2 } },
  momentum: { name: 'Momentum', type: 'Passive', description: 'After a Strike, your next Strike in the same encounter deals 2 extra damage.' },
  embers: { name: 'Lasting Embers', type: 'Passive', description: 'Kindle’s burn lasts for one extra enemy turn.' },
  fieldcraft: { name: 'Fieldcraft', type: 'Passive', description: 'Mend restores 4 additional Health.' },
  aim: { name: 'Keen Aim', type: 'Stat', description: '+8 percentage points to critical chance', stats: { critChance: 8 } },
  edge: { name: 'Honed Edge', type: 'Stat', description: '+2 Attack Power', stats: { power: 2 } },
  counter: { name: 'Counterweight', type: 'Passive', description: 'Shield Bash deals 4 additional damage immediately after a block.' },
  spark: { name: 'Sparks', type: 'Stat', description: '+2 Attack Power', stats: { power: 2 } },
  footwork: { name: 'Footwork', type: 'Passive', description: 'Trip weakens incoming damage by another 2.' },
  bulwark: { name: 'Bulwark', type: 'Stat', description: '+2 Armor', stats: { armor: 2 } },
  ironWall: { name: 'Iron Wall', type: 'Stat', description: '+3 Armor', stats: { armor: 3 } },
  ironBrawn: { name: 'Iron Brawn', type: 'Stat', description: '+7 Max Health', stats: { health: 7 } },
  firmFooting: { name: 'Firm Footing', type: 'Stat', description: '+1 Armor', stats: { armor: 1 } },
  veteranWard: { name: 'Veteran’s Ward', type: 'Stat', description: '+9 Max Health', stats: { health: 9 } },
  keenSteel: { name: 'Keen Steel', type: 'Stat', description: '+2 Attack Power', stats: { power: 2 } },
  hammerHand: { name: 'Hammer Hand', type: 'Stat', description: '+3 Attack Power', stats: { power: 3 } },
  battleRhythm: { name: 'Battle Rhythm', type: 'Stat', description: '+6 percentage points to critical chance', stats: { critChance: 6 } },
  press: { name: 'Press the Attack', type: 'Stat', description: '+2 Attack Power', stats: { power: 2 } },
  hardBlow: { name: 'Hard Blow', type: 'Stat', description: '+20 percentage points to critical damage', stats: { critDamage: 20 } },
  roadHeart: { name: 'Road Heart', type: 'Stat', description: '+8 Max Health', stats: { health: 8 } },
  secondWind: { name: 'Second Wind', type: 'Stat', description: '+10 Max Health', stats: { health: 10 } },
  breathingRoom: { name: 'Breathing Room', type: 'Stat', description: '+5 Max Mana', stats: { mana: 5 } },
  tonicLore: { name: 'Tonic Lore', type: 'Stat', description: '+8 Max Health', stats: { health: 8 } },
  wellKeeping: { name: 'Well Keeping', type: 'Stat', description: '+7 Max Mana', stats: { mana: 7 } },
  candlewick: { name: 'Candlewick', type: 'Stat', description: '+4 Max Mana', stats: { mana: 4 } },
  firebrand: { name: 'Firebrand', type: 'Stat', description: '+3 Attack Power', stats: { power: 3 } },
  furnace: { name: 'Furnace Heart', type: 'Stat', description: '+3 Attack Power', stats: { power: 3 } },
  deepWell: { name: 'Deep Well', type: 'Stat', description: '+6 Max Mana', stats: { mana: 6 } },
  emberSight: { name: 'Ember Sight', type: 'Stat', description: '+8 percentage points to critical chance', stats: { critChance: 8 } },
  deadeye: { name: 'Deadeye', type: 'Stat', description: '+7 percentage points to critical chance', stats: { critChance: 7 } },
  cutThrough: { name: 'Cut Through', type: 'Stat', description: '+20 percentage points to critical damage', stats: { critDamage: 20 } },
  hunterStep: { name: 'Hunter’s Step', type: 'Stat', description: '+6 percentage points to critical chance', stats: { critChance: 6 } },
  finisher: { name: 'Finisher', type: 'Stat', description: '+25 percentage points to critical damage', stats: { critDamage: 25 } },
  rivetMail: { name: 'Rivet Mail', type: 'Stat', description: '+2 Armor', stats: { armor: 2 } },
  shieldRim: { name: 'Shield Rim', type: 'Stat', description: '+2 Armor', stats: { armor: 2 } },
  bastion: { name: 'Bastion', type: 'Stat', description: '+9 Max Health', stats: { health: 9 } },
  oathplate: { name: 'Oathplate', type: 'Stat', description: '+3 Armor', stats: { armor: 3 } },
  flankWard: { name: 'Flank Ward', type: 'Stat', description: '+7 Max Health', stats: { health: 7 } },
  keepWatch: { name: 'Keep Watch', type: 'Passive', description: 'Reduce the first unblocked heavy attack by 2 damage. Stacks with Guard Training.' },
  highWall: { name: 'High Wall', type: 'Stat', description: '+2 Armor', stats: { armor: 2 } },
  oakFrame: { name: 'Oak Frame', type: 'Stat', description: '+9 Max Health', stats: { health: 9 } },
  stoutRings: { name: 'Stout Rings', type: 'Stat', description: '+2 Armor', stats: { armor: 2 } },
  redoubt: { name: 'Redoubt', type: 'Stat', description: '+3 Armor', stats: { armor: 3 } },
  stoneFrame: { name: 'Stone Frame', type: 'Stat', description: '+10 Max Health', stats: { health: 10 } },
  standReady: { name: 'Stand Ready', type: 'Stat', description: '+2 Armor', stats: { armor: 2 } },
  keeperPlate: { name: 'Keeper Plate', type: 'Stat', description: '+3 Armor', stats: { armor: 3 } },
  watchtower: { name: 'Watchtower', type: 'Stat', description: '+11 Max Health', stats: { health: 11 } },
  whetstone: { name: 'Whetstone', type: 'Stat', description: '+2 Attack Power', stats: { power: 2 } },
  duelist: { name: 'Duelist', type: 'Stat', description: '+6 percentage points to critical chance', stats: { critChance: 6 } },
  measuredBlow: { name: 'Measured Blow', type: 'Passive', description: 'Critical hits with Strike deal 3 extra damage.' },
  executionersEdge: { name: 'Executioner’s Edge', type: 'Stat', description: '+18 percentage points to critical damage', stats: { critDamage: 18 } },
  edgeBinding: { name: 'Edge Binding', type: 'Stat', description: '+2 Attack Power', stats: { power: 2 } },
  fullSwing: { name: 'Full Swing', type: 'Stat', description: '+3 Attack Power', stats: { power: 3 } },
  temperedSteel: { name: 'Tempered Steel', type: 'Stat', description: '+18 percentage points to critical damage', stats: { critDamage: 18 } },
  weaponGrip: { name: 'Weapon Grip', type: 'Stat', description: '+2 Attack Power', stats: { power: 2 } },
  steelPoint: { name: 'Steel Point', type: 'Stat', description: '+5 percentage points to critical chance', stats: { critChance: 5 } },
  grindingStone: { name: 'Grinding Stone', type: 'Stat', description: '+2 Attack Power', stats: { power: 2 } },
  deepCut: { name: 'Deep Cut', type: 'Stat', description: '+16 percentage points to critical damage', stats: { critDamage: 16 } },
  bladeMark: { name: 'Blade Mark', type: 'Stat', description: '+2 Attack Power', stats: { power: 2 } },
  keenBite: { name: 'Keen Bite', type: 'Stat', description: '+6 percentage points to critical chance', stats: { critChance: 6 } },
  cleavingEdge: { name: 'Cleaving Edge', type: 'Stat', description: '+18 percentage points to critical damage', stats: { critDamage: 18 } },
  masterStroke: { name: 'Master Stroke', type: 'Stat', description: '+3 Attack Power', stats: { power: 3 } },
  herbalist: { name: 'Herbalist', type: 'Stat', description: '+7 Max Health', stats: { health: 7 } },
  cleanBandage: { name: 'Clean Bandage', type: 'Stat', description: '+8 Max Health', stats: { health: 8 } },
  heartyMeal: { name: 'Hearty Meal', type: 'Stat', description: '+8 Max Health', stats: { health: 8 } },
  springWater: { name: 'Spring Water', type: 'Stat', description: '+5 Max Mana', stats: { mana: 5 } },
  fieldRemedy: { name: 'Field Remedy', type: 'Passive', description: 'Mend restores 3 extra Health when you are at or below half Health.' },
  harvest: { name: 'Harvest', type: 'Stat', description: '+6 Max Mana', stats: { mana: 6 } },
  restfulCamp: { name: 'Restful Camp', type: 'Stat', description: '+8 Max Health', stats: { health: 8 } },
  hearthMeal: { name: 'Hearth Meal', type: 'Stat', description: '+8 Max Health', stats: { health: 8 } },
  apothecaryLore: { name: 'Apothecary Lore', type: 'Stat', description: '+5 Max Mana', stats: { mana: 5 } },
  wildRoots: { name: 'Wild Roots', type: 'Stat', description: '+9 Max Health', stats: { health: 9 } },
  coldSpring: { name: 'Cold Spring', type: 'Stat', description: '+6 Max Mana', stats: { mana: 6 } },
  trailTonic: { name: 'Trail Tonic', type: 'Stat', description: '+9 Max Health', stats: { health: 9 } },
  evergreen: { name: 'Evergreen', type: 'Stat', description: '+10 Max Health', stats: { health: 10 } },
  stillwater: { name: 'Stillwater', type: 'Stat', description: '+7 Max Mana', stats: { mana: 7 } },
  coalbed: { name: 'Coalbed', type: 'Stat', description: '+5 Max Mana', stats: { mana: 5 } },
  bankedFlame: { name: 'Banked Flame', type: 'Passive', description: 'Kindle’s burn deals 1 extra damage per tick.' },
  hotCoals: { name: 'Hot Coals', type: 'Stat', description: '+2 Attack Power', stats: { power: 2 } },
  furnaceLore: { name: 'Furnace Lore', type: 'Stat', description: '+5 Max Mana', stats: { mana: 5 } },
  redAsh: { name: 'Red Ash', type: 'Stat', description: '+3 Attack Power', stats: { power: 3 } },
  longWick: { name: 'Long Wick', type: 'Stat', description: '+6 Max Mana', stats: { mana: 6 } },
  ashFuel: { name: 'Ash Fuel', type: 'Stat', description: '+5 Max Mana', stats: { mana: 5 } },
  burningReed: { name: 'Burning Reed', type: 'Stat', description: '+2 Attack Power', stats: { power: 2 } },
  bellows: { name: 'Bellows', type: 'Stat', description: '+2 Attack Power', stats: { power: 2 } },
  hotHearth: { name: 'Hot Hearth', type: 'Stat', description: '+6 Max Mana', stats: { mana: 6 } },
  kilncraft: { name: 'Kilncraft', type: 'Stat', description: '+3 Attack Power', stats: { power: 3 } },
  livingCoal: { name: 'Living Coal', type: 'Stat', description: '+6 Max Mana', stats: { mana: 6 } },
  whiteFlame: { name: 'White Flame', type: 'Stat', description: '+3 Attack Power', stats: { power: 3 } },
  emberCache: { name: 'Ember Cache', type: 'Stat', description: '+6 Max Mana', stats: { mana: 6 } },
  watchful: { name: 'Watchful', type: 'Stat', description: '+6 percentage points to critical chance', stats: { critChance: 6 } },
  quickstep: { name: 'Quickstep', type: 'Passive', description: 'Trip weakens heavy attacks by another 3 damage.' },
  marksman: { name: 'Marksman', type: 'Stat', description: '+7 percentage points to critical chance', stats: { critChance: 7 } },
  falconEye: { name: 'Falcon Eye', type: 'Stat', description: '+7 percentage points to critical chance', stats: { critChance: 7 } },
  grounded: { name: 'Grounded', type: 'Stat', description: '+2 Armor', stats: { armor: 2 } },
  nimble: { name: 'Nimble', type: 'Stat', description: '+6 percentage points to critical chance', stats: { critChance: 6 } },
  sureStrike: { name: 'Sure Strike', type: 'Stat', description: '+18 percentage points to critical damage', stats: { critDamage: 18 } },
  sharpEye: { name: 'Sharp Eye', type: 'Stat', description: '+5 percentage points to critical chance', stats: { critChance: 5 } },
  nimbleStep: { name: 'Nimble Step', type: 'Stat', description: '+2 Armor', stats: { armor: 2 } },
  ranging: { name: 'Ranging', type: 'Stat', description: '+6 percentage points to critical chance', stats: { critChance: 6 } },
  cleanShot: { name: 'Clean Shot', type: 'Stat', description: '+16 percentage points to critical damage', stats: { critDamage: 16 } },
  highGround: { name: 'High Ground', type: 'Stat', description: '+6 percentage points to critical chance', stats: { critChance: 6 } },
  pinpoint: { name: 'Pinpoint', type: 'Stat', description: '+18 percentage points to critical damage', stats: { critDamage: 18 } },
  threadNeedle: { name: 'Thread the Needle', type: 'Stat', description: '+7 percentage points to critical chance', stats: { critChance: 7 } },
  closingShot: { name: 'Closing Shot', type: 'Stat', description: '+20 percentage points to critical damage', stats: { critDamage: 20 } },
} as const

export type Skill = keyof typeof skills
export type SkillPoint = Skill | 'start'

export const skillLinks: readonly (readonly [SkillPoint, SkillPoint])[] = [
  ['start', 'vigor'], ['start', 'guard'], ['start', 'plating'], ['start', 'steady'], ['start', 'focus'], ['start', 'force'], ['start', 'precision'],
  ['guard', 'brace'], ['plating', 'brace'], ['plating', 'ironhide'], ['brace', 'counter'], ['ironhide', 'counter'], ['counter', 'bash'], ['steady', 'bash'], ['steady', 'momentum'], ['force', 'momentum'], ['force', 'edge'], ['momentum', 'edge'], ['edge', 'bash'],
  ['vigor', 'mend'], ['vigor', 'hardiness'], ['mend', 'fieldcraft'], ['hardiness', 'fieldcraft'], ['fieldcraft', 'reserve'], ['reserve', 'focus'], ['reserve', 'embers'], ['focus', 'kindle'], ['kindle', 'embers'], ['embers', 'spark'], ['spark', 'aim'],
  ['precision', 'trip'], ['precision', 'severity'], ['severity', 'aim'], ['trip', 'footwork'], ['footwork', 'aim'], ['footwork', 'mend'],
  ['ironhide', 'bulwark'], ['counter', 'ironBrawn'], ['edge', 'keenSteel'], ['momentum', 'press'], ['hardiness', 'roadHeart'], ['fieldcraft', 'breathingRoom'], ['embers', 'candlewick'], ['spark', 'furnace'], ['aim', 'emberSight'], ['severity', 'deadeye'],
  ['aim', 'hunterStep'], ['press', 'deadeye'], ['bulwark', 'ironWall'], ['ironWall', 'ironBrawn'], ['ironBrawn', 'firmFooting'], ['firmFooting', 'veteranWard'], ['keenSteel', 'hammerHand'], ['hammerHand', 'battleRhythm'], ['battleRhythm', 'press'], ['press', 'hardBlow'],
  ['roadHeart', 'secondWind'], ['secondWind', 'breathingRoom'], ['breathingRoom', 'tonicLore'], ['tonicLore', 'wellKeeping'], ['candlewick', 'firebrand'], ['firebrand', 'furnace'], ['furnace', 'deepWell'], ['deepWell', 'emberSight'], ['deadeye', 'cutThrough'], ['cutThrough', 'hunterStep'],
  ['hunterStep', 'finisher'],
  ['veteranWard', 'rivetMail'], ['ironWall', 'shieldRim'], ['ironBrawn', 'bastion'], ['firmFooting', 'keepWatch'],
  ['rivetMail', 'flankWard'], ['flankWard', 'keepWatch'], ['keepWatch', 'highWall'], ['rivetMail', 'stoneFrame'],
  ['bastion', 'keeperPlate'], ['oathplate', 'watchtower'], ['rivetMail', 'shieldRim'], ['shieldRim', 'bastion'],
  ['bastion', 'oathplate'], ['oathplate', 'flankWard'], ['highWall', 'oakFrame'], ['oakFrame', 'stoutRings'],
  ['stoutRings', 'redoubt'], ['redoubt', 'stoneFrame'], ['stoneFrame', 'standReady'], ['standReady', 'keeperPlate'],
  ['keeperPlate', 'watchtower'],
  ['edge', 'whetstone'], ['battleRhythm', 'duelist'], ['hardBlow', 'edgeBinding'], ['press', 'fullSwing'],
  ['whetstone', 'deepCut'], ['measuredBlow', 'keenBite'], ['executionersEdge', 'masterStroke'], ['oathplate', 'weaponGrip'],
  ['whetstone', 'duelist'], ['duelist', 'measuredBlow'], ['measuredBlow', 'executionersEdge'], ['executionersEdge', 'edgeBinding'],
  ['edgeBinding', 'fullSwing'], ['fullSwing', 'temperedSteel'], ['weaponGrip', 'steelPoint'], ['steelPoint', 'grindingStone'],
  ['grindingStone', 'deepCut'], ['deepCut', 'bladeMark'], ['bladeMark', 'keenBite'], ['keenBite', 'cleavingEdge'],
  ['cleavingEdge', 'masterStroke'],
  ['roadHeart', 'cleanBandage'], ['secondWind', 'heartyMeal'], ['breathingRoom', 'springWater'], ['tonicLore', 'fieldRemedy'],
  ['fieldRemedy', 'harvest'], ['heartyMeal', 'hearthMeal'], ['springWater', 'apothecaryLore'], ['harvest', 'evergreen'],
  ['highWall', 'restfulCamp'], ['herbalist', 'cleanBandage'], ['cleanBandage', 'heartyMeal'], ['heartyMeal', 'springWater'],
  ['springWater', 'fieldRemedy'], ['restfulCamp', 'hearthMeal'], ['hearthMeal', 'apothecaryLore'], ['apothecaryLore', 'wildRoots'],
  ['wildRoots', 'coldSpring'], ['coldSpring', 'trailTonic'], ['trailTonic', 'evergreen'], ['evergreen', 'stillwater'],
  ['wellKeeping', 'coalbed'], ['candlewick', 'coalbed'], ['firebrand', 'hotCoals'], ['furnace', 'furnaceLore'],
  ['deepWell', 'longWick'], ['stillwater', 'ashFuel'], ['bankedFlame', 'burningReed'], ['redAsh', 'kilncraft'],
  ['longWick', 'whiteFlame'], ['coalbed', 'bankedFlame'], ['bankedFlame', 'hotCoals'], ['hotCoals', 'furnaceLore'],
  ['furnaceLore', 'redAsh'], ['redAsh', 'longWick'], ['ashFuel', 'burningReed'], ['burningReed', 'bellows'],
  ['bellows', 'hotHearth'], ['hotHearth', 'kilncraft'], ['kilncraft', 'livingCoal'], ['livingCoal', 'whiteFlame'],
  ['whiteFlame', 'emberCache'],
  ['cutThrough', 'watchful'], ['finisher', 'quickstep'], ['hunterStep', 'grounded'], ['emberSight', 'nimble'],
  ['longWick', 'sureStrike'], ['edgeBinding', 'sharpEye'], ['temperedSteel', 'ranging'], ['watchful', 'cleanShot'],
  ['marksman', 'pinpoint'], ['grounded', 'closingShot'], ['closingShot', 'emberCache'], ['watchful', 'quickstep'],
  ['quickstep', 'marksman'], ['marksman', 'falconEye'], ['falconEye', 'grounded'], ['grounded', 'nimble'],
  ['nimble', 'sureStrike'], ['sharpEye', 'nimbleStep'], ['nimbleStep', 'ranging'], ['ranging', 'cleanShot'],
  ['cleanShot', 'highGround'], ['highGround', 'pinpoint'], ['pinpoint', 'threadNeedle'], ['threadNeedle', 'closingShot'],
]

export interface Character {
  name: string
  avatar: Avatar
  level: number
  xp: number
  learned: Skill[]
  equipped: Weapon
  ownedWeapons: Weapon[]
  ownedArmor: Armor[]
  spareWeapons: Partial<Record<Weapon, number>>
  spareArmor: Partial<Record<Armor, number>>
  stores: Partial<Record<TownId, StoreVisit>>
  armor: Armor
  upgrades: Record<Weapon, number>
  armorUpgrades: Record<Armor, number>
  materials: Record<Material, number>
  mapId: MapId
  lastTown: TownId
  dungeons: Partial<Record<DungeonId, DungeonVisit>>
  coins: number
  potions: Record<Potion, number>
  vitals: Vitals
  victories: number
  cleared: EncounterId[]
  checkpoint: Checkpoint
}

export function createCharacter(name: string, avatar: Avatar): Character {
  return { name: name.trim(), avatar, level: 1, xp: 0, learned: [], equipped: 'sword', ownedWeapons: [...startingWeapons], ownedArmor: [...startingArmor], armor: 'jerkin', upgrades: { ...startingUpgrades }, armorUpgrades: { ...startingArmorUpgrades }, materials: { ...startingMaterials }, mapId: 'ashford', lastTown: 'ashford', dungeons: {}, victories: 0, cleared: [], checkpoint: 'guild',
    coins: STARTING_COINS, potions: { ...startingPotions }, spareWeapons: {}, spareArmor: {}, stores: {},
    vitals: { health: baseStats.health, mana: baseStats.mana, at: Date.now() } }
}

export function stats(character: Character, weapon: Weapon = character.equipped) {
  const levelBonus = character.level - 1
  const result = { ...baseStats, health: baseStats.health + 2 * levelBonus, mana: baseStats.mana + Math.floor(levelBonus / 2),
    power: baseStats.power + Math.floor(levelBonus / 2), armor: baseStats.armor + Math.floor(levelBonus / 5) }
  const statNodes = character.learned.flatMap(skill => {
    const node = skills[skill]
    return 'stats' in node ? [node.stats] : []
  })
  const modifiers: Partial<Stats>[] = [weapons[weapon].stats, armors[character.armor].stats, { power: character.upgrades[weapon] * 2, armor: character.armorUpgrades[character.armor] }, ...statNodes]
  for (const modifier of modifiers) {
    for (const key of Object.keys(modifier) as (keyof Stats)[]) result[key] += modifier[key] ?? 0
  }
  result.critChance = Math.min(100, result.critChance)
  return result
}

export interface Vitals { health: number; mana: number; at: number }
export const recoveryRates = { field: { health: 20, mana: 16 }, settlement: { health: 5, mana: 4 } } as const

export function recoveryRate(checkpoint: Checkpoint) {
  return checkpoint === 'field' ? recoveryRates.field : recoveryRates.settlement
}

export function recoverVitals(character: Character, now = Date.now()): Vitals {
  const maximum = stats(character)
  const rate = recoveryRate(character.checkpoint)
  const at = Math.max(character.vitals.at, now)
  const seconds = (at - character.vitals.at) / 1000
  return { health: Math.min(maximum.health, character.vitals.health + seconds / rate.health), mana: Math.min(maximum.mana, character.vitals.mana + seconds / rate.mana), at }
}

export function carryVitals(previous: Character, next: Character, now = Date.now()): Character {
  const recovered = recoverVitals(previous, now)
  const maximum = stats(next)
  return { ...next, vitals: { ...recovered, health: Math.min(maximum.health, recovered.health), mana: Math.min(maximum.mana, recovered.mana) } }
}

export function potionDescription(id: Potion) {
  const effect: PotionEffect = potions[id].effect
  if ('full' in effect && effect.full) return 'Restore all ' + effect.kind + '.'
  if (!('turns' in effect)) return `Restore ${effect.amount} ${effect.kind === 'health' ? 'health' : 'mana'}.`
  return effect.kind === 'armor'
    ? `Gain ${effect.amount} armor for ${effect.turns} enemy turns, including this one.`
    : `Gain ${effect.amount} attack power for your next ${effect.turns} turns.`
}

export function drinkPotion(character: Character, id: Potion, now = Date.now()): Character {
  const effect: PotionEffect = potions[id].effect
  if (character.potions[id] === 0 || 'turns' in effect) return character
  const vitals = recoverVitals(character, now)
  const maximum = stats(character)[effect.kind]
  if (vitals[effect.kind] >= maximum) return character
  return { ...character, potions: { ...character.potions, [id]: character.potions[id] - 1 }, vitals: { ...vitals, [effect.kind]: effect.full ? maximum : Math.min(maximum, vitals[effect.kind] + effect.amount) } }
}

export function weaponSpell(weapon: Weapon) {
  const profile: WeaponDefinition = weapons[weapon]
  return profile.spell
}

export function actionName(character: Character, action: Action) {
  if (isPotion(action)) return potions[action].name
  return action === 'cast' ? weaponSpell(character.equipped)?.name ?? actions.cast.name : actions[action].name
}

export function isPotion(action: Action): action is Potion {
  return Object.prototype.hasOwnProperty.call(potions, action)
}

export function actionIcon(action: Action) {
  return isPotion(action) ? potions[action].icon : actions[action].icon
}

export function xpForLevel(level: number) {
  return Math.round(10 * 1.4 ** (level - 1))
}

export function isSkillReachable(learned: readonly Skill[], skill: Skill) {
  const owned = (id: SkillPoint) => id === 'start' || learned.includes(id)
  return skillLinks.some(([left, right]) => (left === skill && owned(right)) || (right === skill && owned(left)))
}

export function learnSkill(character: Character, skill: Skill): Character {
  if (character.learned.length >= character.level || character.learned.includes(skill) || !isSkillReachable(character.learned, skill)) return character
  return { ...character, learned: [...character.learned, skill] }
}

const upgradeMaterials: readonly Material[] = ['scrap', 'resin', 'slate', 'silver', 'glass', 'core']

export function gearRank(character: Character, item: GearItem) {
  return item.kind === 'weapon' ? character.upgrades[item.id] : character.armorUpgrades[item.id]
}

export function gearCount(character: Character, item: GearItem) {
  return item.kind === 'weapon'
    ? Number(character.ownedWeapons.includes(item.id)) + (character.spareWeapons[item.id] ?? 0)
    : Number(character.ownedArmor.includes(item.id)) + (character.spareArmor[item.id] ?? 0)
}

export function receiveGear(character: Character, item: GearItem): Character {
  if (item.kind === 'weapon') {
    if (!character.ownedWeapons.includes(item.id)) return { ...character, ownedWeapons: [...character.ownedWeapons, item.id] }
    return { ...character, spareWeapons: { ...character.spareWeapons, [item.id]: (character.spareWeapons[item.id] ?? 0) + 1 } }
  }
  if (!character.ownedArmor.includes(item.id)) return { ...character, ownedArmor: [...character.ownedArmor, item.id] }
  return { ...character, spareArmor: { ...character.spareArmor, [item.id]: (character.spareArmor[item.id] ?? 0) + 1 } }
}

export function gearQuality(item: GearItem) {
  return qualities[item.kind === 'weapon' ? weapons[item.id].quality : armors[item.id].quality]
}

export function upgradeCost(character: Character, item: GearItem) {
  const rank = gearRank(character, item)
  return rank < gearQuality(item).cap ? { id: upgradeMaterials[rank], count: rank ? 2 : 1 } : null
}

export function upgradeGear(character: Character, item: GearItem): Character {
  const owned = item.kind === 'weapon' ? character.ownedWeapons.includes(item.id) : character.ownedArmor.includes(item.id)
  const cost = upgradeCost(character, item)
  if (!owned || !cost || character.materials[cost.id] < cost.count) return character
  const materials = { ...character.materials, [cost.id]: character.materials[cost.id] - cost.count }
  const rank = gearRank(character, item) + 1
  return item.kind === 'weapon'
    ? { ...character, materials, upgrades: { ...character.upgrades, [item.id]: rank } }
    : { ...character, materials, armorUpgrades: { ...character.armorUpgrades, [item.id]: rank } }
}

export function claimEncounter(character: Character, encounter: Encounter, loot?: readonly LootItem[]): Character {
  if (character.cleared.includes(encounter.id)) return character
  let { level, xp } = character
  if (level < LEVEL_CAP) xp += encounterExperience(encounter)
  while (level < LEVEL_CAP && xp >= xpForLevel(level)) {
    xp -= xpForLevel(level)
    level++
  }
  let rewarded = character
  const potions = { ...character.potions }
  const materials = { ...character.materials }
  for (const { id, count } of encounterMaterials(encounter)) materials[id] += count
  for (const item of loot ?? rollEncounterLoot(encounter)) {
    if (item.kind === 'potion') potions[item.id]++
    else rewarded = receiveGear(rewarded, item)
  }
  return { ...rewarded, level, xp: level === LEVEL_CAP ? 0 : xp, materials, potions, coins: character.coins + encounterCoins(encounter),
    victories: character.victories + 1, cleared: [...character.cleared, encounter.id] }
}

const trollLoot = [
  { chance: .38, item: { kind: 'weapon', id: 'club' } },
  { chance: .18, item: { kind: 'armor', id: 'ironbark' } },
  { chance: .08, item: { kind: 'weapon', id: 'maul' } },
] as const

export function rollEncounterLoot(encounter: Encounter, random = Math.random): LootItem[] {
  const boss = encounter.bossReward
  const loot: LootItem[] = boss ? [boss.guaranteed] : []
  const gear = boss ? boss.bonus ?? [] : [...(encounter.gear ?? []), ...(encounter.enemy === 'troll' ? trollLoot : [])]
  for (const entry of gear) if (random() < entry.chance) loot.push(entry.item)
  if (boss) {
    const roll = random()
    if (roll < .005) loot.push({ kind: 'potion', id: 'perfectHealth' })
    else if (roll < .01) loot.push({ kind: 'potion', id: 'perfectMana' })
  }
  return loot
}

export function enemyIntent(enemy: Enemy, turn: number) {
  return enemy.moves[(turn - 1) % enemy.moves.length]
}

export interface BattleEntry {
  turn: number
  actor: 'scene' | 'player' | 'enemy' | 'effect'
  text: string
}

export interface BattleState {
  turn: number
  health: number
  mana: number
  potions: Record<Potion, number>
  buffs: Partial<Record<'armor' | 'power', { amount: number; turns: number }>>
  enemyHealth: number
  opened: boolean
  guardUsed: boolean
  blockedLast: boolean
  bashReady: number
  burn: number
  lastAction: Action | null
  outcome: 'victory' | 'defeat' | null
  log: BattleEntry[]
}

export function startBattle(character: Character, enemy: Enemy, now = Date.now()): BattleState {
  const { health, mana } = recoverVitals(character, now)
  return { turn: 1, health: Math.floor(health), mana: Math.floor(mana), potions: { ...character.potions }, buffs: {}, enemyHealth: enemy.health, opened: false, guardUsed: false, blockedLast: false, bashReady: 1, burn: 0, lastAction: null, outcome: null, log: [{ turn: 0, actor: 'scene', text: enemy.opening }] }
}

const learnedActions = ['brace', 'bash', 'mend', 'kindle', 'trip'] as const

export function availableActions(character: Character): Action[] {
  const weaponActions: Action[] = weaponSpell(character.equipped) ? ['strike', 'cast'] : ['strike']
  return [...weaponActions, ...learnedActions.filter(skill => character.learned.includes(skill)), ...potionIds.filter(id => character.potions[id] > 0)]
}

export function actionDetails(character: Character, battle: BattleState, action: Action) {
  const maximum = stats(character)
  const power = maximum.power + (battle.buffs.power?.amount ?? 0)
  if (isPotion(action)) {
    const effect: PotionEffect = potions[action].effect
    const held = battle.potions[action]
    const full = !('turns' in effect) && battle[effect.kind] >= maximum[effect.kind]
    return `${potionDescription(action)} ${held === 0 ? 'None left.' : full ? `Your ${effect.kind} is full.` : `${held} left. Uses your turn.`}`
  }
  if (action === 'strike') return `Deal ${power} damage.`
  if (action === 'cast') {
    const spell = weaponSpell(character.equipped)
    if (!spell) return 'Equip a staff or tome to cast.'
    return `Deal ${power + spell.bonus} damage for ${spell.cost} mana.${battle.mana < spell.cost ? ' You need more mana.' : ''}`
  }
  if (action === 'trip') return skills.trip.description
  if (action === 'mend' || action === 'kindle') return `${skills[action].description}${battle.mana < 3 ? ' You need more mana.' : ''}`
  if (weapons[character.equipped].style !== 'sword') return 'Equip Sword & Shield to use this skill.'
  if (action === 'brace') return skills.brace.description
  if (battle.turn < battle.bashReady) return `Ready in ${battle.bashReady - battle.turn} turn${battle.bashReady - battle.turn === 1 ? '' : 's'}.`
  return `Deal ${power + 2} damage. A previous block also weakens the enemy’s next hit.`
}

export function canUseAction(character: Character, battle: BattleState, action: Action) {
  if (battle.outcome || !availableActions(character).includes(action)) return false
  if (isPotion(action)) {
    const effect: PotionEffect = potions[action].effect
    return battle.potions[action] > 0 && ('turns' in effect || battle[effect.kind] < stats(character)[effect.kind])
  }
  if (action === 'strike' || action === 'trip') return true
  if (action === 'cast') return battle.mana >= (weaponSpell(character.equipped)?.cost ?? Infinity)
  if (action === 'mend' || action === 'kindle') return battle.mana >= 3
  return weapons[character.equipped].style === 'sword' && (action !== 'bash' || battle.turn >= battle.bashReady)
}

export function playTurn(character: Character, enemy: Enemy, battle: BattleState, action: Action, random = Math.random): BattleState {
  if (!canUseAction(character, battle, action)) return battle
  const { power, armor, critChance, critDamage, health, mana } = stats(character)
  const next: BattleState = { ...battle, lastAction: action, log: [...battle.log], buffs: { ...battle.buffs } }
  const learned = (id: Skill) => character.learned.includes(id)
  const note = (actor: BattleEntry['actor'], text: string) => next.log.push({ turn: battle.turn, actor, text })
  const potionEffect: PotionEffect | undefined = isPotion(action) ? potions[action].effect : undefined
  if (isPotion(action) && potionEffect) {
    next.potions = { ...battle.potions, [action]: battle.potions[action] - 1 }
    if ('turns' in potionEffect) {
      next.buffs[potionEffect.kind] = { amount: potionEffect.amount, turns: potionEffect.turns }
      note('player', `You drink ${potions[action].name} and gain ${potionEffect.amount} ${potionEffect.kind === 'power' ? 'attack power' : 'armor'}.`)
    } else {
      const maximum = potionEffect.kind === 'health' ? health : mana
      const restored = Math.min(potionEffect.full ? maximum : potionEffect.amount, maximum - battle[potionEffect.kind])
      next[potionEffect.kind] += restored
      note('player', `${potions[action].name} restores ${restored} ${potionEffect.kind}.`)
    }
  } else if (action === 'brace') {
    note('player', 'You raise your shield and brace.')
  } else if (action === 'mend') {
    const remedy = battle.health <= health / 2 && learned('fieldRemedy') ? 3 : 0
    const restored = Math.min(health - battle.health, 10 + (learned('fieldcraft') ? 4 : 0) + remedy)
    next.health += restored
    next.mana -= 3
    note('player', `Mend restores ${restored} health for 3 mana${remedy ? ' with Field Remedy' : ''}.`)
  } else if (action === 'kindle') {
    next.mana -= 3
    next.enemyHealth = Math.max(0, battle.enemyHealth - 4)
    next.burn = 2 + (learned('embers') ? 1 : 0)
    note('player', 'Kindle deals 4 damage and sets the enemy alight.')
  } else {
    const spell = action === 'cast' ? weaponSpell(character.equipped) : undefined
    const opening = !spell && !battle.opened && learned('steady') ? 3 : 0
    const momentum = action === 'strike' && battle.lastAction === 'strike' && learned('momentum') ? 2 : 0
    const bashBonus = action === 'bash' ? 2 + (battle.blockedLast && learned('counter') ? 4 : 0) : 0
    const critical = critChance > 0 && random() * 100 < critChance
    const measured = critical && action === 'strike' && learned('measuredBlow') ? 3 : 0
    const attackPower = power + (battle.buffs.power?.amount ?? 0)
    const damage = Math.round(((action === 'trip' ? Math.ceil(attackPower / 2) : attackPower) + opening + momentum + bashBonus + (spell?.bonus ?? 0)) * (critical ? critDamage / 100 : 1)) + measured
    next.enemyHealth = Math.max(0, battle.enemyHealth - damage)
    if (spell) next.mana -= spell.cost
    else next.opened = true
    note('player', `${actionName(character, action)} hits for ${damage} damage${critical ? ' (critical)' : ''}${opening ? ' with Steady Hands' : momentum ? ' with Momentum' : ''}.`)
    if (measured) note('effect', `Measured Blow adds ${measured} damage to the critical hit.`)
    if (action === 'bash') next.bashReady = battle.turn + 3
  }
  if (next.enemyHealth > 0 && next.burn) {
    const banked = learned('bankedFlame')
    const damage = banked ? 4 : 3
    next.enemyHealth = Math.max(0, next.enemyHealth - damage)
    next.burn--
    note('effect', `${enemy.name} takes ${damage} burn damage${banked ? ' with Banked Flame' : ''}.`)
  }
  if (next.enemyHealth === 0) {
    next.outcome = 'victory'
    note('scene', enemy.victory)
  } else {
    const intent = enemyIntent(enemy, battle.turn)
    next.blockedLast = action === 'brace' && intent.damage > 0
    if (!intent.damage) {
      note('enemy', `${enemy.name} holds back.`)
    } else if (next.blockedLast) {
      note('effect', `Brace blocks ${enemy.name}’s ${intent.name.toLowerCase()}.`)
    } else {
      const firstHeavy = intent.heavy && !battle.guardUsed
      const guarded = firstHeavy && learned('guard')
      const watch = firstHeavy && learned('keepWatch')
      const quickstep = action === 'trip' && intent.heavy && learned('quickstep')
      const stagger = action === 'trip' ? 4 + (learned('footwork') ? 2 : 0) : action === 'bash' && battle.blockedLast ? 4 : 0
      const reduction = (guarded ? 3 : 0) + (watch ? 2 : 0) + (quickstep ? 3 : 0)
      const damage = Math.max(1, intent.damage - armor - (next.buffs.armor?.amount ?? 0) - reduction - stagger)
      next.health = Math.max(0, next.health - damage)
      next.guardUsed ||= Boolean(guarded || watch)
      const defenses = [guarded && 'Guard Training', watch && 'Keep Watch', quickstep && 'Quickstep'].filter(Boolean).join(' and ')
      note('enemy', `${intent.name} hits you for ${damage} damage${defenses ? ` after ${defenses}` : stagger ? ' after staggering the enemy' : ''}.`)
      if (next.health === 0) next.outcome = 'defeat'
    }
  }
  for (const kind of ['armor', 'power'] as const) {
    const buff = next.buffs[kind]
    if (!buff || (kind === 'power' && potionEffect?.kind === 'power')) continue
    if (buff.turns > 1) next.buffs[kind] = { ...buff, turns: buff.turns - 1 }
    else delete next.buffs[kind]
  }
  next.turn++
  next.log = next.log.slice(-80)
  return next
}
