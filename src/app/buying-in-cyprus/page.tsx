import type { Metadata } from 'next'

import { PageHead } from '@/components/bits'
import { Prefill } from '@/components/Client'
import { pages } from '@/lib/content'
import { Italic } from '@/lib/text'

const B = pages.buying
export const metadata: Metadata = { title: 'Buying in Cyprus', description: B.lede }

export default function Buying() {
  return (
    <>
      <PageHead crumb="Buying in Cyprus" title={<Italic text={B.title} />} lede={B.lede} />
      <section className="g sec" style={{ paddingTop: 'clamp(32px,4vw,56px)' }} data-bg="light">
        <div className="steps" id="steps">
          <div className="track" aria-hidden="true">
            <i className="fill" />
            <span className="ssun" />
          </div>
          <ol>
            {B.steps.map((x) => (
              <li key={x.title}>
                <b>{x.mark}</b>
                <h3>{x.title}</h3>
                <p className="soft">{x.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      {B.residency.show && (
        <section className="sec g sunb" data-bg="sun">
          <div className="statement-wrap">
            <p className="cap">Residency through property</p>
            <div>
              <p className="statement">{B.residency.statement}</p>
              <p style={{ marginTop: 28 }} data-r="p">
                {B.residency.text}
              </p>
              <Prefill project="Residency through property" msg="I'd like a residency consultation.">
                Book a residency consultation <i>→</i>
              </Prefill>
            </div>
          </div>
        </section>
      )}
      <section className="sec g" data-bg="light">
        <p className="cap" style={{ marginBottom: 20 }}>
          Questions
        </p>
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
