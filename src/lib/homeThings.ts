/** Every home at Sol Marina has one colour and one thing from the island. The same pair is on its card, in its
 *  window and on its stamp, so a buyer can ask for "the one with the turtle". */
export type Ground = 'orange' | 'pink' | 'lemon' | 'leaf' | 'pine'
/** `s`: how wide the small copy is. `door` and `card`: the thing's share of the width of its front door (--k in doors.css)
 *  and of its card (--tw in joined.css). */
export type HomeThing = { ground: Ground; art: string; src: string; small: string; w: number; h: number; s: number; door: number; card: number }

const obj = (art: string, w: number, h: number, s: number, door: number, card: number) => ({ art, src: `/media/objects/${art}.webp`, small: `/media/objects/${art}-s.webp`, w, h, s, door, card })

export const HOME_THINGS: Record<string, HomeThing> = {
  '101': { ground: 'pink', ...obj('taxi', 1078, 376, 539, 1.44, 0.84) },
  '102': { ground: 'pine', ...obj('cat', 1076, 486, 538, 0.7, 0.8) },
  '201': { ground: 'lemon', ...obj('chair', 481, 944, 240, 0.42, 0.42) },
  '202': { ground: 'leaf', ...obj('flamingo', 605, 998, 302, 0.6, 0.5) },
  '301': { ground: 'orange', ...obj('turtle', 956, 431, 478, 1.02, 0.66) },
  '302': { ground: 'pink', ...obj('surfboard', 420, 1500, 240, 0.33, 0.25) },
  '401': { ground: 'lemon', art: 'judas', src: '/media/cutouts/judas-hang-1200.webp', small: '/media/cutouts/judas-hang-640.webp', w: 1200, h: 1204, s: 640, door: 0.98, card: 0.66 },
  '402': { ground: 'pine', ...obj('orange', 800, 810, 400, 0.46, 0.45) },
}
