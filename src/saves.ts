import { armorIds, armors, faces, hairstyles, hairColors, skinColors, LEVEL_CAP, materialIds, potionIds, qualities, skills, STARTING_COINS, startingArmor, startingArmorUpgrades, startingMaterials, startingPotions, startingUpgrades, startingWeapons, stats, weaponIds, weapons, xpForLevel, type Character } from './game'
import { isDungeon, isTown, mapIds, maps, type MapId } from './world-data'

const databaseName = 'deedborn-game'
const savesStore = 'saves'
const slot = 'current'
const schemaVersion = 7

export interface SaveRecord {
  schemaVersion: typeof schemaVersion
  revision: number
  savedAt: string
  character: Character
}

type OldCharacter = Omit<Character, 'checkpoint' | 'mapId' | 'lastTown' | 'materials' | 'armorUpgrades' | 'dungeons' | 'spareWeapons' | 'spareArmor' | 'stores'> & {
  checkpoint: Character['checkpoint'] | 'camp'
  scrap: number
}

function migrate(stored: OldCharacter, version: number): Character {
  const checkpoint = stored.checkpoint === 'camp' ? 'town' : stored.checkpoint
  const { scrap, ...previous } = stored
  const character: Character = {
    ...previous,
    checkpoint,
    mapId: checkpoint === 'field' ? 'north-road' : 'ashford',
    lastTown: 'ashford',
    dungeons: {},
    spareWeapons: {},
    spareArmor: {},
    stores: {},
    armor: version === 1 ? 'jerkin' : stored.armor,
    ownedWeapons: version < 3 ? [...startingWeapons] : stored.ownedWeapons,
    ownedArmor: version < 4 ? [...startingArmor] : stored.ownedArmor,
    cleared: version < 3 ? [] : stored.cleared,
    xp: version === 1 ? Math.floor(stored.xp / (40 * stored.level) * xpForLevel(stored.level)) : stored.xp,
    upgrades: { ...startingUpgrades, ...stored.upgrades },
    armorUpgrades: { ...startingArmorUpgrades },
    materials: { ...startingMaterials, scrap },
    coins: version < 5 ? STARTING_COINS : stored.coins,
    potions: version < 5 ? { ...startingPotions } : { ...startingPotions, ...stored.potions },
  }
  if (version < 5 && armorIds.includes(character.armor) && weaponIds.includes(character.equipped) && Array.isArray(character.learned) && character.learned.every(skill => Object.prototype.hasOwnProperty.call(skills, skill))) {
    const { health, mana } = stats(character)
    character.vitals = { health, mana, at: Date.now() }
  }
  return character
}

function addGearRanks(character: Character): Character {
  return {
    ...character,
    upgrades: { ...startingUpgrades, ...character.upgrades },
    armorUpgrades: { ...startingArmorUpgrades, ...character.armorUpgrades },
    spareWeapons: {},
    spareArmor: {},
    stores: {},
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
  const save = value as { schemaVersion: number; revision: number; savedAt: string; character?: Character | OldCharacter } | null
  let character: Character | undefined
  if (save?.character && integerBetween(save.schemaVersion, 1, schemaVersion)) {
    if (save.schemaVersion === schemaVersion) character = save.character as Character
    else if (save.schemaVersion === 6) character = addGearRanks(save.character as Character)
    else character = migrate(save.character as OldCharacter, save.schemaVersion)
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
    || !weaponIds.includes(character.equipped) || !armorIds.includes(character.armor)
    || !Array.isArray(character.ownedWeapons) || !character.ownedWeapons.includes(character.equipped) || new Set(character.ownedWeapons).size !== character.ownedWeapons.length
    || !character.ownedWeapons.every(weapon => weaponIds.includes(weapon))
    || !Array.isArray(character.ownedArmor) || !character.ownedArmor.includes(character.armor) || new Set(character.ownedArmor).size !== character.ownedArmor.length
    || !character.ownedArmor.every(armor => armorIds.includes(armor))
    || !validSpares(character.spareWeapons, weaponIds, character.ownedWeapons)
    || !validSpares(character.spareArmor, armorIds, character.ownedArmor)
    || !mapIds.includes(character.mapId) || !isTown(character.lastTown)
    || !['guild', 'town', 'field'].includes(character.checkpoint)
    || (maps[character.mapId].kind === 'town') !== (character.checkpoint !== 'field')
    || !validClears(character.mapId, character.cleared)
    || !character.dungeons || Object.entries(character.dungeons).some(([id, visit]) =>
      !mapIds.includes(id as MapId) || !isDungeon(id as MapId) || !visit || !integerBetween(visit.departedAt, 0, max) || !validClears(id as MapId, visit.cleared))
    || !character.stores || Object.entries(character.stores).some(([id, visit]) =>
      !isTown(id as MapId) || !visit || !integerBetween(visit.window, 0, max) || !visit.bought
      || Object.values(visit.bought).some(quantity => !integerBetween(quantity, 1, max)))
    || !weaponIds.every(id => integerBetween(character.upgrades?.[id], 0, qualities[weapons[id].quality].cap))
    || !armorIds.every(id => integerBetween(character.armorUpgrades?.[id], 0, qualities[armors[id].quality].cap))
    || !materialIds.every(id => integerBetween(character.materials?.[id], 0, max))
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

function validSpares<Id extends string>(counts: Partial<Record<Id, number>>, ids: readonly Id[], owned: readonly Id[]) {
  return Boolean(counts) && Object.entries(counts).every(([id, quantity]) =>
    ids.includes(id as Id) && integerBetween(quantity, 0, Number.MAX_SAFE_INTEGER) && (quantity === 0 || owned.includes(id as Id)))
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

export async function readSave(): Promise<SaveRecord | null> {
  const db = await openDatabase()
  try {
    return await new Promise((resolve, reject) => {
      const request = db.transaction(savesStore, 'readonly').objectStore(savesStore).get(slot)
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

export async function writeSave(character: Character, expectedRevision: number | null): Promise<SaveRecord> {
  const db = await openDatabase()
  try {
    return await new Promise((resolve, reject) => {
      const transaction = db.transaction(savesStore, 'readwrite')
      const store = transaction.objectStore(savesStore)
      const read = store.get(slot)
      let saved: SaveRecord
      let issue: unknown = new Error('Your progress could not be saved. Try again.')
      read.onsuccess = () => {
        try {
          const current = validateSave(read.result)
          if ((current?.revision ?? null) !== expectedRevision) throw new SaveConflict()
          saved = { schemaVersion, revision: (current?.revision ?? 0) + 1, savedAt: new Date().toISOString(), character }
          store.put(saved, slot)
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
