import { Mark } from '@/components/marks'
import { Ar } from '@/components/icons'
import { t, u } from '@/lib/i18n'
import { Italic } from '@/lib/text'

export default function NotFound() {
  return (
    <section className="phero g lost" data-bg="light">
      <Mark emblem="cs" className="lostm" />
      <h1 className="ptitle"><Italic text={t('This page has *moved out.*')} /></h1>
      <p className="soft">{t('The link may be old, or the address may have a typo in it.')}</p>
      <a className="lnk" href={u('/')}>{t('Back to the home page')}{' '}<Ar />
      </a>
    </section>
  )
}
