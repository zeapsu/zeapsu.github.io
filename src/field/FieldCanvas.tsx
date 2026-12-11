import { useEffect, useRef, useState } from 'react'
import { Field, type Frame } from './Field'
import { LAYERS, layerFor, type Look } from './scenes'
import { stage, onInvalidate, useReducedMotion } from './stage'
import { setField, releaseField } from './ready'

// One fixed canvas behind the page. It owns the WebGL context, the pointer,
// and the frame loop; what to draw comes from `stage`.

function cssColor(name: string): [number, number, number] {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
  const m = v.match(/^#([0-9a-f]{6})$/i)
  if (!m) return [0.5, 0.5, 0.5]
  const n = parseInt(m[1], 16)
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}

export function FieldCanvas() {
  const ref = useRef<HTMLCanvasElement>(null)
  // Bumped when the GL context is lost, which remounts the canvas.
  const [epoch, setEpoch] = useState(0)
  const reduced = useReducedMotion()

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const root = document.documentElement
    const small = Math.min(innerWidth, innerHeight) < 700
    let field: Field
    try {
      field = new Field(canvas, small ? 150 : 256)
    } catch (err) {
      // No WebGL2: the page carries itself with real images instead.
      console.warn('field disabled:', err)
      root.dataset.gl = 'off'
      return
    }
    root.dataset.gl = 'on'
    field.onFail = (index) => {
      const name = LAYERS[index]
      if (name.startsWith('avatar-') || name.startsWith('portrait-')) root.dataset.gl = 'off'
    }
    setField(field)

    const onLost = (e: Event) => {
      e.preventDefault()
      setEpoch((n) => n + 1)
    }
    canvas.addEventListener('webglcontextlost', onLost)

    const pointer = { x: -999, y: -999, tx: -999, ty: -999, k: 0, tk: 0 }
    const onMove = (e: PointerEvent) => {
      pointer.tx = e.clientX
      pointer.ty = e.clientY
      if (pointer.x < -900) {
        pointer.x = e.clientX
        pointer.y = e.clientY
      }
      pointer.tk = 1
    }
    const onLeave = () => (pointer.tk = 0)
    if (!reduced) {
      addEventListener('pointermove', onMove, { passive: true })
      addEventListener('pointerdown', onMove, { passive: true })
      document.addEventListener('pointerleave', onLeave)
    }

    // The look on screen; `data-look` mirrors it for tests and tools.
    let shown: Look = stage.look
    root.dataset.look = shown
    let fade = 0
    let lastY = scrollY
    let speed = 0
    let colors = { key: '', ink: [0, 0, 0] as [number, number, number], accent: [1, 0, 0] as [number, number, number], ground: [0, 0, 0] as [number, number, number] }
    const readColors = () => {
      const key = `${root.dataset.mode}`
      if (key === colors.key) return
      colors = { key, ink: cssColor('--field'), accent: cssColor('--accent'), ground: cssColor('--ground') }
    }
    readColors()

    const t0 = performance.now()
    let raf = 0
    let visible = !document.hidden

    const draw = () => {
      const w = innerWidth
      const h = innerHeight

      // A look change dips the field out, swaps pipelines, and brings it back.
      // Swap before sizing so reversing into the light look allocates FBOs once
      // at the new look's DPR cap.
      if (shown !== stage.look) {
        fade += (0 - fade) * (reduced ? 1 : 0.34)
        if (fade < 0.04) {
          shown = stage.look
          root.dataset.look = shown
          readColors()
        }
      } else {
        readColors()
        fade += (1 - fade) * (reduced ? 1 : 0.12)
      }

      const light = shown === 'light'
      const dpr = Math.min(devicePixelRatio || 1, light ? 1.5 : 2)
      field.resize(w, h, dpr)

      const dy = Math.abs(scrollY - lastY)
      lastY = scrollY
      speed += (Math.min(dy / 60, 1) - speed) * 0.12
      pointer.x += (pointer.tx - pointer.x) * 0.14
      pointer.y += (pointer.ty - pointer.y) * 0.14
      pointer.k += (pointer.tk - pointer.k) * 0.08
      pointer.tk *= 0.985

      const from = layerFor(stage.from, shown)
      const to = layerFor(stage.to, shown)
      field.ensure(from)
      field.ensure(to)

      const scale = Math.max(stage.rectA.s, stage.rectB.s)
      const frame: Frame = {
        from,
        to,
        mix: stage.mix,
        rectA: stage.rectA,
        rectB: stage.rectB,
        look: shown,
        time: reduced ? 0 : (performance.now() - t0) / 1000,
        agitation: reduced ? 0 : Math.min(1, stage.agitation + speed * (light ? 0.9 * (1 - stage.settle) : 0.35)),
        settle: stage.settle,
        pointer: reduced ? { x: -999, y: -999, k: 0 } : pointer,
        size: Math.min(2.6, Math.max(1.15, scale / 190)) * (small ? 1.5 : 1) * (light ? 1.15 : 1),
        fade,
        color: colors.ink,
        accent: colors.accent,
        ground: colors.ground,
      }
      field.render(frame, dpr)
    }

    // Warm the remaining layers only while the field is active.
    let warm = 0
    const warmTimer = setInterval(() => {
      if (!stage.active) return
      while (warm < LAYERS.length && field.has(warm)) warm++
      if (warm >= LAYERS.length) return clearInterval(warmTimer)
      field.ensure(warm++)
    }, 260)

    let stop: () => void
    if (reduced) {
      // No loop: draw when the stage changes, a layer lands, or the window
      // resizes. A second pass lets a look change finish its swap.
      const once = () => {
        if (!stage.active) return
        draw()
        draw()
      }
      field.onLayer = once
      const off = onInvalidate(once)
      addEventListener('resize', once)
      once()
      stop = () => {
        off()
        removeEventListener('resize', once)
      }
    } else {
      const loop = () => {
        if (visible && stage.active) draw()
        raf = requestAnimationFrame(loop)
      }
      raf = requestAnimationFrame(loop)
      const onVis = () => (visible = !document.hidden)
      document.addEventListener('visibilitychange', onVis)
      stop = () => {
        cancelAnimationFrame(raf)
        document.removeEventListener('visibilitychange', onVis)
      }
    }

    return () => {
      stop()
      clearInterval(warmTimer)
      canvas.removeEventListener('webglcontextlost', onLost)
      removeEventListener('pointermove', onMove)
      removeEventListener('pointerdown', onMove)
      document.removeEventListener('pointerleave', onLeave)
      field.dispose()
      releaseField(field)
    }
  }, [epoch, reduced])

  return <canvas key={epoch} ref={ref} className="field" aria-hidden="true" />
}
