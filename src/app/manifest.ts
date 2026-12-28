import type { MetadataRoute } from 'next'

import { LOCALE, RTL, t, u } from '@/lib/i18n'

export const dynamic = 'force-static'

/** /manifest.webmanifest: name, colours and icons when the site is saved to a phone's home screen. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: t('Cavo Sol · Residential developer in Cyprus'),
    short_name: 'Cavo Sol',
    start_url: u('/'),
    lang: LOCALE,
    dir: RTL ? 'rtl' : 'ltr',
    display: 'browser',
    background_color: '#ffffff',
    theme_color: '#ffffff',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon-mask-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }
}
