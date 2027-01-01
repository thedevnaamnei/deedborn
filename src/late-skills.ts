import type { Stats } from './game'

type Stat = keyof Stats
type Discipline = 'guard' | 'arms' | 'footwork' | 'fire' | 'remedies'
export type LateSkill = `${Discipline}-${number}-${number}`
interface OuterNode { name: string; type: 'Stat' | 'Passive'; description: string; stats?: Partial<Stats> }

const branches = {
  guard: { anchors: ['outerRampart', 'stoneBastion'], symbol: '◈', prefixes: ['Riveted', 'Iron', 'Bulwark', 'Bastion', 'Tower', 'Steel', 'Gatehouse', 'Granite'],
    endings: ['Padding', 'Frame', 'Harness', 'Plate', 'Ward'], stats: ['armor', 'health', 'armor', 'health', 'armor'],
    notable: ['Bastion Counter', 'Shield Bash deals 12 additional damage after you block with Brace.'] },
  arms: { anchors: ['steeledGrip', 'keenerSteel'], symbol: '✦', prefixes: ['Ground', 'Quenched', 'Balanced', 'Hewing', 'Militia', 'Forged', 'Weighted', 'Keen'],
    endings: ['Grip', 'Tang', 'Point', 'Edge', 'Blade'], stats: ['power', 'power', 'critChance', 'power', 'critDamage'],
    notable: ['Cleaving Rhythm', 'Strike deals 8 additional damage after another Strike.'] },
  footwork: { anchors: ['fletching', 'cleanRelease'], symbol: '✥', prefixes: ['Windward', 'Long', 'Sure', 'Scout’s', 'Ranger’s', 'Measured', 'Swift', 'Watchman’s'],
    endings: ['Step', 'Aim', 'Pace', 'Line', 'Sight'], stats: ['critChance', 'critDamage', 'armor', 'critChance', 'critDamage'],
    notable: ['Watchful Footwork', 'Trip reduces heavy enemy attacks by 8 additional damage.'] },
  fire: { anchors: ['openHearth', 'lastEmber'], symbol: '❖', prefixes: ['Banked', 'Copper', 'Ashen', 'Kiln', 'Cinder', 'Coal', 'Amber', 'Furnace'],
    endings: ['Spark', 'Coal', 'Hearth', 'Draft', 'Ember'], stats: ['mana', 'power', 'mana', 'power', 'mana'],
    notable: ['Kiln Keeper', 'Kindle burns for one extra turn. Each burn tick adds damage equal to 12% of Attack Power.'] },
  remedies: { anchors: ['driedRoots', 'pureWater'], symbol: '✚', prefixes: ['Roadside', 'Herbal', 'Warm', 'Camp', 'Winter', 'Ferry', 'Wayfarer’s', 'Hearth'],
    endings: ['Tonic', 'Poultice', 'Infusion', 'Rest', 'Remedy'], stats: ['health', 'mana', 'health', 'armor', 'mana'],
    notable: ['Field Surgeon', 'Mend restores an additional 10% of maximum health.'] },
} as const

const statBonuses: Record<Stat, { amount: number; label: string }> = {
  armor: { amount: 3, label: 'Armor' }, health: { amount: 13, label: 'Max Health' }, power: { amount: 3, label: 'Attack Power' },
  mana: { amount: 8, label: 'Max Mana' }, critChance: { amount: 2, label: 'percentage points to critical chance' },
  critDamage: { amount: 12, label: 'percentage points to critical damage' },
}

export const lateSkills = {} as Record<LateSkill, OuterNode>
export const lateSkillPoints = {} as Record<LateSkill, [number, number, string]>
const outerLinks: [LateSkill, string][] = []
const disciplines = Object.keys(branches) as Discipline[]
const skillId = (branch: Discipline, column: number, row: number): LateSkill => `${branch}-${column}-${row}`

disciplines.forEach((branch, index) => {
  const { anchors, prefixes, endings, stats, symbol, notable } = branches[branch]
  prefixes.forEach((prefix, column) => {
    endings.forEach((ending, row) => {
      const id = skillId(branch, column, row)
      const stat = stats[(column + row) % stats.length]
      const { amount, label } = statBonuses[stat]
      lateSkills[id] = column === 3 && row === 4 ? { name: notable[0], type: 'Passive', description: notable[1] }
        : { name: `${prefix} ${ending}`, type: 'Stat', description: `+${amount} ${label}`, stats: { [stat]: amount } }
      const angle = (-169 + index * 72 + (column + .5) * 9) * Math.PI / 180
      const radius = 1540 + row * 190
      lateSkillPoints[id] = [Math.round(740 + radius * Math.cos(angle)), Math.round(535 + radius * Math.sin(angle)), symbol]
      if (row > 0) outerLinks.push([id, skillId(branch, column, row - 1)])
      if (column > 0 && (row === 0 || row === 2 || row === 4)) outerLinks.push([id, skillId(branch, column - 1, row)])
    })
  })
  outerLinks.push([skillId(branch, 1, 0), anchors[0]], [skillId(branch, 6, 0), anchors[1]])
  const nextBranch = disciplines[(index + 1) % disciplines.length]
  outerLinks.push([skillId(branch, 7, 2), skillId(nextBranch, 0, 2)])
})

export const lateSkillLinks: readonly (readonly [LateSkill, LateSkill | typeof branches[Discipline]['anchors'][number]])[] =
  outerLinks as [LateSkill, LateSkill | typeof branches[Discipline]['anchors'][number]][]
