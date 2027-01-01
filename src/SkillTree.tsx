import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import { isSkillReachable, learnSkill, skillLinks, skills, type Character, type Skill, type SkillPoint } from './game'
import { lateSkillPoints } from './late-skills'

const points: Record<SkillPoint, [number, number, string]> = {
  ...lateSkillPoints,
  start: [740, 535, '✦'], guard: [704, 358, '⛨'], brace: [562, 232, '⛨'], plating: [536, 421, '◈'], ironhide: [389, 342, '◈'], counter: [439, 152, '✹'],
  steady: [870, 360, '✥'], bash: [815, 236, '✹'], force: [959, 514, '✦'], momentum: [1051, 369, '✧'], edge: [1017, 180, '⚔'],
  vigor: [536, 586, '✚'], hardiness: [330, 532, '✚'], mend: [409, 705, '✚'], fieldcraft: [277, 789, '✧'], reserve: [447, 894, '❖'],
  focus: [655, 720, '❖'], kindle: [660, 883, '✹'], embers: [552, 1012, '✧'], spark: [784, 1035, '✦'],
  precision: [933, 638, '✥'], severity: [1091, 610, '✹'], trip: [841, 755, '↪'], footwork: [903, 926, '✧'], aim: [1095, 891, '✥'],
  bulwark: [307, 215, '◈'], ironWall: [233, 114, '◈'], ironBrawn: [337, 59, '✚'], firmFooting: [158, 263, '◈'], veteranWard: [105, 149, '✚'],
  keenSteel: [1148, 220, '✦'], hammerHand: [1245, 289, '✦'], battleRhythm: [1330, 180, '✥'], press: [1266, 416, '✦'], hardBlow: [1384, 337, '✹'],
  roadHeart: [194, 505, '✚'], secondWind: [112, 647, '✚'], breathingRoom: [133, 789, '❖'], tonicLore: [205, 926, '✚'], wellKeeping: [324, 993, '❖'],
  candlewick: [438, 1100, '❖'], firebrand: [575, 1155, '✦'], furnace: [775, 1154, '✦'], deepWell: [909, 1093, '❖'], emberSight: [1011, 1023, '✥'],
  deadeye: [1210, 574, '✥'], cutThrough: [1321, 649, '✹'], hunterStep: [1229, 766, '✥'], finisher: [1353, 831, '✹'],
  rivetMail: [92, -12, '◈'],
  shieldRim: [209, -26, '◈'],
  bastion: [325, -82, '✚'],
  oathplate: [458, -60, '◈'],
  flankWard: [-13, 105, '✚'],
  keepWatch: [-16, 254, '✹'],
  highWall: [-155, 275, '◈'],
  oakFrame: [-173, 128, '✚'],
  stoutRings: [-155, -20, '◈'],
  redoubt: [-47, -105, '◈'],
  stoneFrame: [76, -158, '✚'],
  standReady: [213, -162, '◈'],
  keeperPlate: [356, -222, '◈'],
  watchtower: [501, -185, '✚'],
  whetstone: [1118, 16, '✦'],
  duelist: [1247, 26, '✥'],
  measuredBlow: [1383, 48, '✹'],
  executionersEdge: [1508, 124, '✹'],
  edgeBinding: [1513, 248, '✦'],
  fullSwing: [1508, 406, '✦'],
  temperedSteel: [1570, 515, '✹'],
  weaponGrip: [652, -166, '✦'],
  steelPoint: [795, -193, '✥'],
  grindingStone: [941, -178, '✦'],
  deepCut: [1088, -145, '✹'],
  bladeMark: [1241, -126, '✦'],
  keenBite: [1384, -95, '✥'],
  cleavingEdge: [1550, -52, '✹'],
  masterStroke: [1670, 88, '✦'],
  herbalist: [-37, 438, '✚'],
  cleanBandage: [71, 389, '✚'],
  heartyMeal: [-52, 578, '✚'],
  springWater: [-28, 704, '❖'],
  fieldRemedy: [-45, 842, '✧'],
  harvest: [43, 1002, '❖'],
  restfulCamp: [-174, 419, '✚'],
  hearthMeal: [-194, 572, '✚'],
  apothecaryLore: [-191, 721, '❖'],
  wildRoots: [-186, 882, '✚'],
  coldSpring: [-129, 1033, '❖'],
  trailTonic: [-38, 1145, '✚'],
  evergreen: [98, 1216, '✚'],
  stillwater: [207, 1315, '❖'],
  coalbed: [289, 1113, '❖'],
  bankedFlame: [383, 1240, '✧'],
  hotCoals: [532, 1290, '✦'],
  furnaceLore: [675, 1322, '❖'],
  redAsh: [823, 1289, '✦'],
  longWick: [979, 1233, '❖'],
  ashFuel: [312, 1375, '❖'],
  burningReed: [447, 1422, '✦'],
  bellows: [584, 1476, '✦'],
  hotHearth: [730, 1485, '❖'],
  kilncraft: [881, 1452, '✦'],
  livingCoal: [1015, 1405, '❖'],
  whiteFlame: [1142, 1353, '✦'],
  emberCache: [1260, 1283, '❖'],
  watchful: [1554, 660, '✥'],
  quickstep: [1508, 793, '✧'],
  marksman: [1570, 932, '✥'],
  falconEye: [1461, 1004, '✥'],
  grounded: [1314, 994, '◈'],
  nimble: [1198, 1074, '✥'],
  sureStrike: [1111, 1182, '✹'],
  sharpEye: [1680, 240, '✥'],
  nimbleStep: [1715, 390, '◈'],
  ranging: [1707, 550, '✥'],
  cleanShot: [1703, 709, '✹'],
  highGround: [1687, 855, '✥'],
  pinpoint: [1664, 1010, '✹'],
  threadNeedle: [1549, 1121, '✥'],
  closingShot: [1402, 1170, '✹'],
  stoneStance: [-434, 248, '◈'],
  barkGuard: [-370, 84, '✚'],
  linkedRings: [-279, -70, '◈'],
  bucklerGrip: [-163, -208, '◈'],
  strongBack: [-25, -328, '✚'],
  shieldStrap: [132, -426, '◈'],
  quenchedPlate: [305, -501, '◈'],
  towerGuard: [487, -551, '✚'],
  outerRampart: [-631, 99, '◈'],
  wovenLiner: [-540, -94, '✚'],
  castRivets: [-418, -271, '◈'],
  wallBracing: [-267, -429, '◈'],
  broadFrame: [-92, -563, '✚'],
  steelPanels: [104, -669, '◈'],
  citadelWard: [316, -746, '◈'],
  stoneBastion: [538, -792, '✚'],
  temperedTang: [676, -573, '✦'],
  weightedHilt: [867, -569, '✦'],
  honedPoint: [1054, -537, '✥'],
  lowCut: [1234, -479, '✹'],
  swiftCleave: [1402, -396, '✦'],
  wedgeStrike: [1553, -290, '✦'],
  bevel: [1684, -164, '✥'],
  cleanBreak: [1792, -20, '✹'],
  steeledGrip: [765, -805, '✦'],
  longBlade: [992, -785, '✦'],
  sharpPoint: [1212, -732, '✥'],
  openWound: [1421, -648, '✹'],
  smithsReach: [1613, -535, '✦'],
  strongSwing: [1783, -396, '✦'],
  heavyEdge: [1928, -234, '✹'],
  keenerSteel: [2043, -52, '✥'],
  highPerch: [1874, 137, '✥'],
  quietFeet: [1928, 304, '✥'],
  wornTread: [1953, 477, '◈'],
  farAim: [1948, 651, '✹'],
  quickNock: [1914, 822, '✥'],
  sightLine: [1850, 986, '✥'],
  sharpRelease: [1759, 1140, '✹'],
  steadyStep: [1643, 1278, '◈'],
  fletching: [2127, 143, '✥'],
  quiverReach: [2176, 349, '✥'],
  stoneTread: [2190, 558, '◈'],
  longShot: [2168, 768, '✹'],
  sightMark: [2111, 971, '✥'],
  sureDraw: [2020, 1164, '✹'],
  farSight: [1898, 1341, '✥'],
  cleanRelease: [1747, 1499, '✹'],
  sparkWell: [1505, 1398, '❖'],
  coalTongs: [1348, 1496, '✦'],
  openVent: [1175, 1571, '✦'],
  bellowsGrip: [993, 1621, '❖'],
  emberbed: [804, 1643, '✦'],
  stoneKiln: [613, 1639, '❖'],
  brightAsh: [426, 1607, '✦'],
  warmCoals: [246, 1549, '❖'],
  openHearth: [1572, 1633, '❖'],
  ironBellows: [1376, 1739, '✦'],
  kilnVent: [1164, 1816, '✦'],
  emberFlue: [942, 1862, '❖'],
  coalBasket: [715, 1875, '✦'],
  deepHearth: [488, 1855, '❖'],
  crownFlame: [268, 1802, '✦'],
  lastEmber: [59, 1718, '❖'],
  herbBundle: [78, 1466, '✚'],
  bandageRoll: [-73, 1360, '✚'],
  coldTonic: [-204, 1234, '❖'],
  woolLining: [-312, 1090, '◈'],
  warmBroth: [-394, 933, '✚'],
  deepFlask: [-448, 766, '❖'],
  trailRest: [-473, 593, '✚'],
  waterSkin: [-468, 419, '❖'],
  driedRoots: [-133, 1605, '✚'],
  restfulMeal: [-303, 1466, '✚'],
  rootTonic: [-448, 1304, '❖'],
  wovenCoat: [-563, 1122, '◈'],
  herbalBrew: [-647, 927, '✚'],
  fullFlask: [-696, 721, '❖'],
  campHearth: [-710, 512, '✚'],
  pureWater: [-688, 302, '❖'],
}

const skillIds = Object.keys(skills) as Skill[]
const groups = [
  { name: 'Guard', x: 490, y: 81 }, { name: 'Weapons', x: 1045, y: 113 },
  { name: 'Remedies', x: 243, y: 620 }, { name: 'Fire', x: 670, y: 1105 }, { name: 'Footwork', x: 1130, y: 704 },
]
const atlasBounds = { left: -1660, top: -1880, width: 4800, height: 4820 }
const minimumScale = .095

interface Camera { x: number; y: number; scale: number }

interface Props {
  character: Character
  locked: boolean
  notice: string
  error: string
  conflict: boolean
  onBack: () => void
  onReload: () => void
  onInvest: (character: Character, notice: string) => void
}

export function SkillTree({ character, locked, notice, error, conflict, onBack, onReload, onInvest }: Props) {
  const [selected, select] = useState<SkillPoint>('start')
  const [camera, setCamera] = useState<Camera>({ x: 0, y: 0, scale: 1 })
  const [dragging, setDragging] = useState(false)
  const viewport = useRef<HTMLDivElement>(null)
  const drag = useRef<{ pointer: number; x: number; y: number; camera: Camera; moved: boolean } | null>(null)
  const ignoreClick = useRef(false)
  const available = character.level - character.learned.length
  const isKnown = (id: SkillPoint) => id === 'start' || character.learned.includes(id)
  const known = isKnown(selected)
  const reachable = selected !== 'start' && isSkillReachable(character.learned, selected)
  const node = selected === 'start' ? null : skills[selected]

  function zoom(factor: number, x: number, y: number) {
    setCamera(old => {
      const scale = Math.max(minimumScale, Math.min(1.7, old.scale * factor))
      const ratio = scale / old.scale
      return { x: x - (x - old.x) * ratio, y: y - (y - old.y) * ratio, scale }
    })
  }

  function center() {
    const element = viewport.current
    if (!element) return
    const width = element.clientWidth
    const height = element.clientHeight
    if (width < 550) {
      const scale = .56
      setCamera({ x: width / 2 - points.start[0] * scale, y: height * .47 - points.start[1] * scale, scale })
      return
    }

    const topInset = 64
    const bottomInset = 146
    const mapHeight = height - topInset - bottomInset
    const { left, top, width: atlasWidth, height: atlasHeight } = atlasBounds
    const scale = Math.max(minimumScale, Math.min(.86, (width - 32) / atlasWidth, mapHeight / atlasHeight))
    setCamera({
      x: (width - atlasWidth * scale) / 2 - left * scale,
      y: topInset + (mapHeight - atlasHeight * scale) / 2 - top * scale,
      scale,
    })
  }

  useLayoutEffect(center, [])
  useEffect(() => {
    const element = viewport.current
    if (!element) return
    const wheel = (event: WheelEvent) => {
      event.preventDefault()
      const area = element.getBoundingClientRect()
      zoom(Math.exp(-event.deltaY * .00135), event.clientX - area.left, event.clientY - area.top)
    }
    element.addEventListener('wheel', wheel, { passive: false })
    return () => element.removeEventListener('wheel', wheel)
  }, [])

  function beginDrag(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || drag.current) return
    ignoreClick.current = false
    drag.current = { pointer: event.pointerId, x: event.clientX, y: event.clientY, camera, moved: false }
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const gesture = drag.current
    if (!gesture || event.pointerId !== gesture.pointer) return
    const dx = event.clientX - gesture.x
    const dy = event.clientY - gesture.y
    if (!gesture.moved && Math.hypot(dx, dy) < 6) return
    if (!gesture.moved) {
      gesture.moved = true
      event.currentTarget.setPointerCapture(event.pointerId)
      setDragging(true)
    }
    setCamera({ ...gesture.camera, x: gesture.camera.x + dx, y: gesture.camera.y + dy })
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    if (drag.current?.pointer !== event.pointerId) return
    ignoreClick.current = drag.current.moved
    drag.current = null
    setDragging(false)
  }

  function zoomFromCenter(factor: number) {
    const rect = viewport.current?.getBoundingClientRect()
    if (rect) zoom(factor, rect.width / 2, rect.height * .47)
  }

  function pick(id: SkillPoint, keyboard: boolean) {
    if (ignoreClick.current && !keyboard) return
    select(id)
    if (keyboard && viewport.current) {
      const rect = viewport.current.getBoundingClientRect()
      const [x, y] = points[id]
      const displayX = x * camera.scale + camera.x
      const displayY = y * camera.scale + camera.y
      if (displayX < 50 || displayX > rect.width - 50 || displayY < 90 || displayY > rect.height - 125) {
        setCamera({ x: rect.width / 2 - x * camera.scale, y: rect.height * .45 - y * camera.scale, scale: camera.scale })
      }
    }
  }

  return <main className="tree-screen">
    <div className={`tree-viewport${dragging ? ' dragging' : ''}`} ref={viewport} aria-label="Skill tree map"
      onPointerDown={beginDrag} onPointerMove={moveDrag} onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={endDrag}
      onPointerLeave={event => { if (!drag.current?.moved) endDrag(event) }}>
      <div className={`tree-atlas${camera.scale < .32 ? ' atlas-overview' : ''}`} style={{ transform: `translate(${camera.x}px, ${camera.y}px) scale(${camera.scale})` }}>
        <div className="atlas-orbit inner-orbit" aria-hidden="true" /><div className="atlas-orbit outer-orbit" aria-hidden="true" />
        {groups.map(group => <span className="atlas-region" key={group.name} style={{ left: group.x, top: group.y }} aria-hidden="true">{group.name}</span>)}
        {skillLinks.map(([from, to]) => {
          const [x, y] = points[from]
          const [endX, endY] = points[to]
          const linkKnown = isKnown(from) && isKnown(to)
          const linkVisible = isKnown(from) || isKnown(to)
          return <i key={`${from}-${to}`} aria-hidden="true" className={`atlas-ink${linkKnown ? ' invested' : linkVisible ? ' open' : ''}`}
            style={{ left: x, top: y, width: Math.hypot(endX - x, endY - y), transform: `rotate(${Math.atan2(endY - y, endX - x)}rad)` }} />
        })}
        {(['start', ...skillIds] as SkillPoint[]).map(id => {
          const [x, y, symbol] = points[id]
          const label = id === 'start' ? 'Origin' : skills[id].name
          const state = isKnown(id) ? 'invested' : id !== 'start' && isSkillReachable(character.learned, id) ? 'open' : 'distant'
          return <button key={id} className={`atlas-node ${id === 'start' ? 'origin' : skills[id].type.toLowerCase()} ${state}`} style={{ left: x, top: y }}
            data-node={id} aria-label={label} aria-pressed={selected === id} onClick={event => pick(id, event.detail === 0)}>
            <span className="atlas-token" aria-hidden="true">{symbol}</span><span className="atlas-name" aria-hidden="true">{label}</span>
          </button>
        })}
      </div>
    </div>
    <header className="tree-header"><button className="button quiet" onClick={onBack} disabled={locked && !conflict}>‹ Back</button><h1 className="map-title">Skill Tree</h1><span className="tree-points">{available} {available === 1 ? 'point' : 'points'} available</span></header>
    <div className="atlas-tools" role="group" aria-label="Skill tree navigation">
      <button className="button small" aria-label="Zoom out" onClick={() => zoomFromCenter(1 / 1.2)}>−</button>
      <button className="button small" onClick={center}>Center</button>
      <button className="button small" aria-label="Zoom in" onClick={() => zoomFromCenter(1.2)}>+</button>
    </div>
    <section className="node-note" aria-label="Selected node">
      <p className="eyebrow">{node ? node.type === 'Stat' ? 'Always-on stat' : node.type : 'Starting point'}</p>
      <h2>{node?.name ?? 'Origin'}</h2>
      <p>{node?.description ?? 'Drag the map to explore, then select a connected node to invest a point.'}</p>
      {node && <button className="button primary" disabled={locked || known || !reachable || available < 1}
        onClick={() => { if (selected !== 'start') onInvest(learnSkill(character, selected), `${node.name} learned · Saved`) }}>
        {known ? 'Learned' : !reachable ? 'Connect a path first' : available < 1 ? 'No points available' : 'Invest 1 Point'}
      </button>}
      {error ? <p className="tree-message" role="alert">{error} {conflict && <button className="button small" onClick={onReload}>Return to Menu</button>}</p> : notice && selected !== 'start' ? <p className="tree-message" role="status">{notice}</p> : null}
    </section>
  </main>
}
