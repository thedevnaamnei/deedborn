import { useLayoutEffect, useRef } from 'react'
import { avatarBodies, grain, hero, heroHead, loadImage } from './art'
import { defaultAvatar, hairColors, skinColors, weapons, type Avatar, type Character, type Weapon, type WeaponStyle } from './game'
import { equipmentIn, type OwnedEquipment } from './equipment'

const ink = '#432d22'
const paper = '#f9e1b5'
const brushes = new WeakMap<CanvasRenderingContext2D, CanvasPattern>()

const heads = [
  'M72 54 Q68 26 101 25 Q139 23 148 63 L161 77 L149 83 Q146 109 114 113 Q86 111 75 86Z',
  'M72 52 Q72 28 106 26 Q142 29 148 64 L161 78 L149 86 L144 103 L120 114 L93 110 L74 92Z',
  'M79 47 Q80 22 109 21 Q139 24 144 62 L159 79 L145 84 Q146 114 120 118 Q92 116 80 93Z',
  'M70 50 Q75 25 109 28 Q139 28 148 65 L158 80 L148 84 Q142 110 113 111 Q82 110 74 86Z',
  'M75 51 L88 31 L119 25 L140 37 L145 63 L161 78 L147 87 L139 104 L113 114 L83 99Z',
]

const hairShapes = [
  'M66 69 L53 55 L65 49 L58 40 L75 40 L68 29 L90 29 L102 18 L119 24 L134 20 L154 35 L151 51 L138 49 L130 42 L125 55 L108 51 L98 66 L91 64 L83 87 L71 81Z',
  'M68 65 Q59 33 88 25 Q122 17 145 41 L149 51 Q120 40 102 48 L88 55 L81 72 L73 83Z',
  'M66 71 Q60 34 87 25 Q124 17 148 37 L150 48 Q128 56 108 40 Q98 54 88 57 L82 83 L70 88Z',
  'M64 64 Q62 29 96 25 Q132 17 150 36 L147 49 Q126 51 108 37 Q100 57 83 62 L82 74 Q91 87 76 96 Q84 105 72 118 L61 112 Q67 102 62 93 Q56 84 65 73Z',
  'M66 73 Q55 33 90 23 Q126 13 149 36 L147 52 L134 42 L121 53 L107 44 L100 57 L87 64 L88 105 L75 123 L56 123 L62 101 L58 90Z',
  'M65 67 Q63 40 83 29 C62 16 84 -1 102 8 Q117 14 113 24 Q140 24 150 43 L146 52 Q112 38 92 62 L82 84 L72 87Z',
  'M65 70 L58 50 L67 39 L63 30 L80 32 L91 20 L104 26 L116 19 L128 28 L144 27 L151 39 L150 48 Q126 34 100 50 L86 68 L76 85Z',
  'M63 72 Q49 67 57 56 Q48 42 65 40 Q58 27 75 27 Q81 15 94 23 Q104 13 114 22 Q135 16 140 29 Q156 30 152 45 Q156 59 142 57 Q130 60 129 48 Q117 55 106 48 Q101 64 87 61 Q90 78 78 79 L70 88Z',
  'M67 64 Q60 32 90 25 Q121 18 143 35 L148 47 Q119 45 103 43 L89 57 L80 71 L75 83 L68 74 Q63 88 55 95 L45 103 L45 87 L54 75Z',
  'M64 63 L63 45 L77 37 L80 26 L102 29 L114 19 L127 25 L142 24 L153 37 L148 45 L130 47 L117 53 L95 51 L82 58 L76 80 L70 83Z',
]

function shape(ctx: CanvasRenderingContext2D, data: string, color: string, border = false, inkWidth = 2.5) {
  const path = new Path2D(data)
  ctx.lineJoin = border ? 'bevel' : 'round'
  ctx.lineCap = 'round'
  if (border) {
    ctx.lineWidth = 11.5
    ctx.strokeStyle = paper
    ctx.stroke(path)
  }
  ctx.fillStyle = color
  ctx.fill(path)
  const brush = brushes.get(ctx)
  if (brush) {
    ctx.save()
    ctx.fillStyle = brush
    ctx.globalAlpha = .46
    ctx.globalCompositeOperation = 'multiply'
    ctx.fill(path)
    ctx.restore()
  }
  ctx.strokeStyle = ink
  ctx.lineWidth = border ? 3.8 : inkWidth
  ctx.stroke(path)
}

function line(ctx: CanvasRenderingContext2D, data: string, color = ink, width = 2.5) {
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.lineCap = 'round'
  ctx.stroke(new Path2D(data))
}

function dot(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, color: string) {
  ctx.beginPath()
  ctx.fillStyle = color
  ctx.arc(x, y, radius, 0, Math.PI * 2)
  ctx.fill()
}

function drawHead(ctx: CanvasRenderingContext2D, avatar: Avatar, border: boolean) {
  const hair = hairColors[avatar.hairColor]
  const skin = skinColors[avatar.skin]
  shape(ctx, heads[avatar.face % heads.length], skin, border, 4)
  shape(ctx, hairShapes[avatar.hair], hair, border, 4)
  if (avatar.hair === 1 || avatar.hair === 9) {
    line(ctx, 'M73 61 l10 -6 M72 69 l9 -6', '#755845', 2)
  } else {
    line(ctx, 'M80 38 Q102 28 127 35 M80 47 Q93 41 105 42', 'rgba(255, 232, 189, .27)', 2.5)
  }
  shape(ctx, 'M79 70 Q85 63 92 70 Q95 80 87 87 Q79 86 79 78Z', skin)
  line(ctx, 'M84 75 Q87 73 89 78', '#a45f47', 1.5)
  const eye = avatar.face === 3 ? 69 : 67
  line(ctx, `M115 ${eye - 7} Q123 ${eye - 10 - (avatar.face === 8 ? 5 : 0)} 134 ${eye - 6}`, ink, avatar.face === 8 ? 5 : avatar.body === 'female' ? 2.7 : 3.5)
  dot(ctx, 128, eye + 2, avatar.face === 3 ? 3.2 : 2.65, ink)
  line(ctx, 'M143 83 Q139 85 137 83', '#9b5a42', 1.65)
  if (avatar.face === 7) {
    shape(ctx, 'M91 89 Q102 101 122 95 L139 91 L145 99 Q141 112 118 117 Q101 116 91 105Z', hair)
    line(ctx, 'M120 101 Q128 102 133 98', '#eed3a0', 2)
  } else {
    line(ctx, avatar.face === 1 || avatar.face === 8 ? 'M124 96 L138 94' : 'M124 94 Q132 99 139 92')
  }
  if (avatar.face === 6) {
    for (const [x, y] of [[110, 79], [115, 83], [120, 79], [113, 87], [124, 84]]) dot(ctx, x, y, 1.4, '#9f5a43')
  }
  if (avatar.face === 5 || avatar.face === 9) {
    line(ctx, avatar.face === 9 ? 'M114 72 l7 19 M115 80 l7 -3 M117 85 l8 -3' : 'M105 86 l7 8 M137 101 l-6 6', '#9f5a43', 1.6)
  }
}

function paintedGrip(ctx: CanvasRenderingContext2D, path: string, border: boolean) {
  if (border) line(ctx, path, paper, 13)
  line(ctx, path, ink, 8)
  line(ctx, path, '#9e6538', 4)
}

type HeldStyle = WeaponStyle | 'shield'

function drawHeldItem(ctx: CanvasRenderingContext2D, weapon: HeldStyle, border: boolean) {
  switch (weapon) {
    case 'sword':
      paintedGrip(ctx, 'M193 153 L208 135', border)
      shape(ctx, 'M207 135 L229 90 L239 80 L238 96 L218 139Z', '#c3c0b2', border)
      shape(ctx, 'M202 130 L223 142 L220 150 L200 139Z', '#aa7443', border)
      line(ctx, 'M218 128 L234 92', '#f4e0b8', 2)
      break
    case 'shield':
      shape(ctx, 'M174 102 Q205 91 222 111 L222 142 Q218 159 192 172 Q171 157 168 138Z', '#b3844d', border)
      shape(ctx, 'M180 109 Q205 102 215 115 L214 140 Q208 157 193 161 Q177 147 176 134Z', '#657548')
      shape(ctx, 'M188 127 Q194 120 201 128 Q205 136 200 144 Q192 149 187 141Z', '#dab578')
      break
    case 'club':
      paintedGrip(ctx, 'M174 185 L201 148 M209 133 L218 108', border)
      shape(ctx, 'M199 123 L199 105 L212 75 Q224 65 237 75 L237 94 L221 122 L211 131Z', '#9c5936', border)
      shape(ctx, 'M209 83 Q216 67 233 73 L237 81 L231 91 L224 86 L217 93 L208 91Z', '#7d883d')
      line(ctx, 'M212 114 L221 98 M216 118 L228 98', '#c0854b', 2)
      break
    case 'maul':
      paintedGrip(ctx, 'M169 193 L201 148 M210 132 L217 107', border)
      shape(ctx, 'M194 109 L192 90 L205 74 L227 76 L238 90 L232 113 L214 122Z', '#817b68', border)
      shape(ctx, 'M199 83 L208 77 L214 82 L206 113 L199 108Z', '#ad855b')
      line(ctx, 'M219 85 L228 92 L222 104', '#aea58a', 2.3)
      break
    case 'axe':
      paintedGrip(ctx, 'M169 190 L202 150 M212 133 L229 113', border)
      shape(ctx, 'M200 112 L216 86 L237 87 L233 113 L219 123 L213 118Z', '#b9b6aa', border)
      line(ctx, 'M219 94 L230 92 L226 106', '#f1e3bb', 2.5)
      break
    case 'bow':
      paintedGrip(ctx, 'M192 86 Q231 92 228 141 Q230 179 196 191', border)
      line(ctx, 'M192 87 L184 145 L196 191', '#58402c', 2)
      if (border) line(ctx, 'M178 145 L233 140', paper, 6)
      line(ctx, 'M178 145 L233 140', '#533924', 2)
      shape(ctx, 'M235 140 L224 135 L225 145Z', '#c6c2b1')
      break
    case 'staff':
      paintedGrip(ctx, 'M182 209 L202 153 M207 133 L217 92', border)
      shape(ctx, 'M207 91 L210 71 L224 64 L231 86 L218 96Z', '#827baf', border)
      shape(ctx, 'M215 73 L224 66 L225 84 L219 90Z', '#bab0d1')
      break
    case 'tome':
      shape(ctx, 'M178 119 L202 123 L211 112 L236 111 L233 149 L211 157 L202 162 L176 153Z', '#97624a', border)
      shape(ctx, 'M181 115 L205 121 L213 110 L232 108 L230 143 L210 152 L205 155 L179 150Z', '#edd4a0')
      line(ctx, 'M205 121 L205 151 M184 127 L199 131 M184 135 L196 139 M213 122 L226 116 M212 132 L224 127', '#936e4c', 1.9)
      break
  }
}

// Keep the head at the same anchor in every stance. The paper matte sits behind
// the equipment, and the face and hair sit in front of it.
type ArmorAppearance = keyof typeof avatarBodies
type Stance = keyof typeof avatarBodies.jerkin

function drawAvatar(ctx: CanvasRenderingContext2D, avatar: Avatar, right: HeldStyle | null, left: HeldStyle | null, stance: Stance, body: HTMLImageElement | null, paintedHead?: HTMLImageElement) {
  const bodyRect = stance === 'sword' ? [-10, 43, 267, 185] as const
    : stance === 'spear' ? [-17, 35, 275, 192] as const : [-12, 43, 258, 186] as const
  const [x, y, width, height] = bodyRect
  const drawBody = () => { if (body) ctx.drawImage(body, x, y, width, height) }
  const drawPortrait = (matte: boolean) => {
    ctx.save()
    ctx.translate(12, avatar.hair === 5 ? 5 : 0)
    ctx.scale(1.04, .84)
    if (matte) {
      for (const contour of [heads[avatar.face % heads.length], hairShapes[avatar.hair]]) {
        const path = new Path2D(contour)
        ctx.lineJoin = 'bevel'
        ctx.lineWidth = 15
        ctx.strokeStyle = paper
        ctx.fillStyle = paper
        ctx.stroke(path)
        ctx.fill(path)
      }
    } else drawHead(ctx, avatar, false)
    ctx.restore()
  }
  const drawItem = (matte: boolean) => {
    if (stance !== 'held' || !body) return
    if (left) {
      ctx.save()
      ctx.translate(90, 145)
      ctx.scale(-.84, .84)
      ctx.translate(-204, -135)
      drawHeldItem(ctx, left, matte)
      ctx.restore()
    }
    if (right) {
      ctx.save()
      ctx.translate(-6, -10)
      drawHeldItem(ctx, right, matte)
      ctx.restore()
    }
  }

  if (!paintedHead) drawPortrait(true)
  drawItem(true)
  drawBody()
  drawItem(false)
  if (stance === 'held' && body && right && right !== 'shield') {
    ctx.save()
    ctx.beginPath()
    ctx.ellipse(204, 125, 12, 11, 0, 0, Math.PI * 2)
    ctx.clip()
    drawBody()
    ctx.restore()
  }
  if (paintedHead) ctx.drawImage(paintedHead, 59, 6, 125, 92)
  else drawPortrait(false)
}

export function CharacterArt({ character, className }: { character: Character; className?: string }) {
  const armor = equipmentIn(character, 'armor')?.appearance ?? 'jerkin'
  const right = equipmentIn(character, 'right')
  const left = equipmentIn(character, 'left')
  const style = (item?: OwnedEquipment) => item?.kind === 'shield' ? 'shield' : item?.weapon ? weapons[item.weapon].style : null
  return <AvatarArt avatar={character.avatar} hands={{ right: style(right), left: right?.id === left?.id ? null : style(left) }}
    armor={armor} className={className} />
}

export function AvatarArt({ avatar, weapon = 'sword', hands, armor = 'jerkin', thumbnail = false, className }: {
  avatar: Avatar; weapon?: Weapon; hands?: { right: HeldStyle | null; left: HeldStyle | null }; armor?: ArmorAppearance; thumbnail?: boolean; className?: string
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const { body, face, hair, skin, hairColor } = avatar
  const style = weapons[weapon].style
  const right = hands ? hands.right : style
  const left = hands ? hands.left : style === 'sword' ? 'shield' : null
  const stance = right === 'sword' && left === 'shield' ? 'sword' : right === 'spear' && !left ? 'spear' : 'held'
  const defaultLook = body === defaultAvatar.body && face === defaultAvatar.face && hair === defaultAvatar.hair
    && skin === defaultAvatar.skin && hairColor === defaultAvatar.hairColor
  const useReference = !thumbnail && defaultLook && armor === 'jerkin' && stance === 'sword'
  useLayoutEffect(() => {
    const ctx = canvas.current?.getContext('2d')
    if (!ctx) return
    let current = true
    const appearance: Avatar = { body, face, hair, skin, hairColor }
    const pose = thumbnail ? Promise.resolve(null) : loadImage(avatarBodies[armor][stance])
    const portrait = !thumbnail && defaultLook ? loadImage(heroHead).catch(() => undefined) : undefined
    function draw(bodyArt?: HTMLImageElement | null, texture?: HTMLImageElement, paintedHead?: HTMLImageElement) {
      if (!ctx || !current) return
      ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height)
      if (texture) {
        const brush = ctx.createPattern(texture, 'repeat')
        if (brush) {
          brush.setTransform(new DOMMatrix().scale(.16))
          brushes.set(ctx, brush)
        }
      }
      ctx.save()
      if (thumbnail) {
        ctx.scale(.88, .88)
        ctx.translate(-44, 1)
        drawHead(ctx, appearance, true)
      } else {
        ctx.scale(2, 2)
        drawAvatar(ctx, appearance, right, left, stance, bodyArt ?? null, paintedHead)
      }
      ctx.restore()
    }
    if (thumbnail) draw()
    Promise.all([pose, loadImage(grain).catch(() => undefined), portrait])
      .then(([bodyArt, texture, paintedHead]) => draw(bodyArt, texture, paintedHead))
      .catch(() => draw())
    return () => { current = false }
  }, [body, face, hair, skin, hairColor, thumbnail, useReference, defaultLook, right, left, stance, armor])

  if (useReference) return <img src={hero} width={1312} height={1199} className={className} alt="" />
  return <canvas ref={canvas} width={thumbnail ? 106 : 480} height={thumbnail ? 113 : 440} className={className} aria-hidden="true" />
}
