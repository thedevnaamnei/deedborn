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
import forest from '../assets/forest-stage.webp'
import dungeon from '../assets/dungeon-stage.webp'
import type { EnemyId, MapId, Stage } from './world-data'

import clearing from '../assets/ruined-arch-stage.webp'
import troll from '../assets/moss-troll.png'
import hero from '../assets/hero-standee.webp'
import grain from '../assets/paper-grain.webp'
import skillIcons from '../assets/skill-icons.webp'
import swordBody from '../assets/sword-body.webp'
import spearBody from '../assets/spear-body.webp'
import weaponBody from '../assets/weapon-body.webp'
import guildHall from '../assets/guild-hall.webp'
import guildmaster from '../assets/guildmaster.webp'
import townMap from '../assets/ashford-map.webp'
import fieldMap from '../assets/north-road-map.webp'
import goblin from '../assets/roadside-goblin.webp'

export { clearing, fieldMap, goblin, grain, guildHall, guildmaster, hero, spearBody, swordBody, townMap, troll, weaponBody }

export const mapArt: Record<MapId, string> = {
  ashford: townMap, 'north-road': fieldMap, briarwood, stonecut, blackfen, cinder, greyhaven, quarry, crypt, vault,
  whitepine, rimegate, glacier, crown, spire,
}
export const enemyArt: Record<EnemyId, string> = { goblin, troll, wolf, stone, wisp, knight, rimewolf, warden, revenant }
export const battleArt: Record<Stage, string> = { clearing, forest, dungeon, snow }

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
  return Promise.all([clearing, troll, goblin, hero, grain, skillIcons, swordBody, spearBody, weaponBody, guildHall, guildmaster, townMap, fieldMap].map(loadImage))
}
