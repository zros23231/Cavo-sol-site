import type { Metadata } from 'next'

import { Note, PageHead, Ph } from '@/components/bits'
import { Icon, type IconName } from '@/components/icons'
import { ArchOpen, Arches, Dapple } from '@/components/Layers'
import { Turns } from '@/components/Turns'
import { pages } from '@/lib/content'
import { FULL } from '@/lib/img'
import { Italic } from '@/lib/text'
import { seo } from '@/lib/seo'
import { t } from '@/lib/i18n'

const a = pages.about
export const metadata: Metadata = seo({ path: '/about/', title: t('About us: a property developer in Cyprus'), description: t('Cavo Sol is a property developer in Cyprus, with an office in Nicosia. Who we are, how we work and what you can expect from us.'), card: 'about' })

export default function About() {
  return (
    <>
      <PageHead crumb={t('About')} title={<Italic text={a.title} />} art="almond">
        <div data-px-w="" className="about-hero">
          <Ph className="arch" sizes={FULL} src={a.heroImage} caption={a.heroCaption} style={{ height: 'clamp(300px,64vh,760px)', marginTop: 'clamp(24px,3vw,40px)' }} />
        </div>
      </PageHead>
      <section className="sec g" data-bg="light">
        <Dapple at="astory" />
        <div className="statement-wrap">
          <p className="cap">{t('Our story')}</p>
          <div>
            <p className="statement">{a.statement}</p>
            {a.story.map((s, i) => (
              <p className="soft" style={{ marginTop: 28 }} key={i} data-r="p">
                {s}
              </p>
            ))}
          </div>
        </div>
      </section>
      <Arches label={a.arches.label} title={<Italic text={a.arches.title} />} text={a.arches.text} left={a.arches.left} right={a.arches.right} />
      <Turns words={a.turns} end={<Italic text={a.turns.end} />} />
      {a.archOpen ? <ArchOpen words={a.archOpen.words} image={a.archOpen.image} place={a.archOpen.place} line={a.archOpen.line} /> : null}
      <section className="sec g dark" style={{ paddingTop: 'clamp(56px,8vw,120px)' }} data-bg="dark">
        <h2 className="cap" style={{ margin: '0 0 20px' }}>{t('What you can expect')}</h2>
        <div className="princ" data-dim="">
          {a.principles.map((p, i) => (
            <div key={p.title} data-dim-item="">
              <span className="pn">
                {p.icon ? <Icon name={p.icon as IconName} /> : null}
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3>{p.title}</h3>
              <p className="soft">{p.text}</p>
            </div>
          ))}
        </div>
      </section>
      {a.teamPublic !== false ? (
      <section className="sec g sandb" data-bg="sand">
        <h2 className="bigt bigt-s sech"><Italic text={t('The *people*')} /></h2>
        <div className="team">
          {a.team.map((r, i) => (
            <figure key={i} data-px={i % 2 ? 'up' : 'down'}>
              {r.photo ? (
                <Ph src={r.photo} />
              ) : (
                <Ph className="archs tport">
                  <span className="tport-ic" aria-hidden="true">
                    <Icon name={(r.icon ?? 'arch') as IconName} />
                  </span>
                  <span className="tport-n">{t('Portrait coming soon')}</span>
                </Ph>
              )}
              <figcaption>
                {r.name || t('Name to come')}
                <span>{r.role}</span>
              </figcaption>
            </figure>
          ))}
        </div>
        <Note>{a.teamNote}</Note>
      </section>
      ) : null}
      {a.partners ? (
      <section className="sec g" style={{ paddingTop: 0 }} data-bg="light">
        <div className="statement-wrap">
          <p className="cap">{t('Partners')}</p>
          <p className="soft" style={{ fontSize: 20 }} data-r="p">
            {a.partners}
          </p>
        </div>
      </section>
      ) : null}
    </>
  )
}
