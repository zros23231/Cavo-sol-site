// Greek: Noto Serif Display has Bodoni's contrast in Greek, upright and italic, with a μ that stays
// readable small (GFS Didot's loses its tail); Commissioner carries the text.
// The Latin faces stay in front for the names, codes and numbers they were chosen for.
// (adjustFontFallback is off for the faces in front: their stand-in would otherwise catch the letters meant for the next face; see alone.ts)
import { Bodoni_Moda, Commissioner, Jost } from 'next/font/google'
import localFont from 'next/font/local'

import { alone } from './alone'

const serif = Bodoni_Moda({ subsets: ['latin'], style: ['normal', 'italic'], axes: ['opsz'], variable: '--f-bodoni', display: 'swap', adjustFontFallback: false })
// (kept as files, Greek letters only, so it can stand in front of Bodoni: Bodoni has a μ, a Δ and a Ω of its own that don't match)
const greek = localFont({
  src: [
    { path: './noto-serif-display-greek.woff2', weight: '400', style: 'normal' },
    { path: './noto-serif-display-greek-italic.woff2', weight: '400', style: 'italic' },
  ],
  variable: '--f-notod',
  display: 'swap',
  adjustFontFallback: false,
  declarations: [{ prop: 'unicode-range', value: 'U+370-377, U+37A-37F, U+384-38A, U+38C, U+38E-3A1, U+3A3-3FF' }],
})
const latin = Jost({ weight: ['300', '400', '500'], subsets: ['latin'], variable: '--f-jost', display: 'swap', adjustFontFallback: false })
const sans = Commissioner({ weight: ['300', '400', '500'], subsets: ['greek'], variable: '--f-comm', display: 'swap' })

export const fonts = `${serif.variable} ${greek.variable} ${latin.variable} ${sans.variable}`
export const faces = alone({ '--f-bodoni': serif, '--f-jost': latin })
