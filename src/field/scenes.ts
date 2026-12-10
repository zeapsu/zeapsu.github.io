// Scene generation for the point field. Every scene is a density map (a
// grayscale image, either loaded or drawn with Canvas 2D) that gets sampled
// into N points. A layer is a Float32Array of N * 4 values: x, y in scene
// units (the longer side of the source spans -1..1), a size factor, and an
// alpha. Points past the figure count become loose dust around the figure.
// A size of 4 or more marks an accent point (the shader subtracts the 4);
// drawn scenes flag accents by painting those strokes pure red.
import type { SceneId } from '../content/story'
import portraitInk from '../assets/density/portrait-ink.jpg'
import portraitLight from '../assets/density/portrait-light.jpg'
import avatarInk from '../assets/density/avatar-ink.jpg'
import avatarLight from '../assets/density/avatar-light.jpg'

export type Look = 'ink' | 'light'

// Layer order is the texture-array order. Image scenes exist once per look
// because ink follows the dark parts of a photo and light follows the bright
// parts; drawn scenes are line art and serve both.
export const LAYERS = [
  'wave',
  'drift',
  'fork',
  'braid',
  'circuit',
  'ratio',
  'table',
  'robot',
  'garden',
  'loop',
  'psi',
  'exists',
  'pulse',
  'portrait-ink',
  'avatar-ink',
  'portrait-light',
  'avatar-light',
  'mirror',
  'ripple',
  'vault',
] as const
export type LayerName = (typeof LAYERS)[number]

export function layerFor(scene: SceneId, look: Look): number {
  const name: LayerName =
    scene === 'portrait' || scene === 'avatar' ? (`${scene}-${look}` as LayerName) : scene
  return LAYERS.indexOf(name)
}

const BOX = 512

// Deterministic PRNG so a scene samples to the same points on every load
// (the static reduced-motion frame should not change between visits).
function mulberry(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

interface Density {
  w: number
  h: number
  d: Float32Array
  /** share of the points that land on the figure; the rest are dust */
  figure: number
  /** dust alpha scale, so a sparse scene can keep its dust faint */
  dust?: number
  /** per-pixel accent mask */
  accent?: Uint8Array
}

function sample(den: Density, n: number, seed: number): Float32Array {
  const { w, h, d } = den
  const rng = mulberry(seed)
  const out = new Float32Array(n * 4)
  const cdf = new Float64Array(w * h)
  let sum = 0
  for (let i = 0; i < d.length; i++) {
    sum += d[i]
    cdf[i] = sum
  }
  const figure = sum > 0 ? Math.floor(n * den.figure) : 0
  const span = Math.max(w, h)
  for (let i = 0; i < figure; i++) {
    // Stratified along the scanline-ordered CDF: even coverage, and point i
    // sits at a similar rank in every scene, which keeps morphs orderly.
    const u = ((i + rng()) / figure) * sum
    let lo = 0
    let hi = cdf.length - 1
    while (lo < hi) {
      const mid = (lo + hi) >> 1
      if (cdf[mid] < u) lo = mid + 1
      else hi = mid
    }
    const px = lo % w
    const py = (lo - px) / w
    out[i * 4] = ((px + rng()) * 2 - w) / span
    out[i * 4 + 1] = ((py + rng()) * 2 - h) / span
    out[i * 4 + 2] = 0.8 + rng() * 0.55 + (den.accent && den.accent[lo] ? 4 : 0)
    out[i * 4 + 3] = 0.5 + rng() * 0.5
  }
  const dustAlpha = den.dust ?? 1
  for (let i = figure; i < n; i++) {
    // Dust: a wide, thin scatter that thins out away from the figure.
    const r = Math.pow(rng(), 0.7) * 2.6
    const a = rng() * Math.PI * 2
    out[i * 4] = Math.cos(a) * r
    out[i * 4 + 1] = Math.sin(a) * r * 0.8
    out[i * 4 + 2] = 0.55 + rng() * 0.5
    out[i * 4 + 3] = (0.1 + rng() * 0.22) * dustAlpha
  }
  return out
}

// ---- drawn scenes -------------------------------------------------------

function canvas(): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas')
  c.width = BOX
  c.height = BOX
  const ctx = c.getContext('2d', { willReadFrequently: true })!
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, BOX, BOX)
  ctx.strokeStyle = '#fff'
  ctx.fillStyle = '#fff'
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  return [c, ctx]
}

function read(ctx: CanvasRenderingContext2D, figure: number, dust?: number): Density {
  const img = ctx.getImageData(0, 0, BOX, BOX).data
  const d = new Float32Array(BOX * BOX)
  const accent = new Uint8Array(BOX * BOX)
  for (let i = 0; i < d.length; i++) {
    d[i] = img[i * 4] / 255
    if (img[i * 4] > 120 && img[i * 4 + 1] < 70) accent[i] = 1
  }
  return { w: BOX, h: BOX, d, figure, dust, accent }
}

const RED = '#ff0000'
function accent(ctx: CanvasRenderingContext2D, draw: () => void) {
  ctx.strokeStyle = RED
  ctx.fillStyle = RED
  draw()
  ctx.strokeStyle = '#fff'
  ctx.fillStyle = '#fff'
}

function line(ctx: CanvasRenderingContext2D, pts: number[][], width: number) {
  ctx.lineWidth = width
  ctx.beginPath()
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
  ctx.stroke()
}

function ring(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, width: number) {
  ctx.lineWidth = width
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.stroke()
}

function disc(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.fill()
}

// Two-slit fringes under a soft envelope.
function wave(): Density {
  const d = new Float32Array(BOX * BOX)
  for (let y = 0; y < BOX; y++) {
    for (let x = 0; x < BOX; x++) {
      const u = (x - BOX / 2) / BOX
      const v = (y - BOX / 2) / BOX
      const env = Math.exp(-(u * u) / 0.075 - (v * v) / 0.11)
      const c = Math.cos(Math.PI * (u * 11 + v * v * 3.2))
      d[y * BOX + x] = env * c * c
    }
  }
  return { w: BOX, h: BOX, d, figure: 0.86 }
}

// Almost nothing: one small mark alone in thin dust.
function drift(): Density {
  const [, ctx] = canvas()
  const g = ctx.createRadialGradient(256, 256, 0, 256, 256, 9)
  g.addColorStop(0, '#fff')
  g.addColorStop(1, '#000')
  ctx.fillStyle = g
  ctx.fillRect(240, 240, 32, 32)
  return read(ctx, 0.022, 0.75)
}

// A process that forks into two, nine levels deep, until the leaves are a wall.
function fork(): Density {
  const [, ctx] = canvas()
  const levels = 9
  const x0 = 34
  const dx = (BOX - 68) / levels
  for (let l = 0; l < levels; l++) {
    const count = 2 ** l
    const width = Math.max(0.75, 2.6 - l * 0.24)
    for (let i = 0; i < count; i++) {
      const y = ((i + 0.5) / count) * (BOX - 60) + 30
      for (const k of [0, 1]) {
        const yc = ((i * 2 + k + 0.5) / (count * 2)) * (BOX - 60) + 30
        const xa = x0 + l * dx
        const xb = xa + dx
        ctx.lineWidth = width
        ctx.beginPath()
        ctx.moveTo(xa, y)
        ctx.bezierCurveTo(xa + dx * 0.55, y, xa + dx * 0.45, yc, xb, yc)
        ctx.stroke()
      }
    }
  }
  accent(ctx, () => disc(ctx, x0, BOX / 2, 6))
  return read(ctx, 0.9)
}

// Three strands that braid and then run on as one.
function braid(): Density {
  const [, ctx] = canvas()
  for (let k = 0; k < 3; k++) {
    const pts: number[][] = []
    for (let x = 22; x <= 490; x += 2) {
      const t = (x - 22) / 468
      const merge = 1 - Math.min(1, Math.max(0, (t - 0.66) / 0.2)) ** 2 * (3 - 2 * Math.min(1, Math.max(0, (t - 0.66) / 0.2)))
      const amp = 96 * merge
      pts.push([x, 256 + amp * Math.sin(t * Math.PI * 5.2 + (k * Math.PI * 2) / 3)])
    }
    line(ctx, pts, 3.2)
  }
  return read(ctx, 0.86)
}

// Shor's nine-qubit code: encode on the left, decode mirrored on the right.
function circuit(): Density {
  const [, ctx] = canvas()
  const wy = (q: number) => 64 + q * 48
  for (let q = 0; q < 9; q++) line(ctx, [[30, wy(q)], [482, wy(q)]], 1.3)
  const cnot = (x: number, c: number, t: number) => {
    line(ctx, [[x, wy(c)], [x, wy(t)]], 1.5)
    disc(ctx, x, wy(c), 4.2)
    ring(ctx, x, wy(t), 8, 1.6)
    line(ctx, [[x - 8, wy(t)], [x + 8, wy(t)]], 1.5)
    line(ctx, [[x, wy(t) - 8], [x, wy(t) + 8]], 1.5)
  }
  const toffoli = (x: number, c1: number, c2: number, t: number) => {
    const lo = Math.min(c1, c2, t)
    const hi = Math.max(c1, c2, t)
    line(ctx, [[x, wy(lo)], [x, wy(hi)]], 1.5)
    disc(ctx, x, wy(c1), 4.2)
    disc(ctx, x, wy(c2), 4.2)
    ring(ctx, x, wy(t), 8, 1.6)
    line(ctx, [[x - 8, wy(t)], [x + 8, wy(t)]], 1.5)
  }
  const had = (x: number, q: number) => {
    ctx.fillStyle = '#000'
    ctx.fillRect(x - 9, wy(q) - 9, 18, 18)
    ctx.fillStyle = '#fff'
    ctx.lineWidth = 1.6
    ctx.strokeRect(x - 9, wy(q) - 9, 18, 18)
  }
  // encode
  cnot(62, 0, 3)
  cnot(86, 0, 6)
  for (const q of [0, 3, 6]) had(116, q)
  for (const b of [0, 3, 6]) {
    cnot(148, b, b + 1)
    cnot(172, b, b + 2)
  }
  // the channel where an error can strike
  ctx.setLineDash([2, 7])
  accent(ctx, () => line(ctx, [[256, 40], [256, 472]], 2.2))
  ctx.setLineDash([])
  // decode
  for (const b of [0, 3, 6]) {
    cnot(340, b, b + 1)
    cnot(364, b, b + 2)
    toffoli(388, b + 1, b + 2, b)
  }
  for (const q of [0, 3, 6]) had(416, q)
  cnot(440, 0, 3)
  cnot(458, 0, 6)
  toffoli(476, 3, 6, 0)
  return read(ctx, 0.88)
}

// 1,880 marks and, set apart, one: the ratio of the old run time to the new.
function ratio(): Density {
  const [, ctx] = canvas()
  const cols = 47
  const rows = 40
  const step = 8.4
  const x0 = 36
  const y0 = (BOX - (rows - 1) * step) / 2
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) disc(ctx, x0 + c * step, y0 + r * step, 2.5)
  accent(ctx, () => {
    disc(ctx, 468, BOX / 2, 2.5)
    ring(ctx, 468, BOX / 2, 13, 1.4)
  })
  return read(ctx, 0.92)
}

// An optical table: a breadboard of tapped holes and one beam finding its way.
function table(): Density {
  const [, ctx] = canvas()
  ctx.fillStyle = '#5a5a5a'
  for (let y = 48; y <= 464; y += 32) for (let x = 48; x <= 464; x += 32) disc(ctx, x, y, 1.7)
  ctx.fillStyle = '#fff'
  // laser head
  ctx.lineWidth = 1.8
  ctx.strokeRect(34, 386, 62, 28)
  // beam
  accent(ctx, () => {
    line(ctx, [[96, 400], [208, 400], [208, 144], [336, 144], [336, 336], [432, 336]], 3)
    line(ctx, [[336, 144], [432, 144], [432, 240]], 2)
  })
  // mirrors
  for (const [x, y, s] of [[208, 400, 1], [208, 144, -1], [432, 144, 1]] as const)
    line(ctx, [[x - 15, y + 15 * s], [x + 15, y - 15 * s]], 4.5)
  // beam splitter
  ctx.lineWidth = 1.8
  ctx.strokeRect(322, 130, 28, 28)
  line(ctx, [[322, 158], [350, 130]], 1.4)
  // lenses
  for (const [x, y, v] of [[272, 144, 1], [336, 240, 0]] as const) {
    ctx.lineWidth = 1.8
    ctx.beginPath()
    if (v) ctx.ellipse(x, y, 5, 19, 0, 0, Math.PI * 2)
    else ctx.ellipse(x, y, 19, 5, 0, 0, Math.PI * 2)
    ctx.stroke()
  }
  // the cell, and a detector
  ctx.fillStyle = '#000'
  disc(ctx, 336, 336, 18)
  ctx.fillStyle = '#fff'
  ring(ctx, 336, 336, 17, 2)
  accent(ctx, () => disc(ctx, 336, 336, 4))
  ctx.lineWidth = 1.8
  ctx.strokeRect(432, 322, 40, 28)
  ctx.strokeRect(418, 240, 28, 34)
  return read(ctx, 0.84)
}

// The Reachy Mini as a glyph: slab head, two round eyes, sprung antennas.
function robot(): Density {
  const [, ctx] = canvas()
  const rr = (x: number, y: number, w: number, h: number, r: number, width: number) => {
    ctx.lineWidth = width
    ctx.beginPath()
    ctx.roundRect(x, y, w, h, r)
    ctx.stroke()
  }
  // body
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(172, 312)
  ctx.bezierCurveTo(146, 372, 150, 470, 196, 486)
  ctx.lineTo(316, 486)
  ctx.bezierCurveTo(362, 470, 366, 372, 340, 312)
  ctx.stroke()
  // head
  rr(140, 170, 232, 138, 40, 3)
  // eyes
  for (const x of [206, 306]) {
    ring(ctx, x, 238, 33, 9)
    disc(ctx, x, 238, 9)
  }
  line(ctx, [[239, 238], [273, 238]], 5)
  // antennas, with a coil at the base
  for (const s of [-1, 1]) {
    const bx = 256 + s * 74
    const pts: number[][] = []
    for (let i = 0; i <= 14; i++) pts.push([bx + s * i * 0.6 + (i % 2 ? 6 : -6), 170 - i * 3.4])
    line(ctx, pts, 2)
    line(ctx, [[bx + s * 9, 122], [bx + s * 34, 26]], 2.2)
  }
  return read(ctx, 0.86)
}

// Raked sand: straight furrows that give way to rings around three stones.
function garden(): Density {
  const [, ctx] = canvas()
  const stones = [
    [176, 196, 30],
    [350, 150, 20],
    [316, 356, 24],
  ]
  for (let y = 36; y <= 476; y += 13) line(ctx, [[30, y], [482, y]], 1.5)
  ctx.fillStyle = '#000'
  for (const [x, y, r] of stones) disc(ctx, x, y, r + 50)
  ctx.fillStyle = '#fff'
  for (const [x, y, r] of stones) {
    for (let k = 1; k <= 4; k++) ring(ctx, x, y, r + k * 11.5, 1.5)
    ctx.beginPath()
    ctx.ellipse(x, y, r, r * 0.74, -0.3, 0, Math.PI * 2)
    ctx.fill()
  }
  return read(ctx, 0.9)
}

// Measure, model, act: three stations on one closed loop.
function loop(): Density {
  const [, ctx] = canvas()
  const cx = 256
  const cy = 268
  const R = 168
  ring(ctx, cx, cy, R, 2.6)
  for (let k = 0; k < 3; k++) {
    const a = -Math.PI / 2 + (k * Math.PI * 2) / 3
    const x = cx + Math.cos(a) * R
    const y = cy + Math.sin(a) * R
    ctx.fillStyle = '#000'
    disc(ctx, x, y, 26)
    ctx.fillStyle = '#fff'
    ring(ctx, x, y, 22, 3)
    disc(ctx, x, y, 7)
    // an arrowhead a third of the way to the next station
    const b = a + Math.PI / 3
    const ax = cx + Math.cos(b) * R
    const ay = cy + Math.sin(b) * R
    const t = b + Math.PI / 2
    line(
      ctx,
      [
        [ax - Math.cos(t) * 13 + Math.cos(b) * 9, ay - Math.sin(t) * 13 + Math.sin(b) * 9],
        [ax, ay],
        [ax - Math.cos(t) * 13 - Math.cos(b) * 9, ay - Math.sin(t) * 13 - Math.sin(b) * 9],
      ],
      2.6,
    )
  }
  return read(ctx, 0.86)
}

function psi(): Density {
  const [, ctx] = canvas()
  ctx.lineWidth = 30
  ctx.beginPath()
  ctx.moveTo(140, 120)
  ctx.bezierCurveTo(140, 330, 372, 330, 372, 120)
  ctx.stroke()
  line(ctx, [[256, 76], [256, 440]], 30)
  line(ctx, [[196, 440], [316, 440]], 16)
  return read(ctx, 0.9)
}

function exists(): Density {
  const [, ctx] = canvas()
  line(ctx, [[352, 104], [352, 408]], 30)
  for (const y of [104, 256, 408]) line(ctx, [[160, y], [352, y]], 30)
  return read(ctx, 0.9)
}

// A square wave: on, wait, off, and again. The first pulse is the accent.
function pulse(): Density {
  const [, ctx] = canvas()
  const lo = 330
  const hi = 186
  const x0 = 28
  const period = 76
  const one = (x: number) => [[x + 20, lo], [x + 20, hi], [x + 58, hi], [x + 58, lo]]
  const pts: number[][] = [[x0, lo]]
  for (let k = 0; k < 6; k++) pts.push(...one(x0 + k * period))
  pts.push([484, lo])
  line(ctx, pts, 3.2)
  accent(ctx, () => line(ctx, one(x0), 3.2))
  return read(ctx, 0.86)
}

// Rings spreading out from a small red dot: three closed rings near the
// centre, then broken arcs that thin and dim toward the edge.
function ripple(): Density {
  const [, ctx] = canvas()
  const cx = 256
  const cy = 256
  const rings = 9
  for (let k = 0; k < rings; k++) {
    const t = k / (rings - 1)
    const r = 30 + k * 24 + t * t * 14
    const width = 2.8 - t * 1.4
    const grey = Math.round(255 - t * 150)
    ctx.strokeStyle = `rgb(${grey},${grey},${grey})`
    ctx.lineWidth = width
    if (k < 3) {
      ring(ctx, cx, cy, r, width)
      continue
    }
    // Each outer ring is a few arcs with gaps, turned a little from the last.
    const arcs = 3 + (k % 2)
    const turn = k * 0.61
    for (let a = 0; a < arcs; a++) {
      const start = turn + (a / arcs) * Math.PI * 2
      const span = ((Math.PI * 2) / arcs) * (0.78 - t * 0.28)
      ctx.beginPath()
      ctx.arc(cx, cy, r, start, start + span)
      ctx.stroke()
    }
  }
  ctx.strokeStyle = '#fff'
  accent(ctx, () => disc(ctx, cx, cy, 7))
  return read(ctx, 0.88)
}

// A pole vault from the side: runway with stride ticks, the planting box, a
// bent pole, the flight arc, two standards with the red crossbar, and the pit.
function vault(): Density {
  const [, ctx] = canvas()
  const ground = 396
  const box = 270
  const apex = [box + 64, 120]
  const k = (ground - apex[1]) / 110 ** 2
  const arc = (x: number) => apex[1] + k * (x - apex[0]) ** 2
  // runway and stride ticks
  line(ctx, [[54, ground], [box + 14, ground]], 2)
  ctx.strokeStyle = '#8a8a8a'
  for (let x = 74; x <= box - 40; x += 30) line(ctx, [[x, ground + 6], [x, ground + 14]], 1.5)
  ctx.strokeStyle = '#fff'
  // planting box
  line(ctx, [[box - 14, ground], [box, ground + 16], [box + 14, ground]], 2)
  // bent pole, from the box up to the flight arc
  ctx.lineWidth = 2.2
  ctx.beginPath()
  ctx.moveTo(box, ground + 12)
  ctx.quadraticCurveTo(box - 34, 300, box + 18, arc(box + 18))
  ctx.stroke()
  // flight arc, from take-off over the bar and down into the pit
  const pts: number[][] = []
  for (let x = apex[0] - 110; x <= apex[0] + 106; x += 3) pts.push([x, arc(x)])
  line(ctx, pts, 1.8)
  // standards and crossbar
  for (const x of [apex[0] - 26, apex[0] + 26]) line(ctx, [[x, ground], [x, 150]], 2.4)
  accent(ctx, () => line(ctx, [[apex[0] - 32, 166], [apex[0] + 32, 166]], 3))
  // landing pit
  ctx.lineWidth = 1.5
  ctx.strokeRect(apex[0] - 38, ground, 150, 34)
  return read(ctx, 0.88)
}

// ---- image scenes -------------------------------------------------------

async function load(url: string): Promise<HTMLImageElement> {
  const img = new Image()
  img.decoding = 'async'
  img.src = url
  await img.decode()
  return img
}

async function fromImage(url: string, figure: number): Promise<Density> {
  const img = await load(url)
  const c = document.createElement('canvas')
  c.width = img.naturalWidth
  c.height = img.naturalHeight
  const ctx = c.getContext('2d', { willReadFrequently: true })!
  ctx.drawImage(img, 0, 0)
  const px = ctx.getImageData(0, 0, c.width, c.height).data
  const d = new Float32Array(c.width * c.height)
  for (let i = 0; i < d.length; i++) {
    const v = px[i * 4] / 255
    d[i] = v < 0.035 ? 0 : v
  }
  return { w: c.width, h: c.height, d, figure }
}

// The drawn figure and the photograph side by side, either side of a line.
async function mirror(): Promise<Density> {
  const [a, p] = await Promise.all([load(avatarLight), load(portraitLight)])
  const [, ctx] = canvas()
  ctx.drawImage(a, 0, 126, 252, 252)
  ctx.drawImage(p, 280, 116, 220, 275)
  ctx.fillStyle = '#9a9a9a'
  ctx.fillRect(264, 96, 2, 320)
  const den = read(ctx, 0.9)
  for (let i = 0; i < den.d.length; i++) if (den.d[i] < 0.035) den.d[i] = 0
  return den
}

const BUILD: Record<LayerName, () => Density | Promise<Density>> = {
  wave,
  drift,
  fork,
  braid,
  circuit,
  ratio,
  table,
  robot,
  garden,
  loop,
  psi,
  exists,
  pulse,
  'portrait-ink': () => fromImage(portraitInk, 0.93),
  'avatar-ink': () => fromImage(avatarInk, 0.93),
  'portrait-light': () => fromImage(portraitLight, 0.92),
  'avatar-light': () => fromImage(avatarLight, 0.92),
  mirror,
  ripple,
  vault,
}

export async function buildLayer(index: number, n: number): Promise<Float32Array> {
  const name = LAYERS[index]
  const den = await BUILD[name]()
  return sample(den, n, 0x9e3779b1 ^ (index * 7919))
}
