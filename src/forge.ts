import type { Character } from './game'
import { blacksmiths, fitsMold, forgeMaterials, forgeOdds, forgePatternIds, validForgeQuantities, type ForgedGear, type ForgeMaterial, type ForgeMix, type ForgePatternId, type ForgeQuantities } from './forge-data'
import { isTown } from './world-data'

function forgeRequirements(mix: ForgeMix, quantities: ForgeQuantities, special: ForgeMaterial | null) {
  const requirements = new Map<ForgeMaterial, number>()
  for (const [slot, id] of mix.entries()) requirements.set(id, (requirements.get(id) ?? 0) + quantities[slot])
  if (special) requirements.set(special, 1)
  return requirements
}

export function canForge(character: Character, mold: ForgePatternId, mix: ForgeMix, quantities: ForgeQuantities, special: ForgeMaterial | null) {
  return character.checkpoint === 'town' && isTown(character.mapId) && forgePatternIds.includes(mold)
    && validForgeQuantities(character.mapId, quantities)
    && fitsMold(mold, 0, mix[0]) && fitsMold(mold, 1, mix[1])
    && (!special || forgeMaterials[special].family === 'special')
    && [...forgeRequirements(mix, quantities, special)].every(([id, count]) => (character.forgeMaterials[id] ?? 0) >= count)
}

export function attemptForge(character: Character, mold: ForgePatternId, mix: ForgeMix, quantities: ForgeQuantities, special: ForgeMaterial | null, random = Math.random) {
  const town = character.mapId
  if (!isTown(town) || !canForge(character, mold, mix, quantities, special)) return null
  const odds = forgeOdds(town, mix, quantities)
  const roll = random() * 100
  let threshold = 0
  const chance = odds.find(entry => {
    threshold += entry.percent
    return roll < threshold
  }) ?? odds[odds.length - 1]
  const forgeMaterials = { ...character.forgeMaterials }
  for (const [id, quantity] of forgeRequirements(mix, quantities, special)) forgeMaterials[id] = (forgeMaterials[id] ?? 0) - quantity
  const result = { ...character, forgeMaterials }
  if (chance.outcome === 'breakage') return { character: result, gear: null }
  const [low, high] = blacksmiths[town].levels
  const level = low + Math.floor(random() * (high - low + 1))
  const gear: ForgedGear = { id: `f-${character.nextForgeId}`, mold, level, town, mix, quantities, special, quality: chance.outcome, rank: 0 }
  return { character: { ...result, forgedGear: [...result.forgedGear, gear], nextForgeId: result.nextForgeId + 1 }, gear }
}
