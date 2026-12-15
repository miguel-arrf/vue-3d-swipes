# Vue 3D Swipes

Thirteen swipe-to-confirm buttons for Vue 3. Putt a ball, cut wrapping paper, or wind a string of lights around a Christmas tree. The scenes render live in Three.js and follow your finger in both directions.

[**Try all 13 buttons live**](https://site-vue-3d-swipes.vercel.app/) · [Download the offline demo](https://github.com/miguel-arrf/vue-3d-swipes/releases/download/v0.1.0/Swipes.html)

[![The 13 swipe buttons, including golf, padel, a cart, a Christmas tree, scissors and an icebreaker](https://raw.githubusercontent.com/miguel-arrf/vue-3d-swipes/main/docs/gallery.png)](https://site-vue-3d-swipes.vercel.app/)

## Install

```sh
npm install vue-3d-swipes
```

Use Vue 3.4 or newer. The package installs Three.js. Import the stylesheet once, for example in `main.ts`.

```ts
import 'vue-3d-swipes/style.css'
```

## Vue

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { SwipeButton, type SwipeButtonHandle, type SwipeVariant } from 'vue-3d-swipes'

const button = ref<SwipeButtonHandle | null>(null)
const completed = ref<SwipeVariant | null>(null)

function reset() {
  button.value?.reset()
  completed.value = null
}
</script>

<template>
  <SwipeButton ref="button" variant="golf" @complete="completed = $event" />
  <button v-if="completed" type="button" @click="reset">Play again</button>
</template>
```

## Nuxt

Add `'vue-3d-swipes/style.css'` to the `css` array in `nuxt.config.ts`. Import `SwipeButton` directly in your page. The button renders on the server and starts WebGL after mounting.

## Scenes

| Variant | What happens when you swipe |
| --- | --- |
| `golf` | A putter strikes the ball and it drops into the cup. |
| `padel` | A racket serves over a net and the ball rebounds off glass. |
| `cart` | Four parcels hop from a conveyor onto a trolley. |
| `tree` | A tree spins through snow, winds up a cable and lights up. |
| `paint` | A roller lays down a rainbow. |
| `cut` | Scissors cut wrapping paper to reveal a gift. |
| `sail` | An icebreaker clears a channel and picks up a penguin. |
| `send` | A sealed envelope slips into a mail slot. |
| `clean` | A duck clears the foam and uncovers ducklings. |
| `snooze` | A moon pulls a quilt over the night sky. |
| `trim` | A mower cuts a path through grass and daisies. |
| `reveal` | A coin scratches away a foil coating. |
| `open` | A pull tab peels open a soda can. |

## API

| Prop | Default | Purpose |
| --- | --- | --- |
| `variant` | `'send'` | Choose a scene. The package also exports `swipeVariants` and the `SwipeVariant` type. |
| `label` | Scene prompt | Set the initial label. Short phrases work best, especially around the golf ball and net. |
| `success-label` | Scene result | Set the message after a completed gesture. |
| `disabled` | `false` | Disable the native button. |
| `tap-to-complete` | `false` | Allow a tap or click to play the full action. The playground enables this. |

Release at 88% or farther to complete a swipe. Releasing earlier or pressing Escape cancels it. Enter and Space activate the focused button. The button stays completed until you call `reset()` on its template ref.

- `@progress` emits a number from 0 to 1, including the return motion.
- `@complete` emits the variant once per completed gesture. When you start a request, use a label such as “Sending…” and reset the button if the request fails.
- `SwipeButtonProps` and `SwipeButtonHandle` are available as TypeScript types.

The controls fill their container up to 500 px. Allow at least 280 px of width and around 40 px between rows for the moving objects. Buttons share a renderer, respect reduced motion, and fall back to a plain swipe control without WebGL 2.

## Development

```sh
npm ci
npm test
npm run typecheck
npm run playground
```

See [development and releases](https://github.com/miguel-arrf/vue-3d-swipes/blob/main/docs/development.md) for the scene structure and release steps.

## License

MIT. The stylesheet embeds Nunito under the SIL Open Font License. See `LICENSE-NUNITO`.
