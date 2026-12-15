<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { connect, definitions } from './controller.js'
import { swipeVariants, type SwipeButtonProps, type SwipeVariant } from './types.js'

const props = withDefaults(defineProps<SwipeButtonProps>(), {
  variant: 'send',
  tapToComplete: false
})
const emit = defineEmits<{
  complete: [variant: SwipeVariant]
  progress: [value: number]
}>()
const scene = computed(() => swipeVariants.includes(props.variant) ? props.variant : 'send')
const prompt = computed(() => props.label || definitions[scene.value].label)
const button = ref<HTMLButtonElement | null>(null)
let control: ReturnType<typeof connect> | undefined

function mount() {
  control?.destroy()
  if (!button.value) return
  control = connect(button.value, {
    label: () => props.label,
    success: () => props.successLabel,
    tapToComplete: () => props.tapToComplete,
    onComplete: name => emit('complete', name),
    onProgress: value => emit('progress', value)
  })
}

onMounted(mount)
watch(scene, mount, { flush: 'post' })
watch(() => [props.label, props.successLabel], () => control?.copy(), { flush: 'post' })
watch(() => props.disabled, disabled => {
  if (disabled && !button.value?.hasAttribute('data-done')) control?.reset(true)
})
onBeforeUnmount(() => control?.destroy())
defineExpose({ reset: () => control?.reset() })
</script>

<template>
  <button
    ref="button"
    :key="scene"
    :data-scene="scene"
    :disabled="disabled"
    type="button"
    class="little-swipe"
    aria-live="polite"
    :aria-label="prompt"
  >
    <span class="sw-fallback" aria-hidden="true">{{ prompt }}</span>
    <canvas aria-hidden="true"></canvas>
  </button>
</template>
