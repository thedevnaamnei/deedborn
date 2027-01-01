import type { Character, GearItem, ItemReward, SupplyItem } from './game'
import { enemyExperience, maps, recommendedFieldLevels, type Encounter, type EnemyId, type MapId, type TownId } from './world-data'

export type QuestNpc = TownId | 'guildmaster'

export const mayors = {
  ashford: { name: 'Mayor Mira', x: 36, bottom: 43, greeting: 'Welcome to Ashford. I could use another pair of hands on the road.' },
  greyhaven: { name: 'Mayor Rowan', x: 52, bottom: 42, greeting: 'The pass and the fen keep our watch busy. Can you spare them a hand?' },
  rimegate: { name: 'Mayor Svala', x: 72, bottom: 31, greeting: 'We keep the gates open through the frost. The watch could use your help.' },
  merewatch: { name: 'Mayor Tern', x: 21, bottom: 43, greeting: 'We need the ferry and the mill working again before the river rises.' },
  sunward: { name: 'Mayor Nahla', x: 16, bottom: 19, greeting: 'The caravans have been stopping short of the citadel. Help us find out why.' },
  fordwatch: { name: 'Mayor Corin', x: 54, bottom: 42, greeting: 'The river is our road. It takes plenty of work to keep it open.' },
  borderhaven: { name: 'Mayor Wren', x: 53, bottom: 45, greeting: 'The old border crews still know these roads. We could use your help getting them back to work.' },
  lanternhold: { name: 'Mayor Venn', x: 54, bottom: 43, greeting: 'Keep the lanterns lit and the road stays open. I have work if you have time.' },
} as const satisfies Record<TownId, { name: string; x: number; bottom: number; greeting: string }>

type Quest = {
  title: string
  giver: QuestNpc
  recipient: QuestNpc
  level: number
  briefing: string
  objective: string
  count: number
} & (
  { maps: readonly MapId[]; target: { enemy: EnemyId } | { encounter: string }; item?: string; submission?: never }
  | { submission: SupplyItem; maps?: never; target?: never; item?: never }
) & (
  { repeatable?: false; items?: readonly ItemReward[] }
  | { repeatable: true; items?: readonly Exclude<ItemReward, GearItem>[] }
)

export const quests = {
  guildRoad: {
    title: 'First Patrol', giver: 'guildmaster', recipient: 'guildmaster', level: 1,
    briefing: 'Two goblins have been harrying carts outside the gate. Clear a stretch of road and report back.',
    objective: 'Defeat Roadside Goblins', maps: ['north-road'], target: { enemy: 'goblin' }, count: 2,
    items: [{ kind: 'potion', id: 'smallMana' }],
  },
  guildQuarry: {
    title: 'Stone on the Road', giver: 'guildmaster', recipient: 'guildmaster', level: 8,
    briefing: 'The quarry crews need safe passage. Break up the Slate Guardians before they block the next haul.',
    objective: 'Defeat Slate Guardians', maps: ['stonecut', 'quarry'], target: { enemy: 'stone' }, count: 2,
    items: [{ kind: 'material', id: 'slate', count: 2 }],
  },
  guildRime: {
    title: 'A Letter for Rimegate', giver: 'guildmaster', recipient: 'rimegate', level: 23,
    briefing: 'Mayor Svala tracks the packs by their teeth. Bring her rime fangs with word from Ashford.',
    objective: 'Collect Rime Fangs from Rime Wolves', maps: ['whitepine', 'glacier'], target: { enemy: 'rimewolf' }, count: 2, item: 'Rime Fang',
  },
  guildBrass: {
    title: 'The Foundry Road', giver: 'guildmaster', recipient: 'guildmaster', level: 36,
    briefing: 'Iron buyers have stopped coming through Copperwood. Take down the sentinels and tell me what you find.',
    objective: 'Defeat Brass Sentinels', maps: ['copperwood', 'brassworks'], target: { enemy: 'sentinel' }, count: 3,
    items: [{ kind: 'potion', id: 'highHealth', count: 2 }],
  },
  guildArchive: {
    title: 'The Buried Seal', giver: 'guildmaster', recipient: 'guildmaster', level: 50,
    briefing: 'The Archive Warden still guards the inner vault. Recover the seal and bring it back to the guild.',
    objective: 'Recover the Archive Seal from the Archive Warden', maps: ['archive'], target: { encounter: 'archive-boss' }, count: 1, item: 'Archive Seal',
    items: [{ kind: 'forgeMaterial', id: 'windglass', count: 1 }],
  },
  guildLock: {
    title: 'A Lock Under Water', giver: 'guildmaster', recipient: 'fordwatch', level: 60, briefing: 'Corin’s crew needs someone to quiet the old Lockkeeper below the basin.',
    objective: 'Defeat the Deep Lockkeeper', maps: ['lockVault'], target: { encounter: 'lockVault-boss' }, count: 1,
    items: [{ kind: 'weapon', id: 'fordStaff' }],
  },
  guildRelay: {
    title: 'The Signal Beneath', giver: 'guildmaster', recipient: 'borderhaven', level: 77, briefing: 'The watch needs the old relay token. The vault’s keeper won’t give it up willingly.',
    objective: 'Recover the Relay Token from the Relay Revenant', maps: ['relayVault'], target: { encounter: 'relayVault-boss' }, count: 1, item: 'Relay Token',
    items: [{ kind: 'forgeMaterial', id: 'moorAsh', count: 1 }],
  },
  guildLamps: {
    title: 'A Furnace for the Watch', giver: 'guildmaster', recipient: 'lanternhold', level: 91, briefing: 'Help the Lanternhold crew reclaim the old furnace.',
    objective: 'Defeat the Keeper of Cinders', maps: ['lampworks'], target: { encounter: 'lampworks-boss' }, count: 1,
    items: [{ kind: 'forgeMaterial', id: 'beaconLens', count: 1 }],
  },
  guildCauseway: {
    title: 'The Open Crossing', giver: 'guildmaster', recipient: 'guildmaster', level: 99, briefing: 'Keep the bridge walk clear for the road crews. Report to me when the watch is relieved.',
    objective: 'Defeat three Beacon Guards at the Last Causeway', maps: ['last-causeway'], target: { enemy: 'beaconGuard' }, count: 3, repeatable: true,
    items: [{ kind: 'material', id: 'core', count: 2 }],
  },
  ashfordRepairs: {
    title: 'Nails for the North Gate', giver: 'ashford', recipient: 'ashford', level: 1,
    briefing: 'The gate hinges work loose after every storm. Bring the watch scrap iron for new nails.',
    objective: 'Submit Iron Scrap from your inventory', submission: { kind: 'material', id: 'scrap' }, count: 3, repeatable: true,
    items: [{ kind: 'potion', id: 'smallHealth' }],
  },
  ashfordPatrol: {
    title: 'Keep the Gate Clear', giver: 'ashford', recipient: 'ashford', level: 2,
    briefing: 'The gate watch is stretched thin. Take care of the goblins along the road or in the old cellar.',
    objective: 'Defeat Roadside Goblins', maps: ['north-road', 'rootcellar'], target: { enemy: 'goblin' }, count: 3,
  },
  ashfordSeals: {
    title: 'The Missing Cart Seals', giver: 'ashford', recipient: 'ashford', level: 3,
    briefing: 'The goblins took copper seals from the merchant carts. Bring me two so the carriers can claim their goods.',
    objective: 'Collect Copper Cart Seals from Roadside Goblins', maps: ['north-road', 'rootcellar'], target: { enemy: 'goblin' }, count: 2, item: 'Copper Cart Seal',
    items: [{ kind: 'material', id: 'resin', count: 2 }],
  },
  greyhavenPass: {
    title: 'Open the Pass', giver: 'greyhaven', recipient: 'greyhaven', level: 8,
    briefing: 'Masons are waiting for safe passage. Clear the guardians on the pass and in the quarry.',
    objective: 'Defeat Slate Guardians', maps: ['stonecut', 'quarry'], target: { enemy: 'stone' }, count: 3,
  },
  greyhavenSupplies: {
    title: 'Steel for the Quarry Watch', giver: 'greyhaven', recipient: 'greyhaven', level: 9,
    briefing: 'Our tools keep breaking on the old stone. Bring us tempered steel for replacements.',
    objective: 'Submit Tempered Steel from your inventory', submission: { kind: 'forgeMaterial', id: 'temperedSteel' }, count: 2, repeatable: true,
    items: [{ kind: 'potion', id: 'largeHealth', count: 2 }],
  },
  greyhavenColossus: {
    title: 'Bring Down the Colossus', giver: 'greyhaven', recipient: 'greyhaven', level: 10,
    briefing: 'The level 13 Quarry Colossus guards the deepest excavation. The masons have set aside a suit of Rare mail for whoever brings it down.',
    objective: 'Defeat the Quarry Colossus', maps: ['quarry'], target: { encounter: 'quarry-boss' }, count: 1,
    items: [{ kind: 'armor', id: 'quarryMail' }],
  },
  greyhavenLights: {
    title: 'Cold Lamps', giver: 'greyhaven', recipient: 'greyhaven', level: 11,
    briefing: 'Our lamps gutter in the fen. Bring back shards left by its wisps so the watch can study them.',
    objective: 'Collect Cold Lamp Shards from Fen Wisps', maps: ['blackfen', 'crypt'], target: { enemy: 'wisp' }, count: 2, item: 'Cold Lamp Shard',
  },
  rimegatePacks: {
    title: 'Wolves at the Snowline', giver: 'rimegate', recipient: 'rimegate', level: 22,
    briefing: 'A pack has been following the timber sleds. Drive off a few so the workers can get home.',
    objective: 'Defeat Rime Wolves', maps: ['whitepine', 'glacier'], target: { enemy: 'rimewolf' }, count: 3,
  },
  rimegateShards: {
    title: 'Blue Ice for the Smith', giver: 'rimegate', recipient: 'rimegate', level: 26,
    briefing: 'Only the wardens leave ice that stays solid by the hearth. Bring me two samples for the smith.',
    objective: 'Collect Blue Ice Samples from Ice Wardens', maps: ['glacier', 'spire'], target: { enemy: 'warden' }, count: 2, item: 'Blue Ice Sample',
    items: [{ kind: 'forgeMaterial', id: 'rimeSteel', count: 1 }],
  },
  merewatchFerry: {
    title: 'Ferry Bank Watch', giver: 'merewatch', recipient: 'merewatch', level: 32,
    briefing: 'The ferry crew saw reed stalkers under the landing. Keep the banks clear until they can make repairs.',
    objective: 'Defeat Reed Stalkers', maps: ['redwater', 'copperwood'], target: { enemy: 'stalker' }, count: 3,
  },
  merewatchMedicine: {
    title: 'Medicine for the Ferry Crew', giver: 'merewatch', recipient: 'merewatch', level: 33,
    briefing: 'The night crew took a beating keeping boats clear of the reeds. Bring them two Mid HP Potions.',
    objective: 'Submit Mid HP Potions from your inventory', submission: { kind: 'potion', id: 'largeHealth' }, count: 2,
    items: [{ kind: 'material', id: 'glass', count: 2 }],
  },
  merewatchCogs: {
    title: 'Salvage from the Mill', giver: 'merewatch', recipient: 'merewatch', level: 37,
    briefing: 'The mill needs replacement cogs. The sentinels carry the original fittings in their joints.',
    objective: 'Collect Mill Cogs from Brass Sentinels', maps: ['copperwood', 'brassworks'], target: { enemy: 'sentinel' }, count: 2, item: 'Mill Cog',
  },
  sunwardRidge: {
    title: 'Safe Passage to Sunward', giver: 'sunward', recipient: 'sunward', level: 43,
    briefing: 'The caravans have turned away from the glass road. Clear the revenants haunting the ridges.',
    objective: 'Defeat Sun Revenants', maps: ['glasswaste', 'citadel'], target: { enemy: 'sunRevenant' }, count: 3,
  },
  sunwardDispatch: {
    title: 'The Citadel Dispatches', giver: 'sunward', recipient: 'sunward', level: 47,
    briefing: 'The old watch carried brass message tubes. Bring back any you find on the citadel revenants.',
    objective: 'Collect Dispatch Tubes from Sun Revenants', maps: ['citadel', 'archive'], target: { enemy: 'sunRevenant' }, count: 2, item: 'Dispatch Tube',
  },
  fordwatchSentries: { title: 'Clear the Moorings', giver: 'fordwatch', recipient: 'fordwatch', level: 53,
    briefing: 'The lock mechanisms are wandering the moorings again. Keep them away from the barges.', objective: 'Defeat Lock Sentries',
    maps: ['salt-road', 'reed-basin'], target: { enemy: 'lockSentry' }, count: 4, items: [{ kind: 'potion', id: 'superiorHealth', count: 2 }] },
  fordwatchStores: { title: 'Clamps for the Landing', giver: 'fordwatch', recipient: 'fordwatch', level: 58, repeatable: true,
    briefing: 'The landing crew needs iron scrap for new clamps.', objective: 'Submit Iron Scrap from your inventory', submission: { kind: 'material', id: 'scrap' }, count: 12,
    items: [{ kind: 'potion', id: 'superiorMana', count: 2 }] },
  borderhavenPatrol: { title: 'Walk the Boundary', giver: 'borderhaven', recipient: 'borderhaven', level: 67,
    briefing: 'Clear the revenants from the route the surveyors use.', objective: 'Defeat Moor Revenants', maps: ['old-border', 'high-moor'], target: { enemy: 'moorRevenant' }, count: 4,
    items: [{ kind: 'material', id: 'glass', count: 4 }] },
  borderhavenVows: { title: 'Names on the Roll', giver: 'borderhaven', recipient: 'borderhaven', level: 74,
    briefing: 'The old guards still carry stamped watch tags. Bring some back so we can record their names.', objective: 'Collect Watch Tags from Moor Revenants',
    maps: ['high-moor', 'relayVault'], target: { enemy: 'moorRevenant' }, count: 3, item: 'Watch Tag', items: [{ kind: 'forgeMaterial', id: 'rimeSteel', count: 2 }] },
  lanternholdLamp: { title: 'A Lane for the Lighters', giver: 'lanternhold', recipient: 'lanternhold', level: 82,
    briefing: 'Clear the beacon guards from the lamp crew’s route.', objective: 'Defeat Beacon Guards', maps: ['beacon-road', 'beacon-ridge'], target: { enemy: 'beaconGuard' }, count: 4,
    items: [{ kind: 'potion', id: 'superiorHealth', count: 2 }] },
  lanternholdStores: { title: 'Glass for the Beacons', giver: 'lanternhold', recipient: 'lanternhold', level: 88, repeatable: true,
    briefing: 'The glassworkers need a fresh batch of Ember Glass for signal lenses.', objective: 'Submit Ember Glass from your inventory', submission: { kind: 'material', id: 'glass' }, count: 8,
    items: [{ kind: 'potion', id: 'superiorMana', count: 2 }] },
} as const satisfies Record<string, Quest>

export type QuestId = keyof typeof quests
export interface QuestProgress { count: number; completed: boolean }
export type QuestJournal = Partial<Record<QuestId, QuestProgress>>
export const questIds = Object.keys(quests) as QuestId[]
export const guildQuestIds = questIds.filter(id => quests[id].giver === 'guildmaster')

export function activeQuestIds(character: Character) {
  return questIds.filter(id => character.level >= quests[id].level && character.quests[id] && !character.quests[id]?.completed)
}

export function questFor(id: QuestId): Quest {
  return quests[id]
}

export function npcName(npc: QuestNpc) {
  return npc === 'guildmaster' ? 'Guildmaster Elowen' : mayors[npc].name
}

export function npcTown(npc: QuestNpc): TownId {
  return npc === 'guildmaster' ? 'ashford' : npc
}

function matches(target: NonNullable<Quest['target']>, encounter: Encounter) {
  return 'enemy' in target ? encounter.enemy === target.enemy : encounter.id === target.encounter
}

export function canReachTargets(quest: Quest, level: number) {
  if (quest.submission) return true
  return quest.maps.some(id => {
    const map = maps[id]
    if (map.kind === 'town') return false
    const levels = recommendedFieldLevels(map.encounters)
    return levels && level <= levels[1] && map.encounters.some(encounter => matches(quest.target, encounter))
  })
}

export function questSupplies(character: Character, id: QuestId): { item: SupplyItem; count: number; substitute?: true } | undefined {
  const quest = questFor(id)
  if (quest.submission) return { item: quest.submission, count: quest.count }
  const progress = character.quests[id]
  const remaining = quest.count - (progress?.count ?? 0)
  if (remaining <= 0 || canReachTargets(quest, character.level)) return undefined
  const level = quest.level
  const material = level < 7 ? 'scrap' : level < 14 ? 'resin' : level < 24 ? 'slate' : level < 45 ? 'silver' : level < 68 ? 'glass' : 'core'
  const cost = 'encounter' in quest.target ? 8 : 3
  return { item: { kind: 'material', id: material }, count: remaining * cost, substitute: true }
}

export function questReward(id: QuestId) {
  const quest = questFor(id)
  return { xp: enemyExperience(quest.level) * quest.count, coins: quest.count * 2 + Math.floor(quest.level / 3), items: quest.items ?? [] }
}

export function questProgressCount(character: Character, id: QuestId) {
  const { count } = questFor(id)
  const progress = character.quests[id]
  const supplies = questSupplies(character, id)
  if (!supplies || progress?.completed) return progress?.count ?? 0
  const { item: submission } = supplies
  const available = submission.kind === 'material' ? character.materials[submission.id]
    : submission.kind === 'potion' ? character.potions[submission.id] : character.forgeMaterials[submission.id] ?? 0
  if (supplies.substitute) {
    const completed = progress?.count ?? 0
    return completed + Math.floor((count - completed) * Math.min(available, supplies.count) / supplies.count)
  }
  return Math.min(available, count)
}

export function canAcceptQuest(character: Character, id: QuestId) {
  const quest = questFor(id)
  const progress = character.quests[id]
  return character.level >= quest.level && (!progress || (progress.completed && quest.repeatable === true))
}

export function availableGuildQuests(character: Character) {
  return guildQuestIds.filter(id => canAcceptQuest(character, id))
}

export function readGuildLetters(character: Character) {
  const unread = availableGuildQuests(character).filter(id => !character.guildLettersRead.includes(id))
  return unread.length ? { ...character, guildLettersRead: [...character.guildLettersRead, ...unread] } : character
}

export function acceptQuest(character: Character, npc: QuestNpc, id: QuestId): Character {
  const quest = questFor(id)
  if (quest.giver !== npc || character.mapId !== npcTown(npc) || !canAcceptQuest(character, id)) return character
  const guildLettersRead = npc === 'guildmaster' && !character.guildLettersRead.includes(id) ? [...character.guildLettersRead, id] : character.guildLettersRead
  return { ...character, guildLettersRead, quests: { ...character.quests, [id]: { count: 0, completed: false } } }
}

export function abandonQuest(character: Character, id: QuestId): Character {
  const progress = character.quests[id]
  if (!progress || progress.completed) return character
  const quests = { ...character.quests }
  delete quests[id]
  return { ...character, quests }
}

export function recordQuestVictory(character: Character, encounter: Encounter) {
  const { quests: journal, level, mapId } = character
  let updated = journal
  for (const id of questIds) {
    const progress = journal[id]
    const quest = questFor(id)
    if (!progress || progress.completed || progress.count === quest.count || level < quest.level || quest.submission || !quest.maps.includes(mapId) || !matches(quest.target, encounter)) continue
    if (updated === journal) updated = { ...journal }
    updated[id] = { count: progress.count + 1, completed: false }
  }
  return updated
}

export function questChanges(before: Character, after: Character) {
  return questIds.flatMap(id => {
    const quest = questFor(id)
    const state = after.quests[id]
    if (!state || state.completed || after.level < quest.level) return []
    const count = quest.submission ? questProgressCount(after, id) : state.count
    const previous = quest.submission ? questProgressCount(before, id) : before.quests[id]?.count ?? 0
    return count > previous ? [{ quest, count, id }] : []
  })
}

export function mayorsJobs(character: Character, npc: QuestNpc) {
  return questIds.filter(id => {
    const quest = questFor(id)
    const progress = character.quests[id]
    return (quest.giver === npc && canAcceptQuest(character, id))
      || (quest.recipient === npc && character.level >= quest.level && progress && !progress.completed && questProgressCount(character, id) === quest.count)
  }).length
}
