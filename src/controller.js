import {
  smooth,
  makeState,
  lettering,
  T,
  clip,
  mix,
  PI,
  abs,
  min,
  max,
  exp
} from './graphics.js'
import { putting } from './scenes/golf.js'
import { padel } from './scenes/padel.js'
import { warehouse } from './scenes/cart.js'
import { woodland } from './scenes/tree.js'
import { paint } from './scenes/paint.js'
import { wrapping } from './scenes/cut.js'
import { breaker } from './scenes/sail.js'
import { postal } from './scenes/send.js'
import { bath } from './scenes/clean.js'
import { night } from './scenes/snooze.js'
import { lawn } from './scenes/trim.js'
import { lottery } from './scenes/reveal.js'
import { soda } from './scenes/open.js'
const definitions = {
  golf: {
    label: 'Swipe to putt',
    success: 'Hole in one!',
    build: putting,
    demoTime: 1600,
    split: [23, 0],
    outro: 260
  },
  padel: {
    label: 'Swipe to serve',
    success: 'Nice shot!',
    build: padel,
    demoTime: 1500,
    split: [18, 18],
    outro: 670
  },
  cart: { label: 'Swipe to load', success: 'All aboard!', build: warehouse, demoTime: 1800 },
  tree: {
    label: 'Swipe to decorate',
    success: 'Merry Christmas!',
    build: woodland,
    demoTime: 2000,
    outro: 620
  },
  paint: { label: 'Swipe to paint', success: 'Painted!', build: paint },
  cut: { label: 'Swipe to cut', success: 'Surprise!', build: wrapping },
  sail: { label: 'Swipe to sail', success: 'Bon voyage!', build: breaker },
  send: { label: 'Swipe to send', success: 'Sent!', build: postal },
  clean: { label: 'Swipe to clean', success: 'All clean!', build: bath },
  trim: { label: 'Swipe to trim', success: 'Fresh cut!', build: lawn },
  reveal: { label: 'Swipe to reveal', success: 'Lucky you!', build: lottery },
  open: { label: 'Swipe to open', success: 'Cheers!', build: soda },
  snooze: { label: 'Swipe to snooze', success: 'Sweet dreams', build: night }
}
// All instances share the GL context and multisample buffers. Each button
// keeps its own last frame, so idle scenes do not have to render again.
let engine = null
function acquireRenderer() {
  if (!engine) {
    const buffer = document.createElement('canvas')
    const gl = buffer.getContext('webgl2', {
      alpha: true,
      antialias: true,
      premultipliedAlpha: true,
      powerPreference: 'low-power'
    })
    if (!gl) return null
    const renderer = new T.WebGLRenderer({ canvas: buffer, context: gl, alpha: true, antialias: true })
    engine = { buffer, renderer, gl, users: 0 }
  }
  const pool = engine
  pool.users++
  return {
    ...pool,
    release() {
      if (--pool.users === 0) {
        pool.renderer.dispose()
        pool.renderer.forceContextLoss()
        engine = null
      }
    }
  }
}
function connect(root, options = {}) {
  const canvas = root.querySelector('canvas'),
    face = root.querySelector('.sw-fallback')
  const variant = root.dataset.scene,
    def = definitions[variant]
  let disposeScene, renderScene, textures
  let localTime = 0
  let drag = null,
    finished = false,
    transition = null,
    hover = 0,
    tilt = 0,
    finish = 0,
    hoverGoal = 0,
    tiltGoal = 0,
    speed = 0,
    press = 0,
    p = 0,
    was = 0,
    last = 0,
    frame = 0,
    until = 0,
    settledAt = -Infinity,
    disposed = false
  let peak = 0
  const ac = new AbortController()
  const listen = (target, type, fn) => target.addEventListener(type, fn, { signal: ac.signal })
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const fine = matchMedia('(pointer: fine) and (hover: hover)')
  function copy() {
    const label = options.label?.() || def.label,
      success = options.success?.() || def.success
    if (textures) lettering(textures, label, success, def.split)
    face.textContent = finished ? success : label
    root.setAttribute('aria-label', face.textContent)
    request()
  }
  function setup() {
    const view = canvas.getContext('2d', { alpha: true })
    if (!view) return
    const lease = acquireRenderer()
    if (!lease) return
    const { gl, buffer, renderer } = lease
    const scene = new T.Scene()
    const camera = new T.PerspectiveCamera((2 * Math.atan(72 / 1550) * 180) / PI, 560 / 144, 500, 2400)
    camera.position.set(0, -153, 1542.43)
    camera.lookAt(0, 0, 0)
    const state = makeState()
    textures = state
    const update = def.build(scene, state)
    let width = root.offsetWidth
    const resize = new ResizeObserver((entries) => {
      width = entries[0].contentRect.width
      request()
    })
    resize.observe(root)
    renderScene = (data) => {
      // Keep a supersampled image at the same CSS size, also on high-DPI displays.
      const density = min(4, max(3, devicePixelRatio * 2))
      const scale = min(4, (density * width) / 500)
      const w = Math.round(scale * 560),
        h = Math.round(scale * 144)
      if (!w || !h) return
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
        view.globalCompositeOperation = 'copy'
      }
      if (buffer.width !== w || buffer.height !== h) renderer.setSize(w, h, false)
      state.uP.value = data.p
      state.uX.value = data.x
      state.uTime.value = data.time
      state.uHover.value = data.hover
      state.uFinish.value = data.finish
      state.uTravel.value = data.grab
      state.uSpeed.value = data.speed
      update(data)
      renderer.render(scene, camera)
      if (!gl.isContextLost()) {
        view.drawImage(buffer, 0, 0)
        root.setAttribute('data-webgl', '')
      }
    }
    listen(buffer, 'webglcontextlost', (e) => {
      e.preventDefault()
      root.removeAttribute('data-webgl')
    })
    listen(buffer, 'webglcontextrestored', () => request())
    disposeScene = () => {
      resize.disconnect()
      const resources = new Set()
      for (const uniform of Object.values(state)) if (uniform.value?.isTexture) resources.add(uniform.value)
      scene.traverse((n) => {
        if (n.isMesh) {
          resources.add(n.geometry)
          resources.add(n.material)
        }
        if (n.isInstancedMesh) resources.add(n)
      })
      for (const item of resources) item.dispose()

      lease.release()
      root.removeAttribute('data-webgl')
    }
  }
  function request(ms = 0) {
    if (disposed) return
    if (ms) until = Math.max(until, performance.now() + ms)
    if (!frame) frame = requestAnimationFrame(tick)
  }
  function showComplete(now, instant) {
    finished = true
    settledAt = instant ? -Infinity : now
    if (instant) finish = 1
    root.setAttribute('data-done', '')
    root.setAttribute('aria-disabled', 'true')
    root.removeAttribute('data-busy')
    copy()
    if (!instant) request(1700)
    options.onComplete?.(variant)
  }
  // Motion spring, sampled over 500 ms with 0.2 bounce.
  const spring = [
    0, 0.05334, 0.17551, 0.32448, 0.47402, 0.60932, 0.72344, 0.81454, 0.88383, 0.9341, 0.96879, 0.99133,
    1.00486, 1.01199, 1.01483, 1.01499, 1.01361, 1.01152, 1.00922, 1.00703, 1.00511, 1.00353, 1.0023, 1.00139,
    1.00074, 1
  ]
  function settle(t) {
    const f = t * (spring.length - 1),
      i = Math.min(spring.length - 2, Math.floor(f))
    return mix(spring[i], spring[i + 1], f - i)
  }
  function tick(now) {
    frame = 0
    if (disposed) return
    const dt = now - last > 180 ? 1 / 60 : Math.max(0.001, Math.min(0.06, (now - last) / 1000))
    last = now
    localTime += dt
    const reduce = reduced.matches
    if (transition) {
      const { start, from, demo, to } = transition
      const t = reduce ? 1 : clip((now - start) / (demo ? def.demoTime || 1000 : 500))
      const k = demo ? t : settle(t)
      p = mix(from, to, k)
      if (t >= 1 || (to === 1 && (k >= 1 || p >= 0.996))) {
        transition = null
        p = to
        if (to === 1) showComplete(now, reduce)
      }
    }
    if (disposed) return
    if (was !== p) options.onProgress?.(clip(p))
    if (disposed) return
    const delta = clip(0.5 + (0.18 * (p - was)) / dt) * 2 - 1
    const blend = reduce ? 1 : 1 - exp(-dt * 20)
    was = p
    press = mix(press, drag || transition?.demo ? 1 : 0, blend)
    speed = mix(speed, delta, blend)
    hover = mix(hover, hoverGoal, blend)
    tilt = mix(tilt, tiltGoal, blend)
    if (finished) finish = reduce ? 1 : smooth(0, variant === 'send' ? 285 : 245, now - settledAt)
    else finish = 0
    const x = mix(variant === 'send' ? -194 : -195, variant === 'send' ? 204 : 195, p)
    const burst = finished ? min(4, (now - settledAt) / 1000) : -1
    const boarding = finished ? burst : transition?.disembark ? max(0, (transition.start - now) / 420) : 0
    if (!transition || transition.to === 1) peak = max(peak, clip(p))
    else peak = transition.from > 0 ? clip(p / transition.from) * transition.reached : 0
    if (p <= 0.001 && !drag) peak = 0
    if (renderScene) {
      renderScene({
        p: clip(p),
        x,
        peak,
        dragging: !!drag,
        demo: !!transition?.demo,
        returning: transition?.to === 0,
        grab: reduce ? 0 : press,
        hover: reduce ? 0 : hover,
        tilt: reduce ? 0 : tilt,
        time: reduce ? 0 : localTime,
        speed: reduce ? 0 : speed,
        finish,
        burst,
        boarding,
        reduce,
        dt,
        endTime: finished
          ? burst
          : transition?.rewindMs
            ? max(0, ((transition.start - now) * transition.rewindMs) / 250000)
            : 0
      })
    }
    if (!root.hasAttribute('data-webgl')) root.style.setProperty('--sw-pos', clip(p) * 78 + '%')
    const waving = variant === 'trim' && hoverGoal > 0 && !finished
    if (transition || (!reduce && (now < until || drag || waving))) request()
  }
  function release() {
    if (!drag) return
    const id = drag.id
    drag = null
    if (root.hasPointerCapture(id)) root.releasePointerCapture(id)
    root.removeAttribute('data-grab')
    tiltGoal = 0
    hoverGoal = 0
  }
  function run(to, demo = false, instant = false) {
    release()
    if (to) root.setAttribute('data-busy', '')
    else root.removeAttribute('data-busy')
    if (instant || reduced.matches) {
      transition = null
      p = to
      peak = to
      if (to) showComplete(performance.now(), true)
    } else transition = { from: p, to, start: performance.now(), demo, reached: peak }
    request(
      ['clean', 'trim', 'open', 'reveal', 'paint', 'cut', 'sail', 'tree', 'cart', 'golf', 'padel'].includes(
        variant
      )
        ? 1500
        : 700
    )
  }
  function reset(instant = false) {
    if (disposed) return
    const rewind =
      finished && variant === 'sail' && !instant && !reduced.matches
        ? min(1.185, max(0, (performance.now() - settledAt) / 1000))
        : 0
    const rewindMs =
      finished && def.outro && !instant && !reduced.matches
        ? min(def.outro, performance.now() - settledAt)
        : 0
    finished = false
    settledAt = -Infinity
    finish = 0
    root.removeAttribute('data-done')
    root.removeAttribute('aria-disabled')
    copy()
    run(0, false, instant)
    if (rewindMs && transition) {
      transition.rewindMs = rewindMs
      transition.start += 250
    }
    if (rewind && transition) {
      transition.disembark = true
      transition.start += rewind * 420
    }
  }
  function locked() {
    return (
      finished ||
      transition?.to === 1 ||
      root.disabled ||
      ((transition?.disembark || transition?.rewindMs) && transition.start > performance.now())
    )
  }
  function move(e) {
    if (!drag || e.pointerId !== drag.id) return
    const dx = e.clientX - drag.x
    if (!drag.moved && abs(dx) < 4) return
    drag.moved = true
    const n = drag.p + dx / drag.length
    p = clip(n) + 0.015 * Math.tanh((n - clip(n)) * 6)
    tiltGoal = 2 * clip(0.5 + (e.clientY - drag.y) / drag.height) - 1
    request()
  }
  function cancel(e) {
    if (!drag || (e?.pointerId != null && drag.id !== e.pointerId)) return
    run(0)
  }
  listen(root, 'pointerdown', (e) => {
    if (locked() || drag || !e.isPrimary || e.button !== 0) return
    const r = root.getBoundingClientRect()
    const offset = (e.clientX - r.left) / r.width
    const travel = offset <= 0.22 + 0.78 * p ? 0.78 : max(0.38, (0.89 - offset) / max(0.01, 1 - p))
    transition = null
    root.setPointerCapture(e.pointerId)
    root.setAttribute('data-grab', '')
    drag = {
      x: e.clientX,
      y: e.clientY,
      id: e.pointerId,
      length: r.width * travel,
      height: r.height,
      p,
      moved: false
    }
    request()
  })
  listen(root, 'pointermove', (e) => {
    if (drag) return move(e)
    if (!locked() && fine.matches && e.pointerType !== 'touch') {
      const r = root.getBoundingClientRect()
      tiltGoal = (2 * (e.clientY - r.top)) / r.height - 1
      hoverGoal = 1
      request(420)
    }
  })
  listen(root, 'pointerleave', () => {
    if (!drag) {
      tiltGoal = hoverGoal = 0
      request(420)
    }
  })
  listen(root, 'pointerup', (e) => {
    if (!drag || drag.id !== e.pointerId) return
    move(e)
    const tap = !drag.moved && abs(e.clientY - drag.y) < 6
    if (!tap && p >= 0.88) run(1)
    else if (tap && options.tapToComplete?.()) run(1, true)
    else run(0)
  })
  listen(root, 'pointercancel', cancel)
  listen(root, 'lostpointercapture', cancel)
  listen(window, 'blur', cancel)
  listen(window, 'keydown', (e) => {
    if (e.key === 'Escape') cancel()
  })
  listen(root, 'click', (e) => {
    if (e.detail === 0 && !locked() && !drag) run(1, false, true)
  })
  listen(reduced, 'change', () => request())
  setup()
  copy()
  document.fonts?.load('770 28px "Little Swipes"').then(() => {
    if (!disposed) copy()
  })
  return {
    reset,
    copy,
    destroy() {
      disposed = true
      release()
      ac.abort()
      cancelAnimationFrame(frame)
      disposeScene?.()
    }
  }
}

export { definitions, connect }
