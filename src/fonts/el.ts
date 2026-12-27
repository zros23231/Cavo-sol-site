// Greek: GFS Didot is the Greek Didot, the same family of shapes as Bodoni; Commissioner carries the text.
// The Latin faces stay in front for the names, codes and numbers they were chosen for.
// (adjustFontFallback is off for the faces in front: their stand-in would otherwise catch the letters meant for the next face)
import { Bodoni_Moda, Commissioner, GFS_Didot, Jost } from 'next/font/google'

const didot = GFS_Didot({ weight: '400', subsets: ['greek'], variable: '--f-didot', display: 'swap' })
const serif = Bodoni_Moda({ subsets: ['latin'], style: ['normal', 'italic'], axes: ['opsz'], variable: '--f-bodoni', display: 'swap', adjustFontFallback: false })
const latin = Jost({ weight: ['300', '400', '500'], subsets: ['latin'], variable: '--f-jost', display: 'swap', adjustFontFallback: false })
const sans = Commissioner({ weight: ['300', '400', '500'], subsets: ['greek'], variable: '--f-comm', display: 'swap' })

export const fonts = `${didot.variable} ${serif.variable} ${latin.variable} ${sans.variable}`
