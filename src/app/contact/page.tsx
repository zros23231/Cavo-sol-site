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

const C = pages.contact
export const metadata: Metadata = seo({ path: '/contact/', title: 'Contact', description: `Talk to Cavo Sol in ${settings.city}. Book a viewing or ask us anything.`, card: 'contact' })

export default function Contact() {
  const s = settings
  return (
    <>
      <PageHead crumb="Contact" title={<Italic text={C.title} />}>
        <div className="cgrid" data-dim="">
          <div data-dim-item="">
            <p className="cap">Sales</p>
            <p className="cbig">{s.phone ? <a href={`tel:${s.phone}`}>{s.phone}</a> : 'Phone to come'}</p>
            {s.whatsapp ? (
              <a className="lnk" href={`https://wa.me/${s.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noopener">
                WhatsApp us <Ar />
              </a>
            ) : (
              <Prefill msg="" className="lnk">
                Ask for a call back <Ar />
              </Prefill>
            )}
          </div>
          <div data-dim-item="">
            <p className="cap">Email</p>
            <p className="cbig cmail">
              <a href={`mailto:${s.email}`} style={{ overflowWrap: 'anywhere' }}>
                {s.email}
              </a>
            </p>
            <p className="cmail-row">
              <button type="button" className="copybtn" data-copy={s.email} data-copied="Email address copied">
                <Icon name="copy" />
                Copy address
              </button>
              <Prefill className="lnk">
                Or use the form <Ar />
              </Prefill>
            </p>
            {(s.socials ?? []).map((x) => (
              <p key={x.url} className="csoc">
                <a className="lnk" href={x.url} target="_blank" rel="noopener me">
                  {x.label} {handle(x.url, x.label)} <Ar />
                </a>
              </p>
            ))}
          </div>
          <div data-dim-item="">
            <p className="cap">Office</p>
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
              <a className="lnk" href={s.mapLink} target="_blank" rel="noopener">
                Open in Google Maps <Ar />
              </a>
            ) : null}
            <p className="soft">{s.hours ?? 'Please book your visit, so we are there to welcome you.'}</p>
            <CyprusNow mode="line" city={s.city} greetings={s.greetings} />
          </div>
        </div>
        {fp?.geo ? (
          <div className="cmap cmap--island">
            <CoastMap
              home={{ label: fp.name, sub: fp.location, ...fp.geo }}
              stops={pages.limassol.distances as MapStop[]}
              title={`By car from ${fp.name}`}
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
                  <b>Cavo Sol</b>
                  <span>{s.address?.split('\n')[1] ?? 'Office'}</span>
                </span>
              </span>
            </div>
          </div>
        )}
      </PageHead>
    </>
  )
}
