import type { Metadata } from 'next'

import { Crumb } from '@/components/bits'
import { pages } from '@/lib/content'
import { seo } from '@/lib/seo'
import { t } from '@/lib/i18n'

const P = pages.privacy
export const metadata: Metadata = seo({ path: '/privacy/', title: t('Privacy and cookies'), description: t('What we keep when you write to us, why and for how long, and how to ask us to delete it. The site sets no cookies.') })

export default function Privacy() {
  return (
    <section className="phero g" style={{ paddingBottom: 'clamp(72px,12vw,180px)' }} data-bg="light">
      <Crumb items={[['Cavo Sol', '/'], [P.title]]} />
      <h1 className="ptitle ptitle--long">{P.title}</h1>
      <div className="legal">
        <p className="soft">{P.intro}</p>
        {P.updated ? <p className="cap">{t('Last updated {updated}', { updated: P.updated })}</p> : null}
        {P.sections.map((s) => (
          <div key={s.h}>
            <h3>{s.h}</h3>
            <p>{s.p}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
