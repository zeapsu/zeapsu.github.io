// The point field: one WebGL2 context that draws N points and morphs them
// between scene layers. Two looks share the geometry:
//   ink    dark points alpha-blended onto a transparent canvas (paper shows
//          through), drawn straight to the screen
//   light  additive points with motion trails over a slow interference
//          pattern, composited over the ground with a small red/cyan split
// Layers live in one float texture array and are fetched by gl_VertexID, so
// there are no vertex buffers at all.
import { LAYERS, buildLayer, type Look } from './scenes'

export interface Rect {
  /** center in CSS px */
  x: number
  y: number
  /** half-extent in CSS px: scene units -1..1 map to this many pixels */
  s: number
  /** rotation in radians */
  r: number
}

export interface Frame {
  from: number
  to: number
  mix: number
  rectA: Rect
  rectB: Rect
  look: Look
  /** seconds; frozen under reduced motion */
  time: number
  /** 0 calm .. 1 restless: scroll speed and mode */
  agitation: number
  /** 0 .. 1 calms the light look's optics ahead of a turn to ink */
  settle: number
  pointer: { x: number; y: number; k: number }
  /** base point diameter in CSS px */
  size: number
  /** overall opacity, used to dip the field during a look change; the light
   *  look's ground fades with it so the page ground shows through */
  fade: number
  color: [number, number, number]
  accent: [number, number, number]
  ground: [number, number, number]
}

const TRI = `#version 300 es
out vec2 vUv;
void main() {
  vec2 v = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  vUv = v;
  gl_Position = vec4(v * 2.0 - 1.0, 0.0, 1.0);
}`

const POINT_VS = `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2DArray;
uniform sampler2DArray uLayers;
uniform int uSide, uFrom, uTo;
uniform float uMix, uTime, uDpr, uSize, uAgit, uTurb, uWander, uPush, uFade;
uniform vec4 uRectA, uRectB;
uniform vec2 uRes;
uniform vec3 uPointer;
out float vAlpha;
out float vAccent;

float hash(float n) { return fract(sin(n * 12.9898) * 43758.5453); }

vec2 place(vec2 p, vec4 rc) {
  float c = cos(rc.w), s = sin(rc.w);
  return rc.xy + mat2(c, s, -s, c) * (p * rc.z);
}

void main() {
  int id = gl_VertexID;
  ivec2 tc = ivec2(id % uSide, id / uSide);
  vec4 a = texelFetch(uLayers, ivec3(tc, uFrom), 0);
  vec4 b = texelFetch(uLayers, ivec3(tc, uTo), 0);
  float fid = float(id);
  float r1 = hash(fid + 0.37), r2 = hash(fid * 1.7 + 4.1), r3 = hash(fid * 0.31 + 9.7);

  // Each point leaves and lands on its own schedule.
  float t = smoothstep(r1 * 0.58, r1 * 0.58 + 0.42, uMix);
  float e = t * t * (3.0 - 2.0 * t);
  float accA = step(3.0, a.z), accB = step(3.0, b.z);
  vec2 pa = place(a.xy, uRectA), pb = place(b.xy, uRectB);
  vec2 p = mix(pa, pb, e);

  float transit = sin(3.14159265 * t);
  vec2 dir = pb - pa;
  p += vec2(-dir.y, dir.x) * transit * (r2 - 0.5) * 0.3;
  p += vec2(sin(p.y * 0.012 + uTime * 0.8 + r2 * 6.283), cos(p.x * 0.014 - uTime * 0.7 + r3 * 6.283))
       * transit * uTurb;

  float w = uWander * (0.4 + r3) * (1.0 + uAgit * 5.0);
  p += vec2(sin(uTime * (0.6 + r2) + r1 * 6.283), cos(uTime * (0.5 + r3) + r2 * 6.283)) * w;

  // Looking disturbs it: points lean away from the pointer.
  vec2 d = p - uPointer.xy;
  float dist = length(d);
  p += (d / max(dist, 1.0)) * uPointer.z * uPush * exp(-dist * dist / 14000.0);

  float size = mix(a.z - 4.0 * accA, b.z - 4.0 * accB, e);
  vAlpha = mix(a.w, b.w, e) * uFade;
  vAccent = mix(accA, accB, e);
  gl_PointSize = max(uSize * size * uDpr * (1.0 + transit * 0.5), 1.0);
  vec2 clip = p / uRes * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
}`

const POINT_FS = `#version 300 es
precision highp float;
uniform vec3 uColor, uAccent;
uniform float uGain;
in float vAlpha;
in float vAccent;
out vec4 o;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = (1.0 - smoothstep(0.14, 0.5, d)) * vAlpha * uGain;
  o = vec4(mix(uColor, uAccent, vAccent) * a, a);
}`

// Trails: last frame, slightly magnified and dimmed, under this frame's points.
const FADE_FS = `#version 300 es
precision highp float;
uniform sampler2D uPrev;
uniform float uDecay;
in vec2 vUv;
out vec4 o;
void main() {
  vec2 uv = (vUv - 0.5) * 0.9985 + 0.5;
  o = max(texture(uPrev, uv) * uDecay - 0.002, 0.0);
}`

const COMPOSITE_FS = `#version 300 es
precision highp float;
uniform sampler2D uTrail;
uniform vec2 uRes;
uniform float uTime, uDpr, uSplit, uWave, uFade;
uniform vec4 uSrc[4];
uniform vec3 uGround;
in vec2 vUv;
out vec4 o;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main() {
  vec2 px = vUv * uRes;
  float f = 0.0;
  for (int i = 0; i < 4; i++) {
    float r = length(px - uSrc[i].xy) / uDpr;
    f += uSrc[i].w * sin(r * 0.042 - uTime * 0.9 + uSrc[i].z) / (1.0 + r * 0.003);
  }
  vec3 warm = vec3(1.0, 0.27, 0.2), cool = vec3(0.16, 0.76, 0.86);
  vec3 bg = mix(cool, warm, smoothstep(-0.7, 0.7, f)) * f * f * uWave;

  vec2 c = vUv - 0.5;
  vec2 off = (c * 0.012 + vec2(0.0012, 0.0)) * uSplit;
  float r = texture(uTrail, vUv + off).r;
  vec2 gb = texture(uTrail, vUv - off).gb;
  vec3 col = uGround + bg * (1.0 - 0.55 * dot(c, c) * 4.0) + vec3(r, gb);
  col *= 1.0 - 0.38 * smoothstep(0.25, 0.85, length(c));
  col += (hash(px + fract(uTime) * 91.0) - 0.5) * 0.028;
  // premultiplied: clamp before fade so RGB never exceeds alpha
  o = vec4(clamp(col, 0.0, 1.0) * uFade, uFade);
}`

// Sampled layers are kept per point count so a remount after a lost context
// re-uploads instead of re-sampling.
const cache = new Map<string, Promise<Float32Array>>()
function layerData(index: number, n: number) {
  const key = `${index}:${n}`
  let p = cache.get(key)
  if (!p) {
    p = buildLayer(index, n).catch((err) => {
      cache.delete(key)
      throw err
    })
    cache.set(key, p)
  }
  return p
}

export class Field {
  readonly side: number
  readonly count: number
  private gl: WebGL2RenderingContext
  private points: WebGLProgram
  private fade: WebGLProgram
  private composite: WebGLProgram
  private layers: WebGLTexture
  private loaded = new Set<number>()
  private pending = new Set<number>()
  private failed = new Set<number>()
  private retries = new Map<number, number>()
  private targets: { fbo: WebGLFramebuffer; tex: WebGLTexture }[] = []
  private targetSize = [0, 0]
  private flip = 0
  private float = false
  private dead = false
  private lastLook: Look | null = null
  private uniforms = new Map<WebGLProgram, Map<string, WebGLUniformLocation | null>>()
  private canvas: HTMLCanvasElement
  onLayer: (() => void) | null = null
  onFail: ((index: number) => void) | null = null

  constructor(canvas: HTMLCanvasElement, side: number) {
    this.canvas = canvas
    const gl = canvas.getContext('webgl2', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      powerPreference: 'high-performance',
    })
    if (!gl) throw new Error('webgl2 unavailable')
    this.gl = gl
    this.side = side
    this.count = side * side
    this.float = !!gl.getExtension('EXT_color_buffer_float')
    this.points = this.program(POINT_VS, POINT_FS)
    this.fade = this.program(TRI, FADE_FS)
    this.composite = this.program(TRI, COMPOSITE_FS)

    this.layers = gl.createTexture()!
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.layers)
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, gl.RGBA16F, side, side, LAYERS.length)
    for (const p of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D_ARRAY, p, gl.NEAREST)
    for (const p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D_ARRAY, p, gl.CLAMP_TO_EDGE)
    gl.bindVertexArray(gl.createVertexArray())
    gl.disable(gl.DEPTH_TEST)
  }

  private program(vs: string, fs: string) {
    const gl = this.gl
    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!
      gl.shaderSource(s, src)
      gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader')
      return s
    }
    const p = gl.createProgram()!
    gl.attachShader(p, compile(gl.VERTEX_SHADER, vs))
    gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fs))
    gl.linkProgram(p)
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? 'link')
    this.uniforms.set(p, new Map())
    return p
  }

  private u(p: WebGLProgram, name: string) {
    const m = this.uniforms.get(p)!
    if (!m.has(name)) m.set(name, this.gl.getUniformLocation(p, name))
    return m.get(name)!
  }

  /** Ask for a layer; it uploads when its points have been sampled. */
  ensure(index: number) {
    if (index < 0 || this.loaded.has(index) || this.pending.has(index) || this.failed.has(index)) return
    this.pending.add(index)
    layerData(index, this.count)
      .then((data) => {
        if (this.dead) return
        const gl = this.gl
        gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.layers)
        gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, index, this.side, this.side, 1, gl.RGBA, gl.FLOAT, data)
        this.loaded.add(index)
        this.retries.delete(index)
        this.onLayer?.()
      })
      .catch((err) => {
        const tries = (this.retries.get(index) ?? 0) + 1
        this.retries.set(index, tries)
        if (tries >= 2) {
          this.failed.add(index)
          console.warn('field layer failed', LAYERS[index], err)
          this.onFail?.(index)
        }
      })
      .finally(() => this.pending.delete(index))
  }

  has(index: number) {
    return this.loaded.has(index)
  }

  resize(w: number, h: number, dpr: number) {
    const cw = Math.max(1, Math.floor(w * dpr))
    const ch = Math.max(1, Math.floor(h * dpr))
    if (this.canvas.width !== cw || this.canvas.height !== ch) {
      this.canvas.width = cw
      this.canvas.height = ch
    }
  }

  private ensureTargets() {
    const gl = this.gl
    const { width: w, height: h } = this.canvas
    if (this.targetSize[0] === w && this.targetSize[1] === h && this.targets.length) return
    for (const t of this.targets) {
      gl.deleteFramebuffer(t.fbo)
      gl.deleteTexture(t.tex)
    }
    this.targets = [0, 1].map(() => {
      const tex = gl.createTexture()!
      gl.bindTexture(gl.TEXTURE_2D, tex)
      if (this.float) gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, w, h)
      else gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      const fbo = gl.createFramebuffer()!
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo)
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      return { fbo, tex }
    })
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    this.targetSize = [w, h]
  }

  private drawPoints(f: Frame, dpr: number, gain: number, light: boolean) {
    const gl = this.gl
    const p = this.points
    const w = this.canvas.width / dpr
    const h = this.canvas.height / dpr
    gl.useProgram(p)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.layers)
    gl.uniform1i(this.u(p, 'uLayers'), 0)
    gl.uniform1i(this.u(p, 'uSide'), this.side)
    gl.uniform1i(this.u(p, 'uFrom'), f.from)
    gl.uniform1i(this.u(p, 'uTo'), f.to)
    gl.uniform1f(this.u(p, 'uMix'), f.mix)
    gl.uniform1f(this.u(p, 'uTime'), f.time)
    gl.uniform1f(this.u(p, 'uDpr'), dpr)
    gl.uniform1f(this.u(p, 'uSize'), f.size)
    gl.uniform1f(this.u(p, 'uAgit'), f.agitation)
    gl.uniform1f(this.u(p, 'uTurb'), light ? 70 : 22)
    gl.uniform1f(this.u(p, 'uWander'), light ? 1.5 : 0.45)
    gl.uniform1f(this.u(p, 'uPush'), light ? 46 : 16)
    gl.uniform1f(this.u(p, 'uFade'), light ? 1 : f.fade)
    gl.uniform1f(this.u(p, 'uGain'), gain)
    gl.uniform4f(this.u(p, 'uRectA'), f.rectA.x, f.rectA.y, f.rectA.s, f.rectA.r)
    gl.uniform4f(this.u(p, 'uRectB'), f.rectB.x, f.rectB.y, f.rectB.s, f.rectB.r)
    gl.uniform2f(this.u(p, 'uRes'), w, h)
    gl.uniform3f(this.u(p, 'uPointer'), f.pointer.x, f.pointer.y, f.pointer.k)
    gl.uniform3f(this.u(p, 'uColor'), ...f.color)
    gl.uniform3f(this.u(p, 'uAccent'), ...f.accent)
    gl.drawArrays(gl.POINTS, 0, this.count)
  }

  render(f: Frame, dpr: number) {
    if (this.dead) return
    const gl = this.gl
    const { width: w, height: h } = this.canvas
    gl.viewport(0, 0, w, h)
    gl.enable(gl.BLEND)

    if (f.look === 'ink') {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
      this.drawPoints(f, dpr, 0.92, false)
      this.lastLook = 'ink'
      return
    }

    this.ensureTargets()
    // Coming back from ink, the trails still hold the last light frame.
    if (this.lastLook !== 'light') {
      gl.clearColor(0, 0, 0, 0)
      for (const t of this.targets) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, t.fbo)
        gl.clear(gl.COLOR_BUFFER_BIT)
      }
      this.lastLook = 'light'
    }
    const prev = this.targets[this.flip]
    const next = this.targets[1 - this.flip]
    this.flip = 1 - this.flip
    // A still frame has no history to keep: decay 0 makes it exact. Settling
    // shortens the trails so streaks condense into points.
    const still = f.time === 0
    const decay = still ? 0 : (0.8 + 0.1 * Math.min(1, f.agitation)) * (1 - 0.5 * f.settle)

    gl.bindFramebuffer(gl.FRAMEBUFFER, next.fbo)
    gl.disable(gl.BLEND)
    gl.useProgram(this.fade)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, prev.tex)
    gl.uniform1i(this.u(this.fade, 'uPrev'), 0)
    gl.uniform1f(this.u(this.fade, 'uDecay'), decay)
    gl.drawArrays(gl.TRIANGLES, 0, 3)

    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE)
    // Energy-conserving: a point at rest settles at its own brightness and a
    // moving one smears into a dimmer streak.
    this.drawPoints(f, dpr, 0.5 * (1 - decay), true)

    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.disable(gl.BLEND)
    const c = this.composite
    gl.useProgram(c)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, next.tex)
    gl.uniform1i(this.u(c, 'uTrail'), 0)
    gl.uniform2f(this.u(c, 'uRes'), w, h)
    gl.uniform1f(this.u(c, 'uTime'), f.time)
    gl.uniform1f(this.u(c, 'uDpr'), dpr)
    gl.uniform1f(this.u(c, 'uSplit'), (0.22 + f.agitation * 2.0) * (1 - f.settle))
    gl.uniform1f(this.u(c, 'uWave'), 0.075 * (1 - 0.85 * f.settle))
    gl.uniform1f(this.u(c, 'uFade'), f.fade)
    gl.uniform3f(this.u(c, 'uGround'), ...f.ground)
    const t = f.time
    const src = [
      [w * (0.22 + 0.1 * Math.sin(t * 0.11)), h * (0.3 + 0.12 * Math.cos(t * 0.09)), 0, 1],
      [w * (0.8 + 0.08 * Math.cos(t * 0.07)), h * (0.68 + 0.1 * Math.sin(t * 0.13)), 2.1, 1],
      [w * (0.5 + 0.2 * Math.sin(t * 0.05 + 1)), h * (0.12 + 0.05 * Math.cos(t * 0.08)), 4.2, 0.7],
      // the pointer is a source too; GL's y axis runs up
      [f.pointer.x * dpr, h - f.pointer.y * dpr, 1.0, 1.3 * f.pointer.k],
    ]
    src.forEach((s, i) => gl.uniform4f(this.u(c, `uSrc[${i}]`), s[0], s[1], s[2], s[3]))
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  dispose() {
    this.dead = true
  }
}
