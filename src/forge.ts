import type { Character } from './game'
import { blacksmiths, craftableMolds, fitsMold, forgeMaterials, forgeOdds, validForgeQuantities, type ForgedGear, type ForgeMaterial, type ForgeMix, type ForgePatternId, type ForgeQuantities } from './forge-data'
import { addEquipment, forgedProfiles, type RelicTrait } from './equipment'
import { expeditionRoutes, relicForms, restorationCost, restoredRelic } from './expeditions'
import { isTown, type DungeonId } from './world-data'

function forgeRequirements(mix: ForgeMix, quantities: ForgeQuantities, special: ForgeMaterial | null) {
  const requirements = new Map<ForgeMaterial, number>()
  for (const [slot, id] of mix.entries()) requirements.set(id, (requirements.get(id) ?? 0) + quantities[slot])
  if (special) requirements.set(special, 1)
  return requirements
}

export function canForge(character: Character, mold: ForgePatternId, mix: ForgeMix, quantities: ForgeQuantities, special: ForgeMaterial | null) {
  return character.checkpoint === 'town' && isTown(character.mapId) && craftableMolds.some(id => id === mold)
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
  const recipe: ForgedGear = { id: '', mold, level, town, mix, quantities, special, quality: chance.outcome, rank: 0 }
  const grant = addEquipment(result, forgedProfiles(recipe))
  return { character: grant.character, gear: grant.received[0] }
}

export function canRestore(character: Character, relic: DungeonId, trait: RelicTrait) {
  return character.checkpoint === 'town' && isTown(character.mapId) && Object.hasOwn(expeditionRoutes, relic)
    && character.relics[relic] === 'damaged' && relicForms(relic).includes(trait)
    && restorationCost(relic, trait).every(([material, count]) => (character.forgeMaterials[material] ?? 0) >= count)
}

export function restoreRelic(character: Character, relic: DungeonId, trait: RelicTrait) {
  if (!canRestore(character, relic, trait)) return null
  const supplies = { ...character.forgeMaterials }
  for (const [material, count] of restorationCost(relic, trait)) supplies[material] = (supplies[material] ?? 0) - count
  return addEquipment({ ...character, forgeMaterials: supplies, relics: { ...character.relics, [relic]: 'restored' as const } }, [restoredRelic(relic, trait)])
}
