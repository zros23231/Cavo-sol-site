import { Mark } from '@/components/marks'
import { Ar } from '@/components/icons'
import { t, u } from '@/lib/i18n'
import { Italic } from '@/lib/text'

export default function NotFound() {
  return (
    <section className="phero g lost" data-bg="light">
      <Mark emblem="cs" className="lostm" />
      <h1 className="ptitle"><Italic text={t('This page has drifted *out to sea.*')} /></h1>
      <p className="soft">{t('The link may be old, or the page may have moved.')}</p>
      <a className="lnk" href={u('/')}>{t('Back to the shore')}{' '}<Ar />
      </a>
    </section>
  )
}
