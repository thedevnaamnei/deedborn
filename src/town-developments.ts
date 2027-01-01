import type { Character } from './game'
import type { QuestId } from './quests'
import type { MapId, TownId } from './world-data'

interface Development {
  quest: QuestId
  name: string
  description: string
  landmark: 'watch' | 'ferry' | 'market' | 'beacon'
  stock?: true
  route?: MapId
}

export const townDevelopments: Record<TownId, Development> = {
  ashford: { quest: 'ashfordPatrol', name: 'North Gate Watch', description: 'The restored watch brings a third local gear offer to the store.', landmark: 'watch', stock: true },
  greyhaven: { quest: 'greyhavenPass', name: 'Masons’ Trading Post', description: 'The quarry road has reopened. The general store carries an extra local gear offer.', landmark: 'market', stock: true },
  rimegate: { quest: 'rimegatePacks', name: 'Snowline Beacon', description: 'The timber crews relit the beacon. Merchants now bring a third local gear offer.', landmark: 'beacon', stock: true },
  merewatch: { quest: 'merewatchFerry', name: 'Copperwood Ferry', description: 'The landing is open. The ferry takes you directly to the Old Brassworks.', landmark: 'ferry', route: 'brassworks' },
  sunward: { quest: 'sunwardRidge', name: 'Caravan Shelter', description: 'The returning caravans bring an extra local gear offer to the general store.', landmark: 'market', stock: true },
  fordwatch: { quest: 'fordwatchSentries', name: 'Mooring Ferry', description: 'The moorings are clear. The ferry goes directly to the Lock Vault.', landmark: 'ferry', route: 'lockVault' },
  borderhaven: { quest: 'borderhavenPatrol', name: 'Boundary Watch', description: 'The rebuilt watch post escorts another local gear delivery each shipment.', landmark: 'watch', stock: true },
  lanternhold: { quest: 'lanternholdLamp', name: 'Lantern Watch Beacon', description: 'The beacon lights the passage straight to the Lampworks.', landmark: 'beacon', route: 'lampworks' },
}

export function townDevelopment(character: Character, town: TownId) {
  const development = townDevelopments[town]
  return character.quests[development.quest]?.completed ? development : undefined
}
