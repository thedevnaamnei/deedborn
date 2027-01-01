import type { Character } from './game'
import { enemyExperience, maps, recommendedFieldLevels, type Encounter, type EnemyId, type MapId, type TownId } from './world-data'

export type QuestNpc = TownId | 'guildmaster'

export const mayors = {
  ashford: { name: 'Mayor Mira', x: 36, bottom: 43, greeting: 'Welcome to Ashford. I could use another pair of hands on the road.' },
  greyhaven: { name: 'Mayor Rowan', x: 52, bottom: 42, greeting: 'The pass and the fen keep our watch busy. Can you spare them a hand?' },
  rimegate: { name: 'Mayor Svala', x: 72, bottom: 31, greeting: 'We keep the gates open through the frost. The watch could use your help.' },
  merewatch: { name: 'Mayor Tern', x: 21, bottom: 43, greeting: 'We need the ferry and the mill working again before the river rises.' },
  sunward: { name: 'Mayor Nahla', x: 16, bottom: 19, greeting: 'The caravans have been stopping short of the citadel. Help us find out why.' },
} as const satisfies Record<TownId, { name: string; x: number; bottom: number; greeting: string }>

interface Quest {
  title: string
  giver: QuestNpc
  recipient: QuestNpc
  level: number
  briefing: string
  objective: string
  maps: readonly MapId[]
  target: { enemy: EnemyId } | { encounter: string }
  count: number
  item?: string
}

export const quests = {
  guildRoad: {
    title: 'First Patrol', giver: 'guildmaster', recipient: 'guildmaster', level: 1,
    briefing: 'Two goblins have been harrying carts outside the gate. Clear a stretch of road and report back.',
    objective: 'Defeat Roadside Goblins', maps: ['north-road'], target: { enemy: 'goblin' }, count: 2,
  },
  guildQuarry: {
    title: 'Stone on the Road', giver: 'guildmaster', recipient: 'guildmaster', level: 8,
    briefing: 'The quarry crews need safe passage. Break up the Slate Guardians before they block the next haul.',
    objective: 'Defeat Slate Guardians', maps: ['stonecut', 'quarry'], target: { enemy: 'stone' }, count: 2,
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
  },
  guildArchive: {
    title: 'The Buried Seal', giver: 'guildmaster', recipient: 'guildmaster', level: 50,
    briefing: 'The Archive Warden still guards the inner vault. Recover the seal and bring it back to the guild.',
    objective: 'Recover the Archive Seal from the Archive Warden', maps: ['archive'], target: { encounter: 'archive-boss' }, count: 1, item: 'Archive Seal',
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
  },
  greyhavenPass: {
    title: 'Open the Pass', giver: 'greyhaven', recipient: 'greyhaven', level: 8,
    briefing: 'Masons are waiting for safe passage. Clear the guardians on the pass and in the quarry.',
    objective: 'Defeat Slate Guardians', maps: ['stonecut', 'quarry'], target: { enemy: 'stone' }, count: 3,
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
  },
  merewatchFerry: {
    title: 'Ferry Bank Watch', giver: 'merewatch', recipient: 'merewatch', level: 32,
    briefing: 'The ferry crew saw reed stalkers under the landing. Keep the banks clear until they can make repairs.',
    objective: 'Defeat Reed Stalkers', maps: ['redwater', 'copperwood'], target: { enemy: 'stalker' }, count: 3,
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
} as const satisfies Record<string, Quest>

export type QuestId = keyof typeof quests
export interface QuestProgress { count: number; completed: boolean }
export type QuestJournal = Partial<Record<QuestId, QuestProgress>>
export const questIds = Object.keys(quests) as QuestId[]

export function questFor(id: QuestId): Quest {
  return quests[id]
}

export function npcName(npc: QuestNpc) {
  return npc === 'guildmaster' ? 'Guildmaster Elowen' : mayors[npc].name
}

export function npcTown(npc: QuestNpc): TownId {
  return npc === 'guildmaster' ? 'ashford' : npc
}

function matches(quest: Quest, encounter: Encounter) {
  return 'enemy' in quest.target ? encounter.enemy === quest.target.enemy : encounter.id === quest.target.encounter
}

export function canReachTargets(quest: Quest, level: number) {
  return quest.maps.some(id => {
    const map = maps[id]
    if (map.kind === 'town') return false
    const levels = recommendedFieldLevels(map.encounters)
    return levels && level <= levels[1] && map.encounters.some(encounter => matches(quest, encounter))
  })
}

export function questReward(id: QuestId) {
  const quest = questFor(id)
  return { xp: enemyExperience(quest.level) * quest.count, coins: quest.count * 2 + Math.floor(quest.level / 3) }
}

export function acceptQuest(character: Character, npc: QuestNpc, id: QuestId): Character {
  const quest = questFor(id)
  if (quest.giver !== npc || character.mapId !== npcTown(npc) || character.quests[id] || !canReachTargets(quest, character.level)) return character
  return { ...character, quests: { ...character.quests, [id]: { count: 0, completed: false } } }
}

export function abandonQuest(character: Character, id: QuestId): Character {
  const progress = character.quests[id]
  if (!progress || progress.completed) return character
  const quests = { ...character.quests }
  delete quests[id]
  return { ...character, quests }
}

export function recordQuestVictory(journal: QuestJournal, map: MapId, encounter: Encounter) {
  let updated = journal
  for (const id of questIds) {
    const progress = journal[id]
    const quest = questFor(id)
    if (!progress || progress.completed || progress.count === quest.count || !quest.maps.includes(map) || !matches(quest, encounter)) continue
    if (updated === journal) updated = { ...journal }
    updated[id] = { count: progress.count + 1, completed: false }
  }
  return updated
}

export function questChanges(before: QuestJournal, after: QuestJournal) {
  return questIds.flatMap(id => {
    const count = after[id]?.count ?? 0
    return count > (before[id]?.count ?? 0) ? [{ quest: questFor(id), count, id }] : []
  })
}

export function mayorsJobs(character: Character, npc: QuestNpc) {
  return questIds.filter(id => {
    const quest = questFor(id)
    const progress = character.quests[id]
    return (!progress && quest.giver === npc && canReachTargets(quest, character.level))
      || (progress && !progress.completed && progress.count === quest.count && quest.recipient === npc)
  }).length
}
