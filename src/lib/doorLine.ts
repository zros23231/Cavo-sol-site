/** The line of an arch door, from one foot over the arch to the other: w wide, h high, half a pixel inside its box so that a line of
 *  one pixel stays sharp. The layout also sends this function to the browser as text, so it must not use anything from outside itself. */
export function doorLine(w: number, h: number) {
  const r = Math.max(1, Math.min(w / 2, h) - 0.5)
  return `M.5 ${h}V${r + 0.5}A${r} ${r} 0 0 1 ${r + 0.5} .5H${w - r - 0.5}A${r} ${r} 0 0 1 ${w - 0.5} ${r + 0.5}V${h}`
}
