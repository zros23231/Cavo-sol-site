import type { Metadata } from 'next'

import { PageHead, Ph } from '@/components/bits'
import { Prefill } from '@/components/Client'
import { CoastMap, type MapStop } from '@/components/CoastMap'
import { CyprusNow } from '@/components/CyprusNow'
import { handle } from '@/components/Chrome'
import { Mark } from '@/components/marks'
import { featuredProject as fp, pages, settings } from '@/lib/content'
import { Italic } from '@/lib/text'
import { Ar, Icon } from '@/components/icons'
import { seo } from '@/lib/seo'
import { t } from '@/lib/i18n'

const C = pages.contact
export const metadata: Metadata = seo({ path: '/contact/', title: t('Contact and office in Nicosia'), description: t('Talk to Cavo Sol, property developer in Cyprus. Visit our Nicosia office, book a viewing in Limassol or ask us anything.'), card: 'contact' })

export default function Contact() {
  const s = settings
  return (
    <>
      <PageHead crumb={t('Contact')} title={<Italic text={C.title} />} art={null}>
        {/* the coffee stands on the line over the office's address; it books the visit */}
        <div className="cof">
          <Prefill className="cof-a" msg={t("I'd like to visit your office for a coffee.")} label={t('Book a visit to our office')}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/media/things/coffee.webp" alt="" width={925} height={640} draggable={false} />
          </Prefill>
        </div>
        <div className="cgrid" data-dim="">
          <div data-dim-item="">
            <p className="cap">{t('Sales')}</p>
            <p className={s.phone ? 'cbig ctel' : 'cbig'}>{s.phone ? <a href={`tel:${s.phone.replace(/[^+\d]/g, '')}`}><bdi dir="ltr">{s.phone}</bdi></a> : t('We call you')}</p>
            {s.whatsapp ? (
              <a className="lnk" href={`https://wa.me/${s.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noopener">{t('WhatsApp us')}{' '}<Ar />
              </a>
            ) : (
              <Prefill msg="" className="lnk">{t('Ask for a call back')}{' '}<Ar />
              </Prefill>
            )}
          </div>
          <div data-dim-item="">
            <p className="cap">{t('Email')}</p>
            <p className="cbig cmail">
              <a href={`mailto:${s.email}`} style={{ overflowWrap: 'anywhere' }}>
                {s.email}
              </a>
            </p>
            <p className="cmail-row">
              <button type="button" className="copybtn" data-copy={s.email} data-copied={t('Email address copied')}>
                <Icon name="copy" />{t('Copy address')}</button>
              <Prefill className="lnk">{t('Or use the form')}{' '}<Ar />
              </Prefill>
            </p>
            {(s.socials ?? []).map((x) => (
              <p key={x.url} className="csoc">
                <a className="lnk" href={x.url} target="_blank" rel="noopener me">
                  {x.label} <bdi>{handle(x.url, x.label)}</bdi> <Ar />
                </a>
              </p>
            ))}
          </div>
          <div data-dim-item="">
            <p className="cap">{t('Office')}</p>
            {s.address ? (
              <address className="cbig caddr">
                {s.address.split('\n').map((l) => (
                  <span key={l}>{l}</span>
                ))}
              </address>
            ) : (
              <p className="cbig">{s.city}</p>
            )}
            {s.mapLink ? (
              <a className="lnk" href={s.mapLink} target="_blank" rel="noopener">{t('Open in Google Maps')}{' '}<Ar />
              </a>
            ) : null}
            <p className="soft">{s.hours ?? t('Please book your visit, so we are there to welcome you.')}</p>
            <CyprusNow mode="line" city={s.city} greetings={s.greetings} />
          </div>
        </div>
        {fp?.geo ? (
          <div className="cmap cmap--island">
            <CoastMap
              home={{ label: fp.name, sub: fp.location, ...fp.geo }}
              stops={pages.limassol.distances as MapStop[]}
              title={t('By car from {name}', { name: fp.name })}
              note={pages.limassol.distancesNote}
            />
          </div>
        ) : (
          <div className="cmap" data-px-w="">
            <Ph caption={C.mapCaption} style={{ aspectRatio: '16/7', marginTop: 'clamp(32px,4vw,56px)' }} className="flat" />
            <div className="mpin" style={{ left: '52%', top: '48%' }} aria-hidden="true">
              <span className="mpin-c">
                <Mark emblem="cs" />
                <span>
                  <b>{t('Cavo Sol')}</b>
                  <span>{s.address?.split('\n')[1] ?? t('Office')}</span>
                </span>
              </span>
            </div>
          </div>
        )}
      </PageHead>
    </>
  )
}
