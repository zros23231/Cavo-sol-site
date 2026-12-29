// Arabic: El Messiri for headings (a modern naskh with the thick and thin of Bodoni), Alexandria for text (as even
// and geometric as Jost).
// (adjustFontFallback is off for the faces in front: their stand-in would otherwise catch the letters meant for the next face; see alone.ts)
import { Alexandria, Bodoni_Moda, El_Messiri, Jost } from 'next/font/google'

import { alone } from './alone'

const display = El_Messiri({ weight: ['400', '500'], subsets: ['arabic'], variable: '--f-messiri', display: 'swap' })
const serif = Bodoni_Moda({ subsets: ['latin'], style: ['normal', 'italic'], axes: ['opsz'], variable: '--f-bodoni', display: 'swap', adjustFontFallback: false })
const latin = Jost({ weight: ['300', '400', '500'], subsets: ['latin'], variable: '--f-jost', display: 'swap', adjustFontFallback: false })
const sans = Alexandria({ weight: ['300', '400', '500'], subsets: ['arabic'], variable: '--f-alex', display: 'swap' })

export const fonts = `${display.variable} ${serif.variable} ${latin.variable} ${sans.variable}`
export const faces = alone({ '--f-bodoni': serif, '--f-jost': latin })
