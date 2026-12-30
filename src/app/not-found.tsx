/* eslint-disable @next/next/no-img-element */
import { FrontDoor } from '@/components/FrontDoor'
import { Ar } from '@/components/icons'
import { t, u } from '@/lib/i18n'
import { Italic } from '@/lib/text'

/** Whoever lived at 404 has gone: the door is open, the pictures have left their marks on the wall, the bulb is still on. */
export default function NotFound() {
  return (
    <section className="phero g lost" data-bg="door">
      <div className="lost-t">
        <h1 className="ptitle"><Italic text={t('This page has *moved out.*')} /></h1>
        <p className="soft">{t('The link may be old, or the address may have a typo in it.')}</p>
        <a className="lnk" href={u('/')}>{t('Back to the home page')}{' '}<Ar />
        </a>
      </div>
      <div className="lost-d" aria-hidden="true">
        <span className="lost-n">404</span>
        <FrontDoor door={{ window: 'lemon', frame: 'pink', line: 'pine', leaf: 'sun' }} leaves>
          <span className="lost-r">
            <i />
            <i />
            <b />
          </span>
        </FrontDoor>
        {/* lazy, or every page of the website would load this one ahead */}
        <img className="lost-ff" src="/media/things/flipflop.webp" alt="" width={223} height={560} loading="lazy" draggable={false} />
      </div>
      <span className="mosaic lost-f" aria-hidden="true" />
    </section>
  )
}
