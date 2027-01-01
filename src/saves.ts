import { armorIds, armors, faces, hairstyles, hairColors, skinColors, LEVEL_CAP, materialIds, potionIds, qualities, skills, STARTING_COINS, startingArmor, startingArmorUpgrades, startingMaterials, startingPotions, startingUpgrades, startingWeapons, stats, weaponIds, weapons, type Character } from './game'
import { isDungeon, isTown, mapIds, maps, type MapId } from './world-data'
import { blacksmiths, fitsMold, forgeMaterialIds, forgeMaterials, forgePatternIds, legacyMoldLevel, moldFor, moldIds, validForgeQuantities, type ForgeMaterial, type ForgePatternId, type ForgedGear } from './forge-data'
import { guildQuestIds, questFor, questIds, type QuestId, type QuestJournal } from './quests'
import { storySteps } from './story'
import { originalXpForLevel } from './progression'
import { migrateEquipment, validEquipment, type EquipmentState, type LegacyEquipment } from './equipment'
import { dungeonBranches, expeditionRoutes } from './expeditions'

const databaseName = 'deedborn-game'
const savesStore = 'saves'
export const saveSlots = [1, 2, 3] as const
export type SaveSlot = typeof saveSlots[number]
const saveKeys: Record<SaveSlot, string> = { 1: 'current', 2: 'character-2', 3: 'character-3' }
const schemaVersion = 13

export interface SaveRecord {
  schemaVersion: typeof schemaVersion
  revision: number
  savedAt: string
  character: Character
}

export type SaveSlotEntry = { slot: SaveSlot; record: SaveRecord | null; unavailable: boolean }

type LegacyCharacter = Omit<Character, keyof EquipmentState | 'dungeonBranch' | 'dungeonDepartedAt' | 'relics'> & LegacyEquipment
type ForgingState = Pick<LegacyCharacter, 'forgeMaterials' | 'forgedGear' | 'forgedWeapon' | 'forgedArmor' | 'nextForgeId'>
type OldCharacter = Omit<LegacyCharacter, keyof ForgingState | 'checkpoint' | 'mapId' | 'lastTown' | 'materials' | 'armorUpgrades' | 'dungeons' | 'spareWeapons' | 'spareArmor' | 'stores' | 'quests' | 'guildLettersRead' | 'storyStep' | 'storyLetterRead'> & {
  checkpoint: Character['checkpoint'] | 'camp'
  scrap: number
}

function emptyForging(): ForgingState {
  return { forgeMaterials: {}, forgedGear: [], forgedWeapon: null, forgedArmor: null, nextForgeId: 1 }
}

function migrate(stored: OldCharacter, version: number): LegacyCharacter {
  const checkpoint = stored.checkpoint === 'camp' ? 'town' : stored.checkpoint
  const { scrap, ...previous } = stored
  const character: LegacyCharacter = {
    ...previous,
    ...emptyForging(),
    checkpoint,
    mapId: checkpoint === 'field' ? 'north-road' : 'ashford',
    lastTown: 'ashford',
    dungeons: {},
    spareWeapons: {},
    spareArmor: {},
    stores: {},
    quests: {},
    guildLettersRead: [],
    storyStep: 0,
    storyLetterRead: -1,
    armor: version === 1 ? 'jerkin' : stored.armor,
    ownedWeapons: version < 3 ? [...startingWeapons] : stored.ownedWeapons,
    ownedArmor: version < 4 ? [...startingArmor] : stored.ownedArmor,
    cleared: version < 3 ? [] : stored.cleared,
    xp: version === 1 ? Math.floor(stored.xp / (40 * stored.level) * originalXpForLevel(stored.level)) : stored.xp,
    upgrades: { ...startingUpgrades, ...stored.upgrades },
    armorUpgrades: { ...startingArmorUpgrades },
    materials: { ...startingMaterials, scrap },
    coins: version < 5 ? STARTING_COINS : stored.coins,
    potions: version < 5 ? { ...startingPotions } : { ...startingPotions, ...stored.potions },
  }
  return character
}

function addGearRanks(character: LegacyCharacter): LegacyCharacter {
  return {
    ...character,
    ...emptyForging(),
    upgrades: { ...startingUpgrades, ...character.upgrades },
    armorUpgrades: { ...startingArmorUpgrades, ...character.armorUpgrades },
    spareWeapons: {},
    spareArmor: {},
    stores: {},
    quests: {},
  }
}

export class SaveConflict extends Error {
  constructor() {
    super('This save changed in another tab. Return to the menu and load the latest save.')
  }
}

function integerBetween(value: unknown, min: number, max: number): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= min && value <= max
}

function validateSave(value: unknown): SaveRecord | null {
  if (value === undefined) return null
  const save = value as { schemaVersion: number; revision: number; savedAt: string; character?: Character | LegacyCharacter | OldCharacter } | null
  let character: Character | undefined
  if (save?.character && save.schemaVersion === schemaVersion) character = save.character as Character
  else if (save?.character && integerBetween(save.schemaVersion, 1, schemaVersion - 1)) {
    let legacy: LegacyCharacter
    if (save.schemaVersion >= 9) legacy = save.character as LegacyCharacter
    else if (save.schemaVersion === 8) legacy = { ...save.character as LegacyCharacter, quests: {} }
    else if (save.schemaVersion === 7) {
      const stored = save.character as LegacyCharacter
      legacy = { ...stored, ...emptyForging(), quests: {}, upgrades: { ...startingUpgrades, ...stored.upgrades },
        armorUpgrades: { ...startingArmorUpgrades, ...stored.armorUpgrades } }
    }
    else if (save.schemaVersion === 6) legacy = addGearRanks(save.character as LegacyCharacter)
    else legacy = migrate(save.character as OldCharacter, save.schemaVersion)
    if (save.schemaVersion < 10) legacy = { ...legacy, guildLettersRead: [] }
    if (save.schemaVersion < 11) legacy = { ...legacy, storyStep: 0, storyLetterRead: -1,
      upgrades: { ...startingUpgrades, ...legacy.upgrades }, armorUpgrades: { ...startingArmorUpgrades, ...legacy.armorUpgrades } }
    if (save.schemaVersion < 12 && Array.isArray(legacy.forgedGear)) legacy = {
      ...legacy,
      forgedGear: legacy.forgedGear.map(gear => gear && ({
        ...gear, level: legacyMoldLevel(gear.mold) ?? 0, quantities: [1, 1],
      })),
    }
    if (validLegacyEquipment(legacy)) {
      const { equipped, armor, ownedWeapons, ownedArmor, spareWeapons, spareArmor, upgrades, armorUpgrades, forgedGear, forgedWeapon, forgedArmor, nextForgeId, ...progress } = legacy
      character = { ...progress, dungeonBranch: null, dungeonDepartedAt: null, relics: {}, ...migrateEquipment({ equipped, armor, ownedWeapons, ownedArmor, spareWeapons, spareArmor, upgrades, armorUpgrades, forgedGear, forgedWeapon, forgedArmor, nextForgeId }) }
      if (save.schemaVersion < 5 && Array.isArray(character.learned) && character.learned.every(skill => Object.hasOwn(skills, skill))) {
        const { health, mana } = stats(character)
        character.vitals = { health, mana, at: Date.now() }
      }
    }
  }
  const avatar = character?.avatar
  const max = Number.MAX_SAFE_INTEGER
  if (!save || !integerBetween(save.revision, 1, max) || typeof save.savedAt !== 'string'
    || !character || typeof character.name !== 'string' || character.name.length < 1 || character.name.length > 24
    || !avatar || (avatar.body !== 'male' && avatar.body !== 'female')
    || !integerBetween(avatar.face, 0, faces.length - 1) || !integerBetween(avatar.hair, 0, hairstyles.length - 1)
    || !integerBetween(avatar.skin, 0, skinColors.length - 1) || !integerBetween(avatar.hairColor, 0, hairColors.length - 1)
    || !integerBetween(character.level, 1, LEVEL_CAP) || !integerBetween(character.xp, 0, max)
    || !Array.isArray(character.learned) || character.learned.length > character.level || new Set(character.learned).size !== character.learned.length
    || !character.learned.every(skill => Object.prototype.hasOwnProperty.call(skills, skill))
    || !validEquipment(character, LEVEL_CAP)
    || !mapIds.includes(character.mapId) || !isTown(character.lastTown)
    || !['guild', 'town', 'field'].includes(character.checkpoint)
    || (maps[character.mapId].kind === 'town') !== (character.checkpoint !== 'field')
    || !validClears(character.mapId, character.cleared)
    || (character.dungeonBranch !== null && (!isDungeon(character.mapId) || !dungeonBranches.includes(character.dungeonBranch)))
    || (character.dungeonDepartedAt !== null && (!isDungeon(character.mapId) || !integerBetween(character.dungeonDepartedAt, 0, max)))
    || !character.relics || Object.entries(character.relics).some(([id, state]) => !Object.hasOwn(expeditionRoutes, id) || (state !== 'damaged' && state !== 'restored'))
    || !character.dungeons || Object.entries(character.dungeons).some(([id, visit]) =>
      !mapIds.includes(id as MapId) || !isDungeon(id as MapId) || !visit || !integerBetween(visit.departedAt, 0, max) || !validClears(id as MapId, visit.cleared)
      || (visit.branch != null && !dungeonBranches.includes(visit.branch)))
    || !character.stores || Object.entries(character.stores).some(([id, visit]) =>
      !isTown(id as MapId) || !visit || !integerBetween(visit.window, 0, max) || !visit.bought
      || Object.values(visit.bought).some(quantity => !integerBetween(quantity, 1, max)))
    || !materialIds.every(id => integerBetween(character.materials?.[id], 0, max))
    || !character.forgeMaterials || Object.entries(character.forgeMaterials).some(([id, count]) =>
      !forgeMaterialIds.includes(id as ForgeMaterial) || !integerBetween(count, 0, max))
    || !validQuests(character.quests)
    || !Array.isArray(character.guildLettersRead) || new Set(character.guildLettersRead).size !== character.guildLettersRead.length
    || !character.guildLettersRead.every(id => guildQuestIds.includes(id))
    || !integerBetween(character.storyStep, 0, storySteps.length) || !integerBetween(character.storyLetterRead, -1, Math.min(character.storyStep, storySteps.length - 1))
    || !integerBetween(character.victories, 0, max) || !integerBetween(character.coins, 0, max)
    || !potionIds.every(id => integerBetween(character.potions?.[id], 0, max))
    || !integerBetween(character.vitals?.at, 0, max) || !Number.isFinite(character.vitals.health) || character.vitals.health < 1
    || !Number.isFinite(character.vitals.mana) || character.vitals.mana < 0) {
    throw new Error('The local save could not be read. Check your browser storage and try again.')
  }
  return { schemaVersion, revision: save.revision, savedAt: save.savedAt, character }
}

function validClears(id: MapId, cleared: unknown) {
  const map = maps[id]
  return Array.isArray(cleared) && new Set(cleared).size === cleared.length
    && cleared.every(key => map.kind !== 'town' && map.encounters.some(encounter => encounter.id === key))
}

function validQuests(journal: QuestJournal) {
  return journal && typeof journal === 'object' && !Array.isArray(journal) && Object.entries(journal).every(([key, progress]) => {
    const id = key as QuestId
    if (!questIds.includes(id) || !progress || typeof progress.completed !== 'boolean') return false
    const { count } = questFor(id)
    return integerBetween(progress.count, 0, count) && (!progress.completed || progress.count === count)
  })
}

function validSpares<Id extends string>(counts: Partial<Record<Id, number>>, ids: readonly Id[], owned: readonly Id[]) {
  return Boolean(counts) && Object.entries(counts).every(([id, quantity]) =>
    ids.includes(id as Id) && integerBetween(quantity, 0, Number.MAX_SAFE_INTEGER) && (quantity === 0 || owned.includes(id as Id)))
}

function validLegacyEquipment(character: LegacyCharacter) {
  const { forgedGear, forgedWeapon, forgedArmor, nextForgeId, level } = character
  if (!weaponIds.includes(character.equipped) || !armorIds.includes(character.armor)
    || !Array.isArray(character.ownedWeapons) || (!forgedWeapon && !character.ownedWeapons.includes(character.equipped))
    || new Set(character.ownedWeapons).size !== character.ownedWeapons.length || !character.ownedWeapons.every(id => weaponIds.includes(id))
    || !Array.isArray(character.ownedArmor) || (!forgedArmor && !character.ownedArmor.includes(character.armor))
    || new Set(character.ownedArmor).size !== character.ownedArmor.length || !character.ownedArmor.every(id => armorIds.includes(id))
    || !validSpares(character.spareWeapons, weaponIds, character.ownedWeapons) || !validSpares(character.spareArmor, armorIds, character.ownedArmor)
    || !weaponIds.filter(id => id !== 'shortSword' && id !== 'buckler').every(id => integerBetween(character.upgrades?.[id], 0, qualities[weapons[id].quality].cap))
    || !armorIds.every(id => integerBetween(character.armorUpgrades?.[id], 0, qualities[armors[id].quality].cap))
    || !integerBetween(nextForgeId, 1, Number.MAX_SAFE_INTEGER) || !Array.isArray(forgedGear)) return false
  const seen = new Set<string>()
  for (const gear of forgedGear) {
    if (!gear || typeof gear.id !== 'string' || !/^f-[1-9]\d*$/.test(gear.id)
      || !integerBetween(Number(gear.id.slice(2)), 1, nextForgeId - 1) || seen.has(gear.id)
      || !moldIds.includes(gear.mold) || !Object.prototype.hasOwnProperty.call(qualities, gear.quality)
      || !validForgeRecipe(gear)
      || !integerBetween(gear.rank, 0, qualities[gear.quality].cap)
      || !Array.isArray(gear.mix) || gear.mix.length !== 2 || !gear.mix.every(id => forgeMaterialIds.includes(id))
      || !fitsMold(gear.mold, 0, gear.mix[0]) || !fitsMold(gear.mold, 1, gear.mix[1])
      || (gear.special !== null && (!forgeMaterialIds.includes(gear.special) || forgeMaterials[gear.special].family !== 'special'))) return false
    seen.add(gear.id)
  }
  const validSlot = (id: string | null, kind: 'weapon' | 'armor') =>
    id === null || forgedGear.some(gear => gear.id === id && moldFor(gear.mold).kind === kind && gear.level <= level)
  return validSlot(forgedWeapon, 'weapon') && validSlot(forgedArmor, 'armor')
}

function validForgeRecipe(gear: ForgedGear) {
  if (gear.town === undefined) return integerBetween(gear.level, 1, LEVEL_CAP) && gear.level === legacyMoldLevel(gear.mold) && Array.isArray(gear.quantities)
    && gear.quantities.length === 2 && gear.quantities.every(count => count === 1)
  if (!isTown(gear.town) || !forgePatternIds.includes(gear.mold as ForgePatternId)) return false
  const [low, high] = blacksmiths[gear.town].levels
  return integerBetween(gear.level, low, high) && validForgeQuantities(gear.town, gear.quantities)
}
function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(databaseName, 1)
    let blocked = false
    request.onupgradeneeded = () => request.result.createObjectStore(savesStore)
    request.onblocked = () => {
      blocked = true
      reject(new Error('The save database is busy. Close other Deedborn tabs and try again.'))
    }
    request.onerror = () => reject(new Error('Browser storage is unavailable. Allow site storage and try again.'))
    request.onsuccess = () => {
      if (blocked) request.result.close()
      else resolve(request.result)
    }
  })
}

export async function readSave(slot: SaveSlot = 1): Promise<SaveRecord | null> {
  const db = await openDatabase()
  try {
    return await new Promise((resolve, reject) => {
      const request = db.transaction(savesStore, 'readonly').objectStore(savesStore).get(saveKeys[slot])
      request.onerror = () => reject(new Error('The save could not be opened. Try again.'))
      request.onsuccess = () => {
        try { resolve(validateSave(request.result)) }
        catch (error) { reject(error) }
      }
    })
  } finally {
    db.close()
  }
}

export async function readSaveSlots(): Promise<SaveSlotEntry[]> {
  const db = await openDatabase()
  try {
    const store = db.transaction(savesStore, 'readonly').objectStore(savesStore)
    return await Promise.all(saveSlots.map(slot => new Promise<SaveSlotEntry>((resolve, reject) => {
      const request = store.get(saveKeys[slot])
      request.onerror = () => reject(new Error('The character saves could not be opened. Try again.'))
      request.onsuccess = () => {
        try { resolve({ slot, record: validateSave(request.result), unavailable: false }) }
        catch { resolve({ slot, record: null, unavailable: true }) }
      }
    })))
  } finally {
    db.close()
  }
}

export async function writeSave(character: Character, expectedRevision: number | null, slot: SaveSlot = 1): Promise<SaveRecord> {
  const db = await openDatabase()
  try {
    return await new Promise((resolve, reject) => {
      const transaction = db.transaction(savesStore, 'readwrite')
      const store = transaction.objectStore(savesStore)
      const key = saveKeys[slot]
      const read = store.get(key)
      let saved: SaveRecord
      let issue: unknown = new Error('Your progress could not be saved. Try again.')
      read.onsuccess = () => {
        try {
          const current = validateSave(read.result)
          if ((current?.revision ?? null) !== expectedRevision) throw new SaveConflict()
          saved = { schemaVersion, revision: (current?.revision ?? 0) + 1, savedAt: new Date().toISOString(), character }
          validateSave(saved)
          store.put(saved, key)
        } catch (error) {
          issue = error
          transaction.abort()
        }
      }
      transaction.oncomplete = () => resolve(saved)
      transaction.onabort = () => reject(issue)
    })
  } finally {
    db.close()
  }
}
