export const CAMP_NAME = 'Roadside Camp'
export const LEVEL_CAP = 99
export const XP_PER_HUNT = 40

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

export const weapons = {
  sword: { name: 'Sword & Shield', power: 8, armor: 3, icon: 'sword', description: 'Shield protection and access to shield skills.' },
  spear: { name: 'Two-handed Spear', power: 11, armor: 1, icon: 'spear', description: 'Reach and higher damage on each Strike.' },
} as const

export type Weapon = keyof typeof weapons
export type Action = 'strike' | 'brace' | 'bash'

export const actions = {
  strike: { name: 'Strike', icon: 'sword' },
  brace: { name: 'Brace', icon: 'shield' },
  bash: { name: 'Shield Bash', icon: 'bash' },
} as const

export const skills = {
  guard: { name: 'Guard Training', type: 'Passive', requires: null, description: 'Reduce the first unblocked heavy attack in each hunt by 3 damage.' },
  steady: { name: 'Steady Hands', type: 'Passive', requires: null, description: 'Your opening weapon hit in each hunt deals 3 extra damage.' },
  brace: { name: 'Brace', type: 'Active', requires: 'guard', description: 'Block the next hit before your next turn. Requires a shield.' },
  bash: { name: 'Shield Bash', type: 'Active', requires: 'steady', description: 'Hit for 2 extra damage. After blocking, weaken the troll’s next hit. Requires a shield.' },
} as const

export type Skill = keyof typeof skills

export interface Character {
  name: string
  avatar: Avatar
  level: number
  xp: number
  learned: Skill[]
  equipped: Weapon
  upgrades: Record<Weapon, 0 | 1>
  scrap: number
  victories: number
  checkpoint: 'camp'
}

export function createCharacter(name: string, avatar: Avatar): Character {
  return { name: name.trim(), avatar, level: 1, xp: 0, learned: [], equipped: 'sword', upgrades: { sword: 0, spear: 0 }, scrap: 0, victories: 0, checkpoint: 'camp' }
}

export function stats(character: Character, weapon: Weapon = character.equipped) {
  return { health: 32, power: weapons[weapon].power + character.upgrades[weapon] * 2, armor: weapons[weapon].armor }
}

export function xpForLevel(level: number) {
  return XP_PER_HUNT * level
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

export function claimHunt(character: Character): Character {
  let { level, xp } = character
  if (level < LEVEL_CAP) xp += XP_PER_HUNT
  while (level < LEVEL_CAP && xp >= xpForLevel(level)) {
    xp -= xpForLevel(level)
    level++
  }
  return { ...character, level, xp: level === LEVEL_CAP ? 0 : xp, scrap: character.scrap + 1, victories: character.victories + 1 }
}

const trollMoves = [
  { name: 'Heavy swing', damage: 10, description: 'The troll raises its club.' },
  { name: 'Club swipe', damage: 7, description: 'The troll pulls its club to the side.' },
  { name: 'Recover', damage: 0, description: 'The troll stops to catch its breath.' },
] as const

export function trollIntent(turn: number) {
  return trollMoves[(turn - 1) % trollMoves.length]
}

export interface BattleState {
  turn: number
  health: number
  trollHealth: number
  opened: boolean
  guardUsed: boolean
  blockedLast: boolean
  bashReady: number
  outcome: 'victory' | 'defeat' | null
  log: string[]
}

export const TROLL_HEALTH = 40

export function startBattle(character: Character): BattleState {
  return { turn: 1, health: stats(character).health, trollHealth: TROLL_HEALTH, opened: false, guardUsed: false, blockedLast: false, bashReady: 1, outcome: null, log: ['The moss troll lumbers into the clearing.'] }
}

export function availableActions(character: Character): Action[] {
  return ['strike', ...character.learned.filter((skill): skill is 'brace' | 'bash' => skill === 'brace' || skill === 'bash')]
}

export function actionDetails(character: Character, battle: BattleState, action: Action) {
  const { power } = stats(character)
  if (action === 'strike') return `Deal ${power} damage with your equipped weapon.`
  if (character.equipped !== 'sword') return 'Equip Sword & Shield at camp to use this skill.'
  if (action === 'brace') return skills.brace.description
  if (battle.turn < battle.bashReady) return `Ready in ${battle.bashReady - battle.turn} turn${battle.bashReady - battle.turn === 1 ? '' : 's'}.`
  return `Deal ${power + 2} damage. A previous block also weakens the troll’s next hit.`
}

export function canUseAction(character: Character, battle: BattleState, action: Action) {
  return !battle.outcome && availableActions(character).includes(action)
    && (action === 'strike' || character.equipped === 'sword') && (action !== 'bash' || battle.turn >= battle.bashReady)
}

export function playTurn(character: Character, battle: BattleState, action: Action): BattleState {
  if (!canUseAction(character, battle, action)) return battle
  const { power, armor } = stats(character)
  const next: BattleState = { ...battle, log: [] }
  if (action === 'brace') {
    next.log.push('You raise your shield and brace.')
  } else {
    const bonus = !battle.opened && character.learned.includes('steady') ? 3 : 0
    const damage = power + bonus + (action === 'bash' ? 2 : 0)
    next.trollHealth = Math.max(0, battle.trollHealth - damage)
    next.opened = true
    next.log.push(`${actions[action].name} hits for ${damage} damage${bonus ? ' with Steady Hands' : ''}.`)
    if (action === 'bash') next.bashReady = battle.turn + 3
  }
  if (next.trollHealth === 0) {
    next.outcome = 'victory'
    next.log.push('The troll drops its club. The road is clear.')
  } else {
    const intent = trollIntent(battle.turn)
    next.blockedLast = action === 'brace' && intent.damage > 0
    if (!intent.damage) {
      next.log.push('The troll catches its breath.')
    } else if (next.blockedLast) {
      next.log.push(`Brace blocks the troll’s ${intent.name.toLowerCase()}.`)
    } else {
      const guarded = battle.turn % 3 === 1 && !battle.guardUsed && character.learned.includes('guard')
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
