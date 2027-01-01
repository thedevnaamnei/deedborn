import type { Character, ItemReward } from './game'
import { maps, type Encounter, type MapId, type TownId } from './world-data'

export const chapters = [
  { title: 'The Empty Wagon', level: 1 }, { title: 'The Missing Lamps', level: 4 }, { title: 'The Winter Ledger', level: 14 },
  { title: 'The Last Ferry', level: 31 }, { title: 'The Sealed Orders', level: 41 }, { title: 'Open Water', level: 51 },
  { title: 'The Broken Relay', level: 65 }, { title: 'The Towns’ Answer', level: 79 }, { title: 'The Open Road', level: 93 },
] as const

export interface StoryStep {
  chapter: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9
  title: string
  destination: MapId | 'guild'
  objective: string
  text: readonly string[]
  speaker?: TownId | 'elowen' | 'vale'
  encounter?: Encounter
  minLevel?: number
  evidence?: string
  letter?: string
  reward?: { xpLevels?: number; coins: number; items?: readonly ItemReward[] }
}

const scene = (id: string, place: string, enemy: Encounter['enemy'], level: number, stage: Encounter['stage'], name?: string): Encounter =>
  ({ id: `story-${id}`, place, enemy, level, x: 0, y: 0, stage, name, story: true })

export const storySteps: readonly StoryStep[] = [
  { chapter: 1, title: 'A Word from Elowen', destination: 'guild', speaker: 'elowen', objective: 'Speak to Elowen about the missing caravan.',
    letter: 'A driver returned through the North Gate alone. His wagons ought to have been behind him. Come to the Guild Hall when you can. I need someone I can trust to find them.',
    text: ['The driver swears the road lamps went out all at once. He found his way back by the river and left the crew sheltering at the Ruined Arch.', 'Follow the old wheel ruts. Bring the people home first. We can ask who let the lamps fail once they’re safe.'] },
  { chapter: 1, title: 'Tracks at the Arch', destination: 'north-road', objective: 'Search the wreck by the Ruined Arch and rescue the crew.',
    text: ['The wagon is empty. Behind its axle, fresh chisel marks cross the face of the wardstone. An unfamiliar witness mark is still visible beneath them.', 'Someone calls from the ditch. A goblin is picking its way toward the hiding place.'],
    encounter: scene('arch', 'Wreck at the Ruined Arch', 'goblin', 1, 'clearing'), evidence: 'The wardstone at the Ruined Arch was cut by hand.' },
  { chapter: 1, title: 'Bring Them Home', destination: 'ashford', speaker: 'ashford', objective: 'Bring the rescued caravan crew to Mayor Mira.',
    text: ['Good. Let them sit by the hearth. We’ll worry about the lost sacks once they’re fed.', 'The driver found a stamped repair order under the wagon. Rowan’s masons use that stamp. Take it to Greyhaven and ask why anyone was working past the old arch.'],
    evidence: 'Stamped Repair Order', reward: { coins: 4, items: [{ kind: 'potion', id: 'smallHealth' }, { kind: 'potion', id: 'smallMana' }] } },
  { chapter: 2, title: 'The Lamplighter’s Route', destination: 'greyhaven', speaker: 'greyhaven', objective: 'Show Mayor Rowan the Stamped Repair Order.',
    text: ['That’s our stamp, but this order came down from the road watch. Find the lamplighter. She took the old bridge through Briarwood after her crew was sent home.'] },
  { chapter: 2, title: 'A Light at the Bridge', destination: 'briarwood', objective: 'Find the lamplighter at Briar Crossing.',
    text: ['The lamplighter is stranded between the bridge posts. A wolf has pinned her against the dropped gate. She throws you the lantern while she holds the chain.'],
    encounter: scene('bridge', 'Briar Crossing', 'wolf', 5, 'forest') },
  { chapter: 2, title: 'The Fen Crossing', destination: 'blackfen', objective: 'Defend the lamplighter while she restores the fen crossing.',
    text: ['The old lamp takes a spark. Beyond it, a wisp presses in through the fog. Give the lamplighter time to close the glass and relight the crossing.'],
    encounter: scene('fen', 'Fen Crossing', 'wisp', 10, 'forest') },
  { chapter: 2, title: 'The Watch’s Seal', destination: 'greyhaven', speaker: 'greyhaven', objective: 'Report the restored crossing to Mayor Rowan.',
    text: ['The lamplighter says her wick supplies were loaded onto a convoy for Cinder Heights. The watch’s seal is on the manifest. Follow that route and ask Svala who was expecting it.'],
    evidence: 'Winter Convoy Manifest', reward: { xpLevels: .13, coins: 12, items: [{ kind: 'potion', id: 'largeHealth' }] } },
  { chapter: 3, title: 'The Winter Account', destination: 'rimegate', speaker: 'rimegate', objective: 'Compare convoy records with Mayor Svala.',
    text: ['That winter was bitter. The convoy brought medicine and kept the north road open. I signed for it.', 'This newer order carries the same seal. By then the frost had lifted. If we relight the old beacon, the winter villages can signal again. Take this lens.'], evidence: 'Repaired Beacon Lens' },
  { chapter: 3, title: 'Light the Beacon', destination: 'crown', objective: 'Fit Svala’s lens and hold Broken Beacon.',
    text: ['The repaired lens clicks into the bracket. A relic of the old watch cuts across the stair as you reach for the lamp. Hold the landing until the light takes.'],
    encounter: scene('beacon', 'Broken Beacon', 'revenant', 28, 'snow') },
  { chapter: 3, title: 'An Answer Downriver', destination: 'rimegate', speaker: 'rimegate', objective: 'Tell Svala what you saw from the beacon.',
    text: ['A light came back from Merewatch, then disappeared beneath the ridge.', 'Tern’s people depend on that ferry. Take a copy of the newer order and find out what closed their crossing.'], evidence: 'Winter Ledger', reward: { xpLevels: .18, coins: 24, items: [{ kind: 'potion', id: 'highMana' }, { kind: 'material', id: 'silver', count: 2 }] } },
  { chapter: 4, title: 'The Last Ferry', destination: 'merewatch', speaker: 'merewatch', objective: 'Ask Mayor Tern how to reopen the ferry landing.',
    text: ['There’s medicine on the boat and people waiting on this bank. The watch took our repair fittings north.', 'I can get the landing chain loose. Keep the bank clear when I call to the ferry crew.'] },
  { chapter: 4, title: 'Hold the Landing', destination: 'redwater', objective: 'Clear the ferry landing before the supply boat arrives.',
    text: ['The ferry bell rings from the fog. A stalker cuts between the boat and the steps. Hold the landing while Tern’s crew hauls the boat in.'],
    encounter: scene('ferry', 'Lost Ferry Landing', 'stalker', 33, 'forest') },
  { chapter: 4, title: 'Where the Iron Went', destination: 'copperwood', objective: 'Read the shipment marker beside the unused repair fittings.',
    text: ['The fittings lie under a torn tarp. A lead tag names the High Citadel quartermaster and bears Marshal Vale’s countersign. The latest date is this week.', 'Tern sends a ferry runner ahead to warn Nahla. The convoy will need an escort through the Glasswaste.'], evidence: 'Copperwood Shipment Tag', reward: { xpLevels: .16, coins: 32, items: [{ kind: 'potion', id: 'highHealth' }] } },
  { chapter: 5, title: 'The Cut Routes', destination: 'sunward', speaker: 'sunward', objective: 'Bring the shipment tag to Mayor Nahla.',
    text: ['Vale’s watch has kept our main road open. I agreed to the first closures. No one told me the ferry towns would still be cut off in spring.', 'Bring the convoy in from Long Dune. Once it’s safe, my clerk will let you into the citadel’s records annex.'] },
  { chapter: 5, title: 'Escort the Convoy', destination: 'glasswaste', objective: 'Guard Nahla’s convoy at Long Dune.',
    text: ['A spear scrapes against the wagon’s iron rim. The lead driver draws across the road to shelter the second cart. Clear the way so they can reach Sunward.'],
    encounter: scene('convoy', 'Long Dune', 'sunRevenant', 44, 'dust') },
  { chapter: 5, title: 'The Sealed Orders', destination: 'citadel', objective: 'Secure the signed Closure Orders in the records annex.',
    text: ['A sentry watches the archives annex. Behind it, a fresh bundle of papers bears Vale’s seal. The lock on the bundle is the same pattern as the lead tags.'],
    encounter: scene('orders', 'High Citadel Records Annex', 'sentinel', 50, 'dungeon', 'Annex Sentry'), evidence: 'Vale’s Closure Orders' },
  { chapter: 5, title: 'Copies for the Towns', destination: 'sunward', speaker: 'sunward', objective: 'Take the Closure Orders to Mayor Nahla.',
    text: ['These orders diverted every spare crew west. I’ll have my clerk make copies for Elowen and the mayors.', 'Fordwatch still has a route by water. Bring their mayor a copy and see whether the boats can run again.'], reward: { xpLevels: .25, coins: 55, items: [{ kind: 'potion', id: 'superiorHealth' }, { kind: 'material', id: 'core', count: 2 }] } },
  { chapter: 6, title: 'A Safe Berth', destination: 'fordwatch', speaker: 'fordwatch', objective: 'Show the Closure Orders to Mayor Corin in Fordwatch.',
    letter: 'Nahla’s copies are on my desk. Fordwatch can bring medicine through the basin if someone gets that lock open. Show their mayor what you found. The guild will stand behind you.',
    text: ['We still have boats. We lost the lower lock when the watch pulled the last crew.', 'I’ll send a ferryman to the lock. Open the gate and keep the barge out of reach of whatever has taken the pier.'] },
  { chapter: 6, title: 'Keep the Barges Moving', destination: 'reed-basin', objective: 'Open the lower lock and protect the medicine barge.',
    text: ['You pull the winding lever, and the gate shudders up. A sentry lurches out of the water as the medicine barge comes level with the pier.'],
    encounter: scene('lock', 'Lower Lock', 'lockSentry', 59, 'forest') },
  { chapter: 6, title: 'A Boat for Every Landing', destination: 'fordwatch', speaker: 'fordwatch', objective: 'Tell Corin that the medicine barge reached the basin.',
    text: ['The boat is through. I’ll keep sending them while there’s fuel enough.', 'Find the relay crew beyond the old boundary. Once the northern lamps are lit, I can promise every landing a boat.'], evidence: 'Fordwatch Supply Agreement', reward: { xpLevels: .22, coins: 68, items: [{ kind: 'potion', id: 'superiorHealth', count: 2 }] } },
  { chapter: 7, title: 'The Relay Crew', destination: 'borderhaven', speaker: 'borderhaven', objective: 'Ask Mayor Wren where the withdrawn relay crew is camped.',
    text: ['Vale sent the crew home without pay. Most would go back if someone brought tools to the post. Look for their camp near the long wall along Old Border Road.'] },
  { chapter: 7, title: 'Bring the Crew Back', destination: 'old-border', objective: 'Clear the abandoned watch camp and recover the spare lens.',
    text: ['The crew is sheltering under the long wall. They saved the spare lens, but something is pacing between the tents. Clear the camp so they can carry the lens to the relay.'],
    encounter: scene('relay-crew', 'The Long Wall', 'moorRevenant', 67, 'forest'), evidence: 'Spare Relay Lens' },
  { chapter: 7, title: 'The Broken Relay', destination: 'high-moor', objective: 'Fit the spare lens and hold the post until the crew lights it.',
    text: ['The relay crew fits the lens. Below, a revenant follows the light uphill. Hold the stair until the crew can raise the signal.'],
    encounter: scene('relay', 'The Broken Relay', 'moorRevenant', 76, 'snow') },
  { chapter: 7, title: 'The Signal North', destination: 'borderhaven', speaker: 'borderhaven', objective: 'Tell Wren which towns answered the signal.',
    text: ['Three towns have answered. Fordwatch can follow the lights now. I’m sending two road crews to Lanternhold.', 'Elowen is waiting for you there. Take our commitment with you.'], evidence: 'Borderhaven Crew Pledge', reward: { xpLevels: .23, coins: 84, items: [{ kind: 'material', id: 'core', count: 3 }, { kind: 'potion', id: 'superiorMana' }] } },
  { chapter: 8, title: 'The Towns’ Answer', destination: 'lanternhold', speaker: 'elowen', objective: 'Meet Elowen and the wardkeepers in Lanternhold.',
    letter: 'The relays are lit. I have the towns’ pledges in hand and am making for Lanternhold. Come and help us put the crossing back into everyone’s keeping.',
    text: ['Corin will send boats. Wren has crews. Svala promises medicine. Nahla is funding the first convoy.', 'Mayor Venn can keep the beacons lit. First we need somewhere for the wagons to gather. Vale’s picket still holds the ridge.'] },
  { chapter: 8, title: 'The Last Order', destination: 'beacon-ridge', objective: 'Clear the watch picket at the causeway approach.',
    text: ['A road guard waits at the picket. A new order is nailed to the rail. The last crossing will close when the convoy arrives. Clear the picket so the wagons have somewhere to gather.'],
    encounter: scene('picket', 'Watch Picket', 'beaconGuard', 88, 'clearing', 'Ridge Picket Guard'), evidence: 'Order to Seal the Last Crossing' },
  { chapter: 8, title: 'Gather the Convoy', destination: 'lanternhold', speaker: 'lanternhold', objective: 'Give the signal to Mayor Venn.',
    text: ['The wagons are ready. Vale sent a rider offering safe passage for those wagons alone. Everyone else would still face a shut gate tomorrow.', 'We can keep this crossing open. Take our answer to the causeway.'], reward: { xpLevels: .25, coins: 105, items: [{ kind: 'potion', id: 'superiorHealth', count: 2 }, { kind: 'potion', id: 'superiorMana', count: 2 }] } },
  { chapter: 9, title: 'The Last Crossing', destination: 'last-causeway', objective: 'Secure the supply ramp for the convoy.',
    text: ['The first wagon is already on the bridge. A beacon guard drops onto the supply ramp and wedges its hammer into the track. Take the ramp before the watch shuts the gate.'],
    encounter: scene('ramp', 'Supply Ramp', 'beaconGuard', 94, 'clearing') },
  { chapter: 9, title: 'The Open Road', destination: 'last-causeway', minLevel: 99, speaker: 'vale', objective: 'Confront Marshal Vale at the bridge gate.',
    text: ['I can put your wagons across today. I can keep that one promise. Tell me how you’ll keep a dozen.', 'You give Vale the towns’ commitments. Vale reads the names and sets the sheet aside. Behind the gate, the watch waits for the order.'],
    encounter: scene('vale', 'Last Causeway Bridge Gate', 'vale', 99, 'causeway') },
  { chapter: 9, title: 'Raise the Gate', destination: 'last-causeway', speaker: 'vale', objective: 'Raise the bridge gate and see the convoy across.',
    text: ['Vale calls to the watch. They step aside, and the gate rises one link at a time.', 'The driver from Ashford steers the first wagon across. Behind it come the medicine carts, the repair crews, and a ferry family carrying everything they own.'] },
  { chapter: 9, title: 'The Road Charter', destination: 'guild', speaker: 'elowen', objective: 'Return to Elowen and sign the restored Road Charter.',
    text: ['Mira’s first shipment came back through the North Gate this morning. The driver says it’s the first time in months he’s seen every lamp lit.', 'Elowen lays out the charter and adds your name beside the towns’ seals. Under them is the same old witness mark you saw at the Ruined Arch. Elowen takes a rubbing and puts it aside to study.', 'The road is open. This time, all of us will keep it that way.'],
    evidence: 'The Restored Road Charter', reward: { coins: 200, items: [{ kind: 'armor', id: 'charterMantle' }, { kind: 'material', id: 'core', count: 4 }] } },
]

export function currentStory(character: Character): StoryStep | undefined {
  return storySteps[character.storyStep]
}

export function storyLevel(step: StoryStep) {
  return step.minLevel ?? chapters[step.chapter - 1].level
}

export function storyDestination(step: StoryStep) {
  return step.destination === 'guild' ? 'Ashford Guild Hall' : maps[step.destination].name
}

export function atStoryDestination(character: Character, step: StoryStep, screen: 'guild' | 'town' | 'field') {
  return character.level >= storyLevel(step) && (step.destination === 'guild'
    ? screen === 'guild' && character.mapId === 'ashford'
    : screen !== 'guild' && character.mapId === step.destination)
}

export function storyLetter(character: Character) {
  const step = currentStory(character)
  return step && character.level >= storyLevel(step) ? step.letter : undefined
}
