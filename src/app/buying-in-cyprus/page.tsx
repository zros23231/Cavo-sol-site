import type { Metadata } from 'next'

import { PageHead } from '@/components/bits'
import { Prefill } from '@/components/Client'
import { CostCalc } from '@/components/CostCalc'
import { LocalTime } from '@/components/LocalTime'
import { pages, settings } from '@/lib/content'
import { Italic } from '@/lib/text'
import { Ar, Icon, type IconName } from '@/components/icons'
import { StegaServices } from '@/components/StegaServices'
import { seo } from '@/lib/seo'
import { t } from '@/lib/i18n'

const B = pages.buying
export const metadata: Metadata = seo({ path: '/buying-in-cyprus/', title: t('Buying property in Cyprus: steps, costs and residency'), description: t('How to buy a home in Cyprus, step by step: the reservation, the lawyer, VAT, permits for non-EU buyers and permanent residency.'), card: 'buying' })

export default function Buying() {
  return (
    <>
      <PageHead crumb={t('Buying in Cyprus')} title={<Italic text={B.title} />} lede={B.lede} />
      <section className="g sec" style={{ paddingTop: 'clamp(32px,4vw,56px)' }} data-bg="light">
        <h2 className="sr">{t('How buying works, step by step')}</h2>
        <div className="steps" id="steps">
          <div className="track" aria-hidden="true">
            <i className="fill" />
            <span className="ssun" />
          </div>
          <ol>
            {B.steps.map((x) => (
              <li key={x.title}>
                <Icon name={x.icon as IconName} className="si" />
                <b>{x.mark}</b>
                <h3>{x.title}</h3>
                <p className="soft">{x.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section className="sec g sandb" data-bg="sand" id="costs">
        <div className="cc-head">
          <h2 className="bigt bigt-s">
            <Italic text={B.costs.title} />
          </h2>
          <p className="lede">{B.costs.lede}</p>
        </div>
        <CostCalc rules={B.costs.rules} price0={B.costs.price} m20={B.costs.area} note={B.costs.note} />
      </section>
      <section className="sec g abr" data-bg="light">
        <div className="abr-head">
          <h2 className="bigt bigt-s">
            <Italic text={B.abroad.title} />
          </h2>
          <p className="abr-clock">
            <span className="cap">{t('In Limassol now')}</span>
            <b>
              <LocalTime />
            </b>
            <span className="soft">{settings.replyTime}</span>
          </p>
        </div>
        <ol className="abr-list">
          {B.abroad.points.map((x, i) => (
            <li key={x.title}>
              <span className="abr-n">
                <Icon name={x.icon as IconName} />
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3>{x.title}</h3>
              <p className="soft">{x.text}</p>
            </li>
          ))}
        </ol>
        <p className="abr-cta">
          <Prefill msg={t("I'd like a video viewing.")}>{t('Book a video viewing')}{' '}<Ar />
          </Prefill>
        </p>
        <StegaServices />
      </section>
      {B.residency.show && (
        <section className="sec g sunb" data-bg="sun">
          <div className="statement-wrap">
            <p className="cap">{t('Residency through property')}</p>
            <div>
              <p className="statement">{B.residency.statement}</p>
              <ul className="res-pts">
                {B.residency.points.map((x) => (
                  <li key={x}>
                    <Icon name="check" />
                    {x}
                  </li>
                ))}
              </ul>
              <p className="res-src" data-r="p">
                {B.residency.text}
              </p>
              <Prefill project="Residency through property" msg={t("I'd like a residency consultation.")}>{t('Book a residency consultation')}{' '}<Ar />
              </Prefill>
            </div>
          </div>
        </section>
      )}
      <section className="sec g" data-bg="light">
        <h2 className="bigt bigt-s sech"><Italic text={t('Your *questions*')} /></h2>
        <div className="faq">
          {B.faq.map((q) => (
            <details key={q.q}>
              <summary>{q.q}</summary>
              <div className="a">
                <p>{q.a}</p>
              </div>
            </details>
          ))}
        </div>
      </section>
    </>
  )
}
