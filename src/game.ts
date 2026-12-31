export const TOWN_NAME = 'Ashford'
export const FIELD_NAME = 'North Road'
export const LEVEL_CAP = 99

export const locations = { guild: 'Ashford Guild Hall', town: TOWN_NAME, field: FIELD_NAME } as const
export type Checkpoint = keyof typeof locations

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

interface WeaponDefinition {
  name: string
  icon: 'sword' | 'axe' | 'spear' | 'bow' | 'staff' | 'tome' | 'club'
  description: string
  stats: Partial<Stats>
  spell?: { name: string; cost: number; bonus: number }
}

export const weapons = {
  sword: { name: 'Sword & Shield', icon: 'sword', stats: { power: 5, armor: 2 }, description: 'Shield protection and access to shield skills.' },
  axe: { name: 'Battle Axe', icon: 'axe', stats: { power: 7, critChance: 5, critDamage: 25 }, description: 'Heavy hits and stronger critical strikes.' },
  spear: { name: 'Two-handed Spear', icon: 'spear', stats: { power: 8 }, description: 'Reach and high damage on each Strike.' },
  bow: { name: 'Hunting Bow', icon: 'bow', stats: { power: 6, critChance: 15 }, description: 'A ranged weapon with a higher critical chance.' },
  staff: { name: 'Ashwood Staff', icon: 'staff', stats: { power: 4, mana: 4 }, description: 'Stores extra mana and casts Ember Bolt.', spell: { name: 'Ember Bolt', cost: 3, bonus: 5 } },
  tome: { name: 'Sorcerer’s Tome', icon: 'tome', stats: { power: 3, mana: 6 }, description: 'A spellbook with a deeper mana pool and a costly burst.', spell: { name: 'Runic Burst', cost: 5, bonus: 8 } },
  club: { name: 'Mosswood Club', icon: 'club', stats: { power: 10 }, description: 'The Moss Troll’s club. A heavy two-handed weapon.' },
  maul: { name: 'Knotwood Maul', icon: 'club', stats: { power: 11, critDamage: 25 }, description: 'A stone-bound maul from the troll’s hoard.' },
} as const satisfies Record<string, WeaponDefinition>

export type Weapon = keyof typeof weapons
export const weaponIds = Object.keys(weapons) as Weapon[]
export const startingWeapons: Weapon[] = ['sword', 'axe', 'spear', 'bow', 'staff', 'tome']
export const startingUpgrades: Record<Weapon, 0 | 1> = { sword: 0, axe: 0, spear: 0, bow: 0, staff: 0, tome: 0, club: 0, maul: 0 }
export const armors = {
  jerkin: { name: 'Leather Jerkin', stats: { armor: 1 }, description: '+1 Armor' },
  coat: { name: 'Padded Coat', stats: { health: 4 }, description: '+4 Max Health' },
  ironbark: { name: 'Ironbark Coat', stats: { health: 6, armor: 1 }, description: '+6 Max Health · +1 Armor' },
} as const satisfies Record<string, { name: string; stats: Partial<Stats>; description: string }>

export type Armor = keyof typeof armors
export const armorIds = Object.keys(armors) as Armor[]
export const startingArmor: Armor[] = ['jerkin', 'coat']
export type LootItem = { kind: 'weapon'; id: Weapon } | { kind: 'armor'; id: Armor }

type PotionEffect = { kind: 'health' | 'mana'; amount: number } | { kind: 'armor' | 'power'; amount: number; turns: number }
interface PotionDefinition {
  name: string
  price: number
  icon: 'healthPotion' | 'manaPotion' | 'armorPotion' | 'powerPotion'
  effect: PotionEffect
}

export const potions = {
  smallHealth: { name: 'Minor Health Potion', price: 2, icon: 'healthPotion', effect: { kind: 'health', amount: 8 } },
  largeHealth: { name: 'Greater Health Potion', price: 5, icon: 'healthPotion', effect: { kind: 'health', amount: 18 } },
  smallMana: { name: 'Minor Mana Potion', price: 2, icon: 'manaPotion', effect: { kind: 'mana', amount: 4 } },
  largeMana: { name: 'Greater Mana Potion', price: 5, icon: 'manaPotion', effect: { kind: 'mana', amount: 9 } },
  ironhideTonic: { name: 'Ironhide Draught', price: 4, icon: 'armorPotion', effect: { kind: 'armor', amount: 3, turns: 3 } },
  battleTonic: { name: 'Battle Draught', price: 4, icon: 'powerPotion', effect: { kind: 'power', amount: 3, turns: 3 } },
} as const satisfies Record<string, PotionDefinition>

export type Potion = keyof typeof potions
export const potionIds = Object.keys(potions) as Potion[]
export const startingPotions: Record<Potion, number> = { smallHealth: 1, largeHealth: 0, smallMana: 1, largeMana: 0, ironhideTonic: 0, battleTonic: 0 }
export const STARTING_COINS = 4

export interface PotionVendor { name: string; greeting: string; stock: readonly Potion[] }
export const ashfordApothecary: PotionVendor = {
  name: 'Apothecary Tansy', greeting: '“Mend up before the next fight. The little bottles are enough to start.”', stock: potionIds,
}

export type InventoryItem = LootItem | { kind: 'material'; id: 'scrap' } | { kind: 'potion'; id: Potion }

export function lootDetails(item: LootItem) {
  return item.kind === 'weapon' ? weapons[item.id] : { ...armors[item.id], icon: 'shield' as const }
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
} as const

export type Skill = keyof typeof skills
export type SkillPoint = Skill | 'start'

export const skillLinks: readonly (readonly [SkillPoint, SkillPoint])[] = [
  ['start', 'vigor'], ['start', 'guard'], ['start', 'plating'], ['start', 'steady'], ['start', 'focus'], ['start', 'force'], ['start', 'precision'],
  ['guard', 'brace'], ['plating', 'brace'], ['plating', 'ironhide'], ['brace', 'counter'], ['ironhide', 'counter'], ['counter', 'bash'], ['steady', 'bash'], ['steady', 'momentum'], ['force', 'momentum'], ['force', 'edge'], ['momentum', 'edge'], ['edge', 'bash'],
  ['vigor', 'mend'], ['vigor', 'hardiness'], ['mend', 'fieldcraft'], ['hardiness', 'fieldcraft'], ['fieldcraft', 'reserve'], ['reserve', 'focus'], ['reserve', 'embers'], ['focus', 'kindle'], ['kindle', 'embers'], ['embers', 'spark'], ['spark', 'aim'],
  ['precision', 'trip'], ['precision', 'severity'], ['severity', 'aim'], ['trip', 'footwork'], ['footwork', 'aim'], ['footwork', 'mend'],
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
  armor: Armor
  upgrades: Record<Weapon, 0 | 1>
  scrap: number
  coins: number
  potions: Record<Potion, number>
  vitals: Vitals
  victories: number
  cleared: EncounterId[]
  checkpoint: Checkpoint
}

export function createCharacter(name: string, avatar: Avatar): Character {
  return { name: name.trim(), avatar, level: 1, xp: 0, learned: [], equipped: 'sword', ownedWeapons: [...startingWeapons], ownedArmor: [...startingArmor], armor: 'jerkin', upgrades: { ...startingUpgrades }, scrap: 0, victories: 0, cleared: [], checkpoint: 'guild',
    coins: STARTING_COINS, potions: { ...startingPotions }, vitals: { health: baseStats.health, mana: baseStats.mana, at: Date.now() } }
}

export function stats(character: Character, weapon: Weapon = character.equipped) {
  const result = { ...baseStats }
  const statNodes = character.learned.flatMap(skill => {
    const node = skills[skill]
    return 'stats' in node ? [node.stats] : []
  })
  const modifiers: Partial<Stats>[] = [weapons[weapon].stats, armors[character.armor].stats, { power: character.upgrades[weapon] * 2 }, ...statNodes]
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
  if (!('turns' in effect)) return `Restore ${effect.amount} ${effect.kind === 'health' ? 'health' : 'mana'}.`
  return effect.kind === 'armor'
    ? `Gain ${effect.amount} armor for ${effect.turns} enemy turns, including this one.`
    : `Gain ${effect.amount} attack power for your next ${effect.turns} turns.`
}

export function buyPotion(character: Character, vendor: PotionVendor, id: Potion): Character {
  const { price } = potions[id]
  if (!vendor.stock.includes(id) || character.coins < price) return character
  return { ...character, coins: character.coins - price, potions: { ...character.potions, [id]: character.potions[id] + 1 } }
}

export function drinkPotion(character: Character, id: Potion, now = Date.now()): Character {
  const effect: PotionEffect = potions[id].effect
  if (character.potions[id] === 0 || 'turns' in effect) return character
  const vitals = recoverVitals(character, now)
  const maximum = stats(character)[effect.kind]
  if (vitals[effect.kind] >= maximum) return character
  return { ...character, potions: { ...character.potions, [id]: character.potions[id] - 1 }, vitals: { ...vitals, [effect.kind]: Math.min(maximum, vitals[effect.kind] + effect.amount) } }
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

export function enemyExperience(level: number) {
  return Math.max(level, Math.floor(1.38 ** (level - 1)))
}

export function isSkillReachable(learned: readonly Skill[], skill: Skill) {
  const owned = (id: SkillPoint) => id === 'start' || learned.includes(id)
  return skillLinks.some(([left, right]) => (left === skill && owned(right)) || (right === skill && owned(left)))
}

export function learnSkill(character: Character, skill: Skill): Character {
  if (character.learned.length >= character.level || character.learned.includes(skill) || !isSkillReachable(character.learned, skill)) return character
  return { ...character, learned: [...character.learned, skill] }
}

export function upgradeWeapon(character: Character): Character {
  if (character.scrap < 1 || character.upgrades[character.equipped] !== 0) return character
  return { ...character, scrap: character.scrap - 1, upgrades: { ...character.upgrades, [character.equipped]: 1 } }
}

export function claimEncounter(character: Character, encounter: Encounter, loot?: readonly LootItem[]): Character {
  if (character.cleared.includes(encounter.id)) return character
  const enemy = enemies[encounter.enemy]
  let { level, xp } = character
  if (level < LEVEL_CAP) xp += encounterExperience(encounter)
  while (level < LEVEL_CAP && xp >= xpForLevel(level)) {
    xp -= xpForLevel(level)
    level++
  }
  const ownedWeapons = new Set(character.ownedWeapons)
  const ownedArmor = new Set(character.ownedArmor)
  for (const item of loot ?? rollEncounterLoot(encounter)) {
    if (item.kind === 'weapon') ownedWeapons.add(item.id)
    else ownedArmor.add(item.id)
  }
  return { ...character, level, xp: level === LEVEL_CAP ? 0 : xp, scrap: character.scrap + enemy.scrap, coins: character.coins + encounterCoins(encounter), victories: character.victories + 1, checkpoint: 'field', cleared: [...character.cleared, encounter.id], ownedWeapons: [...ownedWeapons], ownedArmor: [...ownedArmor] }
}

type EnemyMove = { name: string; damage: number; heavy?: boolean }
export type EnemyId = 'goblin' | 'troll'
export interface Enemy {
  id: EnemyId
  name: string
  place: string
  level: number
  health: number
  scrap: number
  opening: string
  victory: string
  moves: readonly EnemyMove[]
}

export const enemies = {
  goblin: {
    id: 'goblin', name: 'Roadside Goblin', place: 'The Hedgerow', level: 1, health: 14, scrap: 1,
    opening: 'A goblin rushes into your path.', victory: 'The goblin falls. This stretch of road is clear.',
    moves: [{ name: 'Spear jab', damage: 5 }, { name: 'Hasty feint', damage: 0 }],
  },
  troll: {
    id: 'troll', name: 'Moss Troll', place: 'The Ruined Arch', level: 5, health: 48, scrap: 1,
    opening: 'The moss troll lumbers into the clearing.', victory: 'The troll drops its club. The road is clear.',
    moves: [{ name: 'Heavy swing', damage: 11, heavy: true }, { name: 'Club swipe', damage: 8 }, { name: 'Recover', damage: 0 }],
  },
} as const satisfies Record<EnemyId, Enemy>

interface EncounterPlacement { id: string; enemy: EnemyId; place: string; x: number; y: number; level: number; coins?: number }
interface BossReward { xp: number; coins: number; guaranteed: LootItem; bonus: readonly { chance: number; item: LootItem }[] }
type EncounterDefinition = EncounterPlacement & { bossReward?: BossReward }

export const northRoad = {
  name: FIELD_NAME,
  encounters: [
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
    { id: 'ruined-arch', enemy: 'troll', place: 'The Ruined Arch', x: 81, y: 39, level: 5, bossReward: {
      xp: 5, coins: 6, guaranteed: { kind: 'weapon', id: 'club' }, bonus: [
        { chance: .10, item: { kind: 'weapon', id: 'maul' } },
        { chance: .30, item: { kind: 'armor', id: 'ironbark' } },
      ],
    } },
  ],
} as const satisfies { name: string; encounters: readonly EncounterDefinition[] }

export type Encounter = typeof northRoad.encounters[number]
export type EncounterId = Encounter['id']

export function recommendedFieldLevels(encounters: readonly EncounterDefinition[]) {
  const levels = encounters.filter(encounter => !encounter.bossReward).map(encounter => encounter.level)
  return levels.length ? [Math.min(...levels), Math.max(...levels)] as const : null
}

export function encounterEnemy(encounter: EncounterDefinition): Enemy {
  const base: Enemy = enemies[encounter.enemy]
  const extra = encounter.level - base.level
  return { ...base, level: encounter.level, health: base.health + 4 * extra,
    moves: base.moves.map(move => move.damage > 0 ? { ...move, damage: move.damage + extra } : move) }
}

export function encounterExperience(encounter: EncounterDefinition) {
  return encounter.bossReward?.xp ?? enemyExperience(encounter.level)
}

export function encounterCoins(encounter: EncounterDefinition) {
  return encounter.bossReward?.coins ?? encounter.coins ?? Math.min(3, encounter.level)
}

export function rollEncounterLoot(encounter: EncounterDefinition, random = Math.random): LootItem[] {
  if (!encounter.bossReward) return []
  const { guaranteed, bonus } = encounter.bossReward
  const roll = random()
  let threshold = 0
  for (const entry of bonus) {
    threshold += entry.chance
    if (roll < threshold) return [guaranteed, entry.item]
  }
  return [guaranteed]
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
  if (character.equipped !== 'sword') return 'Equip Sword & Shield to use this skill.'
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
  return character.equipped === 'sword' && (action !== 'bash' || battle.turn >= battle.bashReady)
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
      const restored = Math.min(potionEffect.amount, maximum - battle[potionEffect.kind])
      next[potionEffect.kind] += restored
      note('player', `${potions[action].name} restores ${restored} ${potionEffect.kind}.`)
    }
  } else if (action === 'brace') {
    note('player', 'You raise your shield and brace.')
  } else if (action === 'mend') {
    const restored = Math.min(health - battle.health, 10 + (learned('fieldcraft') ? 4 : 0))
    next.health += restored
    next.mana -= 3
    note('player', `Mend restores ${restored} health for 3 mana.`)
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
    const attackPower = power + (battle.buffs.power?.amount ?? 0)
    const damage = Math.round(((action === 'trip' ? Math.ceil(attackPower / 2) : attackPower) + opening + momentum + bashBonus + (spell?.bonus ?? 0)) * (critical ? critDamage / 100 : 1))
    next.enemyHealth = Math.max(0, battle.enemyHealth - damage)
    if (spell) next.mana -= spell.cost
    else next.opened = true
    note('player', `${actionName(character, action)} hits for ${damage} damage${critical ? ' (critical)' : ''}${opening ? ' with Steady Hands' : momentum ? ' with Momentum' : ''}.`)
    if (action === 'bash') next.bashReady = battle.turn + 3
  }
  if (next.enemyHealth > 0 && next.burn) {
    next.enemyHealth = Math.max(0, next.enemyHealth - 3)
    next.burn--
    note('effect', `${enemy.name} takes 3 burn damage.`)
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
      const guarded = intent.heavy === true && !battle.guardUsed && learned('guard')
      const stagger = action === 'trip' ? 4 + (learned('footwork') ? 2 : 0) : action === 'bash' && battle.blockedLast ? 4 : 0
      const damage = Math.max(1, intent.damage - armor - (next.buffs.armor?.amount ?? 0) - (guarded ? 3 : 0) - stagger)
      next.health = Math.max(0, next.health - damage)
      next.guardUsed ||= guarded
      note('enemy', `${intent.name} hits you for ${damage} damage${guarded ? ' after Guard Training' : stagger ? ' after staggering the enemy' : ''}.`)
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
