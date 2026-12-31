import { armorIds, faces, hairstyles, hairColors, skinColors, LEVEL_CAP, locations, northRoad, potionIds, skills, STARTING_COINS, startingArmor, startingPotions, startingUpgrades, startingWeapons, stats, weaponIds, xpForLevel, type Character, type Weapon } from './game'

const databaseName = 'deedborn-game'
const savesStore = 'saves'
const slot = 'current'

export interface SaveRecord {
  schemaVersion: 5
  revision: number
  savedAt: string
  character: Character
}

type PreRecoveryCharacter = Omit<Character, 'coins' | 'potions' | 'vitals'>
type OldCharacter = Omit<PreRecoveryCharacter, 'ownedWeapons' | 'ownedArmor' | 'cleared' | 'upgrades'>
type LegacySave = Omit<SaveRecord, 'schemaVersion' | 'character'> & {
  schemaVersion: 1
  character: Omit<OldCharacter, 'armor' | 'checkpoint'> & { checkpoint: 'camp'; upgrades: Record<'sword' | 'spear', 0 | 1> }
}
type PreviousSave = Omit<SaveRecord, 'schemaVersion' | 'character'> & {
  schemaVersion: 2
  character: OldCharacter & { upgrades: Record<Exclude<Weapon, 'club' | 'maul'>, 0 | 1> }
}
type EncounterSave = Omit<SaveRecord, 'schemaVersion' | 'character'> & {
  schemaVersion: 3
  character: Omit<PreRecoveryCharacter, 'ownedArmor' | 'upgrades'> & { upgrades: Record<Exclude<Weapon, 'maul'>, 0 | 1> }
}
type PreRecoverySave = Omit<SaveRecord, 'schemaVersion' | 'character'> & { schemaVersion: 4; character: PreRecoveryCharacter }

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
  const save = value as Partial<SaveRecord | LegacySave | PreviousSave | EncounterSave | PreRecoverySave> | null
  let character: PreRecoveryCharacter | undefined
  if (save?.schemaVersion === 1 && save.character?.checkpoint === 'camp') {
    const stored = save.character
    character = { ...stored, armor: 'jerkin', checkpoint: 'town', xp: Math.floor(stored.xp / (40 * stored.level) * xpForLevel(stored.level)), upgrades: { ...startingUpgrades, ...stored.upgrades }, cleared: [], ownedWeapons: [...startingWeapons], ownedArmor: [...startingArmor] }
  } else if (save?.schemaVersion === 2 && save.character) {
    const stored = save.character
    character = { ...stored, upgrades: { ...startingUpgrades, ...stored.upgrades }, cleared: [], ownedWeapons: [...startingWeapons], ownedArmor: [...startingArmor] }
  } else if (save?.schemaVersion === 3 && save.character) {
    const stored = save.character
    character = { ...stored, upgrades: { ...startingUpgrades, ...stored.upgrades }, ownedArmor: [...startingArmor] }
  } else if (save?.schemaVersion === 4 || save?.schemaVersion === 5) {
    character = save.character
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
    || !Array.isArray(character.cleared) || new Set(character.cleared).size !== character.cleared.length
    || !character.cleared.every(id => northRoad.encounters.some(encounter => encounter.id === id))
    || !weaponIds.every((weapon: Weapon) => integerBetween(character.upgrades?.[weapon], 0, 1))
    || !integerBetween(character.scrap, 0, max) || !integerBetween(character.victories, 0, max) || !Object.prototype.hasOwnProperty.call(locations, character.checkpoint)) {
    throw new Error('The local save could not be read. Check your browser storage and try again.')
  }
  if (save.schemaVersion !== 5) {
    const migrated: Character = { ...character, coins: STARTING_COINS, potions: { ...startingPotions }, vitals: { health: 1, mana: 0, at: Date.now() } }
    const { health, mana } = stats(migrated)
    return { schemaVersion: 5, revision: save.revision, savedAt: save.savedAt, character: { ...migrated, vitals: { ...migrated.vitals, health, mana } } }
  }
  const current = save.character!
  if (!integerBetween(current.coins, 0, max) || !potionIds.every(id => integerBetween(current.potions?.[id], 0, max)) || !integerBetween(current.vitals?.at, 0, max)
    || !Number.isFinite(current.vitals.health) || current.vitals.health < 1 || !Number.isFinite(current.vitals.mana) || current.vitals.mana < 0) {
    throw new Error('The local save could not be read. Check your browser storage and try again.')
  }
  return { schemaVersion: 5, revision: save.revision, savedAt: save.savedAt, character: current }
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
          saved = { schemaVersion: 5, revision: (current?.revision ?? 0) + 1, savedAt: new Date().toISOString(), character }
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
