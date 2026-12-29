/** Every home at Sol Marina has one colour and one thing from the island. The same pair is on its card, in its
 *  window and on its stamp, so a buyer can ask for "the one with the turtle". */
export type Ground = 'orange' | 'pink' | 'lemon' | 'leaf' | 'pine'
export type HomeThing = { ground: Ground; art: string; src: string; small: string; w: number; h: number }

const obj = (art: string, w: number, h: number) => ({ art, src: `/media/objects/${art}.webp`, small: `/media/objects/${art}-s.webp`, w, h })

export const HOME_THINGS: Record<string, HomeThing> = {
  '101': { ground: 'pink', ...obj('taxi', 1078, 376) },
  '102': { ground: 'pine', ...obj('cat', 1076, 486) },
  '201': { ground: 'lemon', ...obj('chair', 481, 944) },
  '202': { ground: 'leaf', ...obj('flamingo', 605, 998) },
  '301': { ground: 'orange', ...obj('turtle', 956, 431) },
  '302': { ground: 'pink', ...obj('surfboard', 420, 1500) },
  '401': { ground: 'lemon', art: 'judas', src: '/media/cutouts/judas-hang-1200.webp', small: '/media/cutouts/judas-hang-640.webp', w: 1200, h: 1204 },
  '402': { ground: 'pine', ...obj('orange', 800, 810) },
}
