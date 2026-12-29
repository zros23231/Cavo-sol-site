// Russian: Forum has the Roman proportions of Italiana, Playfair Display stands in for Bodoni (with a true
// italic), and Jost already speaks Cyrillic.
// (adjustFontFallback is off for the faces in front: their stand-in would otherwise catch the letters meant for the next face; see alone.ts)
import { Bodoni_Moda, Forum, Jost, Playfair_Display } from 'next/font/google'

import { alone } from './alone'

const display = Forum({ weight: '400', subsets: ['latin', 'cyrillic'], variable: '--f-forum', display: 'swap' })
const serif = Bodoni_Moda({ subsets: ['latin'], style: ['normal', 'italic'], axes: ['opsz'], variable: '--f-bodoni', display: 'swap', adjustFontFallback: false })
const cyr = Playfair_Display({ weight: '400', subsets: ['cyrillic'], style: ['normal', 'italic'], variable: '--f-playfair', display: 'swap' })
const sans = Jost({ weight: ['300', '400', '500'], subsets: ['latin', 'cyrillic'], variable: '--f-jost', display: 'swap' })

export const fonts = `${display.variable} ${serif.variable} ${cyr.variable} ${sans.variable}`
export const faces = alone({ '--f-bodoni': serif })
