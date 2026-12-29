import type { CSSProperties } from 'react'
import { Bodoni_Moda, Italiana, Jost } from 'next/font/google'

const display = Italiana({ weight: '400', subsets: ['latin'], variable: '--f-display', display: 'swap' })
const serif = Bodoni_Moda({ subsets: ['latin'], style: ['normal', 'italic'], axes: ['opsz'], variable: '--f-serif', display: 'swap' })
const sans = Jost({ weight: ['300', '400', '500'], subsets: ['latin', 'cyrillic'], variable: '--f-sans', display: 'swap' })

export const fonts = `${display.variable} ${serif.variable} ${sans.variable}`
/** Set on <html>. Only the languages with two faces in one line of type need it: see alone.ts */
export const faces: CSSProperties | undefined = undefined
