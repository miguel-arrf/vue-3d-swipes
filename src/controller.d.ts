import type { SwipeVariant } from './types.js'

export const definitions: Record<SwipeVariant, { label: string; success: string }>

export function connect(root: HTMLButtonElement, options: {
  label: () => string | undefined
  success: () => string | undefined
  tapToComplete: () => boolean
  onComplete: (variant: SwipeVariant) => void
  onProgress: (progress: number) => void
}): {
  copy(): void
  reset(instant?: boolean): void
  destroy(): void
}
