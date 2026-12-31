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
