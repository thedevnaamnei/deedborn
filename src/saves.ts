import { armorIds, faces, hairstyles, hairColors, skinColors, LEVEL_CAP, locations, skills, startingUpgrades, weaponIds, xpForLevel, type Character, type Weapon } from './game'

const databaseName = 'deedborn-game'
const savesStore = 'saves'
const slot = 'current'

export interface SaveRecord {
  schemaVersion: 2
  revision: number
  savedAt: string
  character: Character
}

type LegacySave = Omit<SaveRecord, 'schemaVersion' | 'character'> & {
  schemaVersion: 1
  character: Omit<Character, 'armor' | 'upgrades' | 'checkpoint'> & { checkpoint: 'camp'; upgrades: Record<'sword' | 'spear', 0 | 1> }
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
  const save = value as Partial<SaveRecord | LegacySave> | null
  const stored = save?.character
  const character = stored && save?.schemaVersion === 1 && stored.checkpoint === 'camp'
    ? { ...stored, armor: 'jerkin' as const, checkpoint: 'town' as const, xp: Math.floor(stored.xp / (40 * stored.level) * xpForLevel(stored.level)), upgrades: { ...startingUpgrades, ...stored.upgrades } }
    : stored as Character | undefined
  const avatar = character?.avatar
  const max = Number.MAX_SAFE_INTEGER
  if ((save?.schemaVersion !== 1 && save?.schemaVersion !== 2) || !integerBetween(save.revision, 1, max) || typeof save.savedAt !== 'string'
    || !character || typeof character.name !== 'string' || character.name.length < 1 || character.name.length > 24
    || !avatar || (avatar.body !== 'male' && avatar.body !== 'female')
    || !integerBetween(avatar.face, 0, faces.length - 1) || !integerBetween(avatar.hair, 0, hairstyles.length - 1)
    || !integerBetween(avatar.skin, 0, skinColors.length - 1) || !integerBetween(avatar.hairColor, 0, hairColors.length - 1)
    || !integerBetween(character.level, 1, LEVEL_CAP) || !integerBetween(character.xp, 0, max)
    || !Array.isArray(character.learned) || character.learned.length > character.level || new Set(character.learned).size !== character.learned.length
    || !character.learned.every(skill => Object.prototype.hasOwnProperty.call(skills, skill))
    || !weaponIds.includes(character.equipped) || !armorIds.includes(character.armor)
    || !weaponIds.every((weapon: Weapon) => integerBetween(character.upgrades?.[weapon], 0, 1))
    || !integerBetween(character.scrap, 0, max) || !integerBetween(character.victories, 0, max) || !Object.prototype.hasOwnProperty.call(locations, character.checkpoint)) {
    throw new Error('The local save could not be read. Check your browser storage and try again.')
  }
  return { schemaVersion: 2, revision: save.revision, savedAt: save.savedAt, character }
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
          saved = { schemaVersion: 2, revision: (current?.revision ?? 0) + 1, savedAt: new Date().toISOString(), character }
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
