import test from 'node:test'
import assert from 'node:assert/strict'
import { JSDOM } from 'jsdom'

const { window } = new JSDOM('<div id="app"></div>', { pretendToBeVisual: true })
const { document } = window
Object.assign(globalThis, { window, document })
for (const name of [
  'SVGElement',
  'Element',
  'AbortController',
  'requestAnimationFrame',
  'cancelAnimationFrame'
]) {
  globalThis[name] = window[name]
}
globalThis.matchMedia = (query) =>
  Object.assign(new window.EventTarget(), { matches: query.includes('reduced-motion') })
window.HTMLCanvasElement.prototype.getContext = () => null
const { createApp, h, nextTick, reactive } = await import('vue')
const { SwipeButton } = await import('vue-3d-swipes')

function mount(t, options = {}) {
  const events = []
  const props = reactive(options)
  const app = createApp({
    render() {
      return h(SwipeButton, { ref: 'swipe', ...props, onComplete: (name) => events.push(name) })
    }
  })
  const instance = app.mount('#app')
  t.after(() => app.unmount())
  return {
    props,
    events,
    button: () => document.querySelector('button'),
    reset: () => instance.$refs.swipe.reset()
  }
}

function drag(element, fraction, cancel = false) {
  element.getBoundingClientRect = () => ({ left: 0, top: 0, width: 500, height: 88 })
  element.setPointerCapture = () => {}
  element.hasPointerCapture = () => false
  const send = (type, x) =>
    element.dispatchEvent(
      new window.PointerEvent(type, {
        isPrimary: true,
        pointerId: 3,
        button: 0,
        clientX: x,
        clientY: 44
      })
    )
  send('pointerdown', 55)
  send('pointermove', 55 + fraction * 390)
  send(cancel ? 'pointercancel' : 'pointerup', 55 + fraction * 390)
}

test('disabling a button blocks completion, and reset rearms it', async (t) => {
  const { props, events, button, reset } = mount(t, { disabled: true })
  button().click()
  assert.deepEqual(events, [])
  props.disabled = false
  await nextTick()
  button().click()
  button().click()
  assert.deepEqual(events, ['send'])
  reset()
  assert.equal(button().getAttribute('aria-label'), 'Swipe to send')
  button().click()
  assert.deepEqual(events, ['send', 'send'])
})

test('drag threshold, interruption, tap opt-in and labels without WebGL', async (t) => {
  const { props, events, button, reset } = mount(t, {
    variant: 'tree',
    label: 'Light up',
    successLabel: 'Lit!'
  })
  drag(button(), 0)
  drag(button(), 0.87)
  drag(button(), 1, true)
  assert.deepEqual(events, [])
  drag(button(), 0.89)
  assert.deepEqual(events, ['tree'])
  assert.equal(button().getAttribute('aria-label'), 'Lit!')
  reset()
  props.label = 'Decorate'
  props.tapToComplete = true
  await nextTick()
  assert.equal(button().getAttribute('aria-label'), 'Decorate')
  drag(button(), 0)
  assert.deepEqual(events, ['tree', 'tree'])
})

test('changing scenes disconnects the old button and resets the new one', async (t) => {
  const { props, events, button } = mount(t, { variant: 'cart' })
  const old = button()
  props.variant = 'padel'
  await nextTick()
  old.click()
  button().click()
  assert.deepEqual(events, ['padel'])
})
