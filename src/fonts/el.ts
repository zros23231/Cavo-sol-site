// Greek: GFS Didot is the Greek Didot, the same family of shapes as Bodoni; Noto Serif Display brings
// a true italic to it, and Commissioner carries the text.
// The Latin faces stay in front for the names, codes and numbers they were chosen for.
// (adjustFontFallback is off for the faces in front: their stand-in would otherwise catch the letters meant for the next face)
import { Bodoni_Moda, Commissioner, GFS_Didot, Jost, Noto_Serif_Display } from 'next/font/google'

const didot = GFS_Didot({ weight: '400', subsets: ['greek'], variable: '--f-didot', display: 'swap' })
const serif = Bodoni_Moda({ subsets: ['latin'], style: ['normal', 'italic'], axes: ['opsz'], variable: '--f-bodoni', display: 'swap', adjustFontFallback: false })
const greek = Noto_Serif_Display({ weight: '400', subsets: ['greek'], style: ['normal', 'italic'], variable: '--f-notod', display: 'swap' })
const latin = Jost({ weight: ['300', '400', '500'], subsets: ['latin'], variable: '--f-jost', display: 'swap', adjustFontFallback: false })
const sans = Commissioner({ weight: ['300', '400', '500'], subsets: ['greek'], variable: '--f-comm', display: 'swap' })

export const fonts = `${didot.variable} ${serif.variable} ${greek.variable} ${latin.variable} ${sans.variable}`
