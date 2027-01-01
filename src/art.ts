import briarwood from '../assets/briarwood-map.webp'
import stonecut from '../assets/stonecut-map.webp'
import blackfen from '../assets/blackfen-map.webp'
import cinder from '../assets/cinder-map.webp'
import greyhaven from '../assets/greyhaven-map.webp'
import quarry from '../assets/quarry-map.webp'
import crypt from '../assets/crypt-map.webp'
import vault from '../assets/vault-map.webp'
import wolf from '../assets/wolf.webp'
import stone from '../assets/stone-guard.webp'
import wisp from '../assets/fen-wisp.webp'
import knight from '../assets/ash-knight.webp'
import whitepine from '../assets/whitepine-map.webp'
import rimegate from '../assets/rimegate-map.webp'
import glacier from '../assets/glacier-map.webp'
import crown from '../assets/crown-map.webp'
import spire from '../assets/spire-map.webp'
import snow from '../assets/snow-stage.webp'
import rimewolf from '../assets/rimewolf.webp'
import warden from '../assets/ice-warden.webp'
import revenant from '../assets/storm-revenant.webp'
import rootcellar from '../assets/rootcellar-map.webp'
import redwater from '../assets/redwater-map.webp'
import merewatch from '../assets/merewatch-map.webp'
import copperwood from '../assets/copperwood-map.webp'
import brassworks from '../assets/brassworks-map.webp'
import glasswaste from '../assets/glasswaste-map.webp'
import sunward from '../assets/sunward-map.webp'
import citadel from '../assets/high-citadel-map.webp'
import archive from '../assets/archive-map.webp'
import dust from '../assets/dust-stage.webp'
import stalker from '../assets/reed-stalker.webp'
import sentinel from '../assets/brass-sentinel.webp'
import sunRevenant from '../assets/sun-revenant.webp'
import forest from '../assets/forest-stage.webp'
import dungeon from '../assets/dungeon-stage.webp'
import type { EnemyId, MapId, Stage, TownId } from './world-data'

import clearing from '../assets/ruined-arch-stage.webp'
import troll from '../assets/moss-troll.png'
import hero from '../assets/hero-standee.webp'
import grain from '../assets/paper-grain.webp'
import skillIcons from '../assets/skill-icons.webp'
import heroHead from '../assets/hero-head.webp'
import swordBody from '../assets/sword-body.webp'
import spearBody from '../assets/spear-body.webp'
import weaponBody from '../assets/weapon-body.webp'
import paddedSwordBody from '../assets/padded-sword-body.webp'
import paddedSpearBody from '../assets/padded-spear-body.webp'
import paddedWeaponBody from '../assets/padded-weapon-body.webp'
import guildHall from '../assets/guild-hall.webp'
import guildmaster from '../assets/guildmaster.webp'
import townMap from '../assets/ashford-map.webp'
import fieldMap from '../assets/north-road-map.webp'
import goblin from '../assets/roadside-goblin.webp'
import mayorAshford from '../assets/mayor-ashford.webp'
import mayorGreyhaven from '../assets/mayor-greyhaven.webp'
import mayorRimegate from '../assets/mayor-rimegate.webp'
import mayorMerewatch from '../assets/mayor-merewatch.webp'
import mayorSunward from '../assets/mayor-sunward.webp'
import deedbornLogo from '../assets/deedborn-logo.webp'
import fordwatch from '../assets/fordwatch.webp'
import borderhaven from '../assets/borderhaven.webp'
import lanternhold from '../assets/lanternhold.webp'
import causeway from '../assets/causeway.webp'
import lockSentry from '../assets/lock-sentry.webp'
import moorRevenant from '../assets/moor-revenant.webp'
import beaconGuard from '../assets/beacon-construct.webp'
import vale from '../assets/vale.webp'
import mayorFord from '../assets/mayor-ford.webp'
import mayorBorder from '../assets/mayor-border.webp'
import mayorLantern from '../assets/mayor-lantern.webp'
import saltRoad from '../assets/salt-road.webp'
import reedBasin from '../assets/reed-basin.webp'
import oldBorder from '../assets/old-border.webp'
import highMoor from '../assets/high-moor.webp'
import beaconRoad from '../assets/beacon-road.webp'
import beaconRidge from '../assets/beacon-ridge.webp'
import lockVault from '../assets/lock-vault.webp'
import relayVault from '../assets/relay-vault.webp'
import lampworks from '../assets/lampworks.webp'

export { clearing, deedbornLogo, fieldMap, goblin, grain, guildHall, guildmaster, hero, heroHead, townMap, troll }

export const avatarBodies = {
  jerkin: { sword: swordBody, spear: spearBody, held: weaponBody },
  padded: { sword: paddedSwordBody, spear: paddedSpearBody, held: paddedWeaponBody },
}

export const mapArt: Record<MapId, string> = {
  ashford: townMap, 'north-road': fieldMap, rootcellar, briarwood, stonecut, blackfen, cinder, greyhaven, quarry, crypt, vault,
  whitepine, rimegate, glacier, crown, spire,
  redwater, merewatch, copperwood, brassworks, glasswaste, sunward, citadel, archive,
  'salt-road': saltRoad, 'reed-basin': reedBasin, 'old-border': oldBorder, 'high-moor': highMoor, 'beacon-road': beaconRoad,
  'beacon-ridge': beaconRidge, 'last-causeway': causeway, fordwatch, borderhaven, lanternhold, lockVault, relayVault, lampworks,
}
export const enemyArt: Record<EnemyId, string> = { goblin, troll, wolf, stone, wisp, knight, rimewolf, warden, revenant, stalker, sentinel, sunRevenant, lockSentry, moorRevenant, beaconGuard, vale }
export const battleArt: Record<Stage, string> = { clearing, forest, dungeon, snow, dust, causeway }
export const mayorArt: Record<TownId, string> = { ashford: mayorAshford, greyhaven: mayorGreyhaven, rimegate: mayorRimegate, merewatch: mayorMerewatch, sunward: mayorSunward, fordwatch: mayorFord, borderhaven: mayorBorder, lanternhold: mayorLantern }

const images = new Map<string, Promise<HTMLImageElement>>()

export function loadImage(source: string) {
  const existing = images.get(source)
  if (existing) return existing
  const image = new Image()
  image.src = source
  const ready = image.decode().then(() => image).catch(error => {
    images.delete(source)
    throw error
  })
  images.set(source, ready)
  return ready
}

export function loadGameArt() {
  return Promise.all([clearing, troll, goblin, hero, heroHead, grain, skillIcons, guildHall, guildmaster, townMap, fieldMap,
    ...Object.values(avatarBodies.jerkin), ...Object.values(avatarBodies.padded)].map(loadImage))
}
