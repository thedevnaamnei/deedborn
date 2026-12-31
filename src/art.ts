import clearing from '../assets/ruined-arch.png'
import troll from '../assets/moss-troll.png'

export { clearing, troll }

export function loadBattleArt() {
  return Promise.all([clearing, troll].map(source => {
    const image = new Image()
    image.src = source
    return image.decode()
  }))
}
