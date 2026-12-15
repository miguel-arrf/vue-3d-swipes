<script setup lang="ts">
import { ref } from 'vue'
import { SwipeButton, swipeVariants, type SwipeButtonHandle } from '../src'

const buttons = ref<SwipeButtonHandle[]>([])
const completed = ref(false)

function reset() {
  buttons.value.forEach((button) => button.reset())
  completed.value = false
}
</script>

<template>
  <main aria-label="Swipe buttons">
    <SwipeButton
      v-for="name in swipeVariants"
      :key="name"
      ref="buttons"
      :variant="name"
      tap-to-complete
      @complete="completed = true"
    />
    <button id="reset" :hidden="!completed" type="button" @click="reset">↺ Reset</button>
  </main>
</template>
