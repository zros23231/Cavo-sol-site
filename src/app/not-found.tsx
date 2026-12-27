import { Door } from '@/components/Door'
import { Ar } from '@/components/icons'
import { t, u } from '@/lib/i18n'
import { Italic } from '@/lib/text'

export default function NotFound() {
  return (
    <section className="phero g lost" data-bg="light">
      <a className="lostd" href={u('/')} tabIndex={-1} aria-hidden="true">
        <Door number="404" />
      </a>
      <h1 className="ptitle"><Italic text={t('This page has *moved out.*')} /></h1>
      <p className="soft">{t('The link may be old, or the address may have a typo in it.')}</p>
      <a className="lnk" href={u('/')}>{t('Back to the home page')}{' '}<Ar />
      </a>
    </section>
  )
}
