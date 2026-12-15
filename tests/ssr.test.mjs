import test from 'node:test'
import assert from 'node:assert/strict'
import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import Swipes, { SwipeButton, swipeVariants } from 'vue-3d-swipes'

test('both imports point at the same component', () => {
  assert.equal(Swipes, SwipeButton)
  assert.equal(new Set(swipeVariants).size, 13)
})

for (const variant of swipeVariants) {
  test(variant + ' renders an accessible button on the server', async () => {
    const html = await renderToString(createSSRApp({ render: () => h(SwipeButton, { variant }) }))
    assert.match(html, /<button[^>]+type="button"/)
    assert.ok(html.includes('data-scene="' + variant + '"'))
    assert.match(html, /aria-label="Swipe to [^"]+"/)
    assert.match(html, /canvas aria-hidden="true"/)
  })
}
