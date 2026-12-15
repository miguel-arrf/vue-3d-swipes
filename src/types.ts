export const swipeVariants = [
  'golf', 'padel', 'cart', 'tree', 'paint', 'cut', 'sail',
  'send', 'clean', 'snooze', 'trim', 'reveal', 'open'
] as const

export type SwipeVariant = (typeof swipeVariants)[number]

export interface SwipeButtonProps {
  /** Scene used for the swipe. Defaults to send. */
  variant?: SwipeVariant
  /** Text shown before completing the swipe. */
  label?: string
  /** Text shown after completing the swipe. */
  successLabel?: string
  disabled?: boolean
  /** Play the full gesture on click or tap. Off by default. */
  tapToComplete?: boolean
}

export interface SwipeButtonHandle {
  reset(): void
}
