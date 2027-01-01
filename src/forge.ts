import type { Character } from './game'
import { fitsMold, forgeMaterials, forgeOdds, moldFor, type ForgedGear, type ForgeMaterial, type ForgeMix, type MoldId } from './forge-data'

export function forgeRequirements(mix: ForgeMix, special: ForgeMaterial | null) {
  const requirements = new Map<ForgeMaterial, number>()
  for (const id of special ? [...mix, special] : mix) requirements.set(id, (requirements.get(id) ?? 0) + 1)
  return requirements
}

export function canForge(character: Character, mold: MoldId, mix: ForgeMix, special: ForgeMaterial | null) {
  return character.checkpoint === 'town' && character.mapId === moldFor(mold).town
    && fitsMold(mold, 0, mix[0]) && fitsMold(mold, 1, mix[1])
    && (!special || forgeMaterials[special].family === 'special')
    && [...forgeRequirements(mix, special)].every(([id, count]) => (character.forgeMaterials[id] ?? 0) >= count)
}

export function attemptForge(character: Character, mold: MoldId, mix: ForgeMix, special: ForgeMaterial | null, random = Math.random) {
  if (!canForge(character, mold, mix, special)) return null
  const odds = forgeOdds(moldFor(mold).town, mix)
  const roll = random() * 100
  let threshold = 0
  const chance = odds.find(entry => {
    threshold += entry.percent
    return roll < threshold
  }) ?? odds[odds.length - 1]
  const forgeMaterials = { ...character.forgeMaterials }
  for (const [id, quantity] of forgeRequirements(mix, special)) forgeMaterials[id] = (forgeMaterials[id] ?? 0) - quantity
  const result = { ...character, forgeMaterials }
  if (chance.outcome === 'breakage') return { character: result, gear: null }
  const gear: ForgedGear = { id: `f-${character.nextForgeId}`, mold, mix, special, quality: chance.outcome, rank: 0 }
  return { character: { ...result, forgedGear: [...result.forgedGear, gear], nextForgeId: result.nextForgeId + 1 }, gear }
}
