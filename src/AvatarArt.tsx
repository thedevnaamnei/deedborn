import { useLayoutEffect, useRef } from 'react'
import { hairColors, skinColors, type Avatar, type Weapon } from './game'

const ink = '#432d22'
const paper = '#f9e1b5'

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

function shape(ctx: CanvasRenderingContext2D, data: string, color: string, border = false) {
  const path = new Path2D(data)
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  if (border) {
    ctx.lineWidth = 11
    ctx.strokeStyle = paper
    ctx.stroke(path)
  }
  ctx.fillStyle = color
  ctx.fill(path)
  ctx.strokeStyle = ink
  ctx.lineWidth = border ? 3.8 : 2.5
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
  shape(ctx, heads[avatar.face % heads.length], skin, border)
  shape(ctx, hairShapes[avatar.hair], hair, border)
  if (avatar.hair === 1 || avatar.hair === 9) {
    line(ctx, 'M73 61 l10 -6 M72 69 l9 -6', '#755845', 2)
  } else {
    line(ctx, 'M80 38 Q102 28 127 35 M80 47 Q93 41 105 42', 'rgba(255, 232, 189, .27)', 2.5)
  }
  shape(ctx, 'M79 70 Q85 63 92 70 Q95 80 87 87 Q79 86 79 78Z', skin)
  line(ctx, 'M84 75 Q87 73 89 78', '#a45f47', 1.5)
  const eye = avatar.face === 3 ? 69 : 67
  line(ctx, `M115 ${eye - 7} Q123 ${eye - 10 - (avatar.face === 8 ? 5 : 0)} 134 ${eye - 6}`, ink, avatar.face === 8 ? 5 : 3)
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

function drawBody(ctx: CanvasRenderingContext2D, avatar: Avatar, weapon?: Weapon) {
  const body = avatar.body === 'female'
  const skin = skinColors[avatar.skin]
  shape(ctx, 'M82 109 L60 123 L38 176 L35 190 Q64 190 82 175 L108 148Z', '#a54d3a', true)
  line(ctx, 'M65 137 Q58 163 48 179 M79 134 L66 166', '#783526', 3)
  shape(ctx, 'M91 171 L115 178 L101 210 L106 226 L72 228 Q63 224 70 215 L80 208Z', '#754931', true)
  shape(ctx, 'M116 170 L140 172 L150 209 L163 220 Q168 230 155 230 L131 227 L121 217Z', '#885636', true)
  line(ctx, 'M75 216 L97 215 M136 216 L154 218', '#c78c54', 3)
  shape(ctx, body ? 'M83 111 L133 111 L148 127 L138 151 L146 174 L123 187 L84 178 L92 150 L76 132Z' : 'M80 113 L131 108 L152 128 L139 152 L146 176 L113 186 L78 176 L83 153 L69 132Z', '#66794e', true)
  shape(ctx, 'M81 157 Q110 168 141 154 L144 165 Q111 179 80 169Z', '#704a31')
  shape(ctx, 'M106 162 L121 162 L120 172 L106 172Z', '#e0a953')
  line(ctx, body ? 'M101 123 L110 147 L128 126' : 'M91 123 L103 138 L132 122', '#95a36c', 3)
  shape(ctx, 'M77 129 Q89 126 97 142 L109 154 L100 172 Q82 166 76 158 L66 146Z', '#86935b', true)
  shape(ctx, 'M102 152 Q113 151 118 162 L115 171 L106 175 Q97 171 98 163Z', skin)
  dot(ctx, 85, 118, 7, '#e0a953')
  if (weapon === 'sword') {
    shape(ctx, 'M105 160 L114 155 L157 191 L164 207 L150 204Z', '#d1cec0', true)
    line(ctx, 'M105 174 L120 156', '#ab6a43', 5)
    shape(ctx, 'M140 117 Q169 110 184 128 Q193 153 174 176 L161 185 L142 173 Q126 153 132 129Z', '#ad7847', true)
    shape(ctx, 'M145 123 Q166 117 177 131 Q181 151 169 166 L161 174 L148 164 Q136 149 140 131Z', '#677b49')
    dot(ctx, 159, 146, 6, '#dfad6a')
  } else if (weapon === 'spear') {
    line(ctx, 'M55 223 L187 113', paper, 14)
    line(ctx, 'M55 223 L187 113', ink, 8)
    line(ctx, 'M55 223 L187 113', '#a77346', 4)
    shape(ctx, 'M178 123 L182 103 L208 92 L199 116Z', '#ccd2c2', true)
    shape(ctx, 'M107 171 Q105 161 115 158 L125 163 L118 174Z', skin)
  }
}

export function AvatarArt({ avatar, weapon, thumbnail = false, className }: { avatar: Avatar; weapon?: Weapon; thumbnail?: boolean; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useLayoutEffect(() => {
    const ctx = canvas.current?.getContext('2d')
    if (!ctx) return
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height)
    ctx.save()
    if (thumbnail) {
      ctx.scale(.88, .88)
      ctx.translate(-44, 1)
    } else {
      ctx.scale(2, 2)
      drawBody(ctx, avatar, weapon)
    }
    drawHead(ctx, avatar, true)
    ctx.restore()
  }, [avatar, weapon, thumbnail])
  return <canvas ref={canvas} width={thumbnail ? 106 : 440} height={thumbnail ? 113 : 480} className={className} aria-hidden="true" />
}
