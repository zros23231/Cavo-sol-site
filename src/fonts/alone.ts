import type { CSSProperties } from 'react'

type Face = { style: { fontFamily: string } }

// next/font puts a stand-in (the device's own Arial or Times New Roman) behind each face it loads. In front of a second face the
// stand-in catches the letters meant for that one: Arabic headlines come out in Times, Greek text in Arial. adjustFontFallback: false
// is meant to leave the stand-in out, but the Turbopack build ignores it for Google fonts. So <html> names those faces once more, alone.
export const alone = (faces: Record<`--f-${string}`, Face>) =>
  Object.fromEntries(Object.entries(faces).map(([name, face]) => [name, face.style.fontFamily.split(',')[0]])) as CSSProperties
