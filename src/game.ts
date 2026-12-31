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
  icon: 'sword' | 'axe' | 'spear' | 'bow' | 'staff' | 'tome'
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
} as const satisfies Record<string, WeaponDefinition>

export type Weapon = keyof typeof weapons
export const weaponIds = Object.keys(weapons) as Weapon[]
export const startingUpgrades: Record<Weapon, 0 | 1> = { sword: 0, axe: 0, spear: 0, bow: 0, staff: 0, tome: 0 }
export const armors = {
  jerkin: { name: 'Leather Jerkin', stats: { armor: 1 }, description: '+1 Armor' },
  coat: { name: 'Padded Coat', stats: { health: 4 }, description: '+4 Max Health' },
} as const satisfies Record<string, { name: string; stats: Partial<Stats>; description: string }>

export type Armor = keyof typeof armors
export const armorIds = Object.keys(armors) as Armor[]
export type Action = 'strike' | 'brace' | 'bash' | 'cast'

export const actions = {
  strike: { name: 'Strike', icon: 'sword' },
  brace: { name: 'Brace', icon: 'shield' },
  bash: { name: 'Shield Bash', icon: 'bash' },
  cast: { name: 'Cast', icon: 'spell' },
} as const

export const skills = {
  guard: { name: 'Guard Training', type: 'Passive', requires: null, description: 'Reduce the first unblocked heavy attack in each hunt by 3 damage.' },
  steady: { name: 'Steady Hands', type: 'Passive', requires: null, description: 'Your opening weapon hit in each hunt deals 3 extra damage.' },
  brace: { name: 'Brace', type: 'Active', requires: 'guard', description: 'Block the next hit before your next turn. Requires a shield.' },
  bash: { name: 'Shield Bash', type: 'Active', requires: 'steady', description: 'Hit for 2 extra damage. After blocking, weaken the troll’s next hit. Requires a shield.' },
  vigor: { name: 'Vigor', type: 'Stat', requires: null, description: '+4 Max Health', stats: { health: 4 } },
  focus: { name: 'Focus', type: 'Stat', requires: null, description: '+4 Max Mana', stats: { mana: 4 } },
  plating: { name: 'Resilience', type: 'Stat', requires: null, description: '+1 Armor', stats: { armor: 1 } },
  force: { name: 'Force', type: 'Stat', requires: null, description: '+1 Attack Power', stats: { power: 1 } },
  precision: { name: 'Precision', type: 'Stat', requires: null, description: '+5 percentage points to critical chance', stats: { critChance: 5 } },
  severity: { name: 'Severity', type: 'Stat', requires: null, description: '+15 percentage points to critical damage', stats: { critDamage: 15 } },
} as const

export type Skill = keyof typeof skills

export interface Character {
  name: string
  avatar: Avatar
  level: number
  xp: number
  learned: Skill[]
  equipped: Weapon
  armor: Armor
  upgrades: Record<Weapon, 0 | 1>
  scrap: number
  victories: number
  checkpoint: Checkpoint
}

export function createCharacter(name: string, avatar: Avatar): Character {
  return { name: name.trim(), avatar, level: 1, xp: 0, learned: [], equipped: 'sword', armor: 'jerkin', upgrades: { ...startingUpgrades }, scrap: 0, victories: 0, checkpoint: 'guild' }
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

export function weaponSpell(weapon: Weapon) {
  const profile: WeaponDefinition = weapons[weapon]
  return profile.spell
}

export function actionName(character: Character, action: Action) {
  return action === 'cast' ? weaponSpell(character.equipped)?.name ?? actions.cast.name : actions[action].name
}

export function xpForLevel(level: number) {
  return Math.round(10 * 1.4 ** (level - 1))
}

export function enemyExperience(level: number) {
  return Math.floor(1.38 ** (level - 1))
}

export function learnSkill(character: Character, skill: Skill): Character {
  const prerequisite = skills[skill].requires
  if (character.learned.length >= character.level || character.learned.includes(skill) || (prerequisite && !character.learned.includes(prerequisite))) return character
  return { ...character, learned: [...character.learned, skill] }
}

export function upgradeWeapon(character: Character): Character {
  if (character.scrap < 1 || character.upgrades[character.equipped] !== 0) return character
  return { ...character, scrap: character.scrap - 1, upgrades: { ...character.upgrades, [character.equipped]: 1 } }
}

export function claimHunt(character: Character, enemy: Enemy): Character {
  let { level, xp } = character
  if (level < LEVEL_CAP) xp += enemyExperience(enemy.level)
  while (level < LEVEL_CAP && xp >= xpForLevel(level)) {
    xp -= xpForLevel(level)
    level++
  }
  return { ...character, level, xp: level === LEVEL_CAP ? 0 : xp, scrap: character.scrap + enemy.scrap, victories: character.victories + 1, checkpoint: 'field' }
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
    opening: 'A goblin darts out from the hedgerow.', victory: 'The goblin scampers back into the hedge.',
    moves: [{ name: 'Spear jab', damage: 5 }, { name: 'Hasty feint', damage: 0 }],
  },
  troll: {
    id: 'troll', name: 'Moss Troll', place: 'The Ruined Arch', level: 1, health: 40, scrap: 1,
    opening: 'The moss troll lumbers into the clearing.', victory: 'The troll drops its club. The road is clear.',
    moves: [{ name: 'Heavy swing', damage: 10, heavy: true }, { name: 'Club swipe', damage: 7 }, { name: 'Recover', damage: 0 }],
  },
} as const satisfies Record<EnemyId, Enemy>

export const northRoad = { name: FIELD_NAME, levelRange: [1, 1] as const, encounters: ['goblin', 'troll'] as const }

export function enemyIntent(enemy: Enemy, turn: number) {
  return enemy.moves[(turn - 1) % enemy.moves.length]
}

export interface BattleState {
  turn: number
  health: number
  mana: number
  enemyHealth: number
  opened: boolean
  guardUsed: boolean
  blockedLast: boolean
  bashReady: number
  outcome: 'victory' | 'defeat' | null
  log: string[]
}

export function startBattle(character: Character, enemy: Enemy): BattleState {
  const { health, mana } = stats(character)
  return { turn: 1, health, mana, enemyHealth: enemy.health, opened: false, guardUsed: false, blockedLast: false, bashReady: 1, outcome: null, log: [enemy.opening] }
}

export function availableActions(character: Character): Action[] {
  const weaponActions: Action[] = weaponSpell(character.equipped) ? ['strike', 'cast'] : ['strike']
  return [...weaponActions, ...character.learned.filter((skill): skill is 'brace' | 'bash' => skill === 'brace' || skill === 'bash')]
}

export function actionDetails(character: Character, battle: BattleState, action: Action) {
  const { power } = stats(character)
  if (action === 'strike') return `Deal ${power} damage.`
  if (action === 'cast') {
    const spell = weaponSpell(character.equipped)
    if (!spell) return 'Equip a staff or tome to cast.'
    return `Deal ${power + spell.bonus} damage for ${spell.cost} mana.${battle.mana < spell.cost ? ' You need more mana.' : ''}`
  }
  if (character.equipped !== 'sword') return 'Equip Sword & Shield at camp to use this skill.'
  if (action === 'brace') return skills.brace.description
  if (battle.turn < battle.bashReady) return `Ready in ${battle.bashReady - battle.turn} turn${battle.bashReady - battle.turn === 1 ? '' : 's'}.`
  return `Deal ${power + 2} damage. A previous block also weakens the troll’s next hit.`
}

export function canUseAction(character: Character, battle: BattleState, action: Action) {
  if (battle.outcome || !availableActions(character).includes(action)) return false
  if (action === 'strike') return true
  if (action === 'cast') return battle.mana >= (weaponSpell(character.equipped)?.cost ?? Infinity)
  return character.equipped === 'sword' && (action !== 'bash' || battle.turn >= battle.bashReady)
}

export function playTurn(character: Character, enemy: Enemy, battle: BattleState, action: Action, random = Math.random): BattleState {
  if (!canUseAction(character, battle, action)) return battle
  const { power, armor, critChance, critDamage } = stats(character)
  const next: BattleState = { ...battle, log: [] }
  if (action === 'brace') {
    next.log.push('You raise your shield and brace.')
  } else {
    const spell = action === 'cast' ? weaponSpell(character.equipped) : undefined
    const bonus = !spell && !battle.opened && character.learned.includes('steady') ? 3 : 0
    const critical = critChance > 0 && random() * 100 < critChance
    const damage = Math.round((power + bonus + (action === 'bash' ? 2 : 0) + (spell?.bonus ?? 0)) * (critical ? critDamage / 100 : 1))
    next.enemyHealth = Math.max(0, battle.enemyHealth - damage)
    if (spell) next.mana -= spell.cost
    else next.opened = true
    next.log.push(`${actionName(character, action)} hits for ${damage} damage${critical ? ' (critical)' : ''}${bonus ? ' with Steady Hands' : ''}.`)
    if (action === 'bash') next.bashReady = battle.turn + 3
  }
  if (next.enemyHealth === 0) {
    next.outcome = 'victory'
    next.log.push(enemy.victory)
  } else {
    const intent = enemyIntent(enemy, battle.turn)
    next.blockedLast = action === 'brace' && intent.damage > 0
    if (!intent.damage) {
      next.log.push(`${enemy.name} holds back.`)
    } else if (next.blockedLast) {
      next.log.push(`Brace blocks ${enemy.name}’s ${intent.name.toLowerCase()}.`)
    } else {
      const guarded = intent.heavy === true && !battle.guardUsed && character.learned.includes('guard')
      const weakened = action === 'bash' && battle.blockedLast
      const damage = Math.max(1, intent.damage - armor - (guarded ? 3 : 0) - (weakened ? 4 : 0))
      next.health = Math.max(0, battle.health - damage)
      next.guardUsed ||= guarded
      next.log.push(`${intent.name} hits you for ${damage} damage${guarded ? ' after Guard Training' : weakened ? ' after your shield counter' : ''}.`)
      if (next.health === 0) next.outcome = 'defeat'
    }
  }
  next.turn++
  next.log = [...battle.log, ...next.log].slice(-20)
  return next
}
