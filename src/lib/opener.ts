// Where the eye and the keyboard go when a dialog closes: back to the button or the link that opened it. Safari gives a button
// no focus when it is pressed with a mouse or a finger, so what was pressed last is remembered here as well. Without that a
// visitor who listens to the page (VoiceOver on an iPhone) would begin again at its top.
let pressed: HTMLElement | null = null
let byHand = false
if (typeof document !== 'undefined') {
  document.addEventListener('click', (e) => (pressed = (e.target as Element).closest<HTMLElement>('button,a[href]')), true)
  document.addEventListener('pointerdown', () => (byHand = true), true)
  document.addEventListener('keydown', () => (byHand = false), true)
}

/** Asked while a dialog opens, before it takes the focus: what opened it. */
export function opener(): HTMLElement | null {
  const on = document.activeElement as HTMLElement | null
  return on && on !== document.body ? on : pressed
}

/** Asked when it has closed. The ring round the button is for the keyboard only. */
export function returnTo(to: HTMLElement | null) {
  to?.focus({ preventScroll: true, focusVisible: !byHand } as FocusOptions)
}
