import { Ld, crumbLd } from '@/components/Ld'
import type { CSSProperties, ReactNode } from 'react'

import { STATUS } from '@/lib/content'

import { Cutout, type CutArt } from './Cutout'
import { Ar, Icon } from './icons'
import { srcSet } from '@/lib/img'
import { t, u } from '@/lib/i18n'

/** Photo window. Shows the picture when there is one, otherwise a soft placeholder with its caption. */
export function Ph({
  src,
  tall,
  tallAt = '(orientation:portrait)',
  alt = '',
  caption,
  className = '',
  style,
  children,
  video,
  sizes = '(max-width: 700px) 96vw, 50vw',
}: {
  src?: string | null
  /** the same view upright, for a window that is taller than it is wide */
  tall?: string | null
  /** which windows that is */
  tallAt?: string
  alt?: string
  caption?: string
  className?: string
  style?: CSSProperties
  children?: ReactNode
  video?: string | null
  /** how wide the picture shows, so the browser can pick a smaller copy */
  sizes?: string
}) {
  const set = srcSet(src)
  // eslint-disable-next-line @next/next/no-img-element
  const img = src ? <img className="img" src={src} srcSet={set} sizes={set ? sizes : undefined} alt={alt} loading="lazy" decoding="async" /> : null
  return (
    // a picture without words of its own only sets the mood: whoever hears the page does not have to stop at it
    <figure className={`ph ${className}`} style={{ margin: 0, ...style }} aria-hidden={!alt && !caption && !children ? true : undefined}>
      {video ? (
        <video className="img" src={video} autoPlay muted loop playsInline aria-hidden="true" />
      ) : img && tall ? (
        <picture>
          <source media={tallAt} srcSet={srcSet(tall) ?? tall} sizes={sizes} />
          {img}
        </picture>
      ) : (
        img
      )}
      {children}
      {caption && !src && !video ? <figcaption>{caption}</figcaption> : null}
    </figure>
  )
}

export function Arrow({ href, children, wa, className = 'lnk' }: { href: string; children: ReactNode; wa?: boolean; className?: string }) {
  return (
    <a className={className} href={u(href)} data-wa={wa ? '' : undefined}>
      <span className="lt">{children}</span> <Ar />
    </a>
  )
}

/** The way here: [what the page shows, where it leads, the name for search results where that is another]. */
export function Crumb({ items }: { items: [string, string?, string?][] }) {
  return (
    <nav className="crumb" aria-label={t('Breadcrumb')}>
      <Ld data={crumbLd(items)} />
      {items.map(([label, href], i) => (
        <span key={i} style={{ display: 'contents' }}>
          {i > 0 && <span aria-hidden="true">/</span>}
          {href ? <a href={u(href)}>{label}</a> : <span aria-current="page">{label}</span>}
        </span>
      ))}
    </nav>
  )
}

export function Note({ children }: { children?: ReactNode }) {
  if (!children) return null
  return <p className="cap note">{children}</p>
}

export function Ticks({ months = 18 }: { months?: number }) {
  return (
    <div className="ticks" aria-hidden="true" style={{ gridTemplateColumns: `repeat(${months},minmax(0,1fr))` }}>
      {Array.from({ length: months }, (_, i) => (
        <i key={i} />
      ))}
    </div>
  )
}

/** A page's opening: the way here (`under` = the pages between the start and this one), big title with *italic* words, lede, and a branch hanging in from the top right. */
export function PageHead({
  crumb,
  under = [],
  title,
  lede,
  children,
  className = '',
  art = 'judas-hang',
}: {
  crumb: string
  under?: [string, string][]
  title: ReactNode
  lede?: string
  children?: ReactNode
  className?: string
  art?: CutArt | null
}) {
  return (
    <section className={`phero g ${className}`} data-bg="light">
      {art ? <Cutout art={art} at="phead" flip={art === 'bougainvillea' ? 'xy' : art.startsWith('judas') ? 'x' : ''} tilt={art === 'almond' ? -6 : -3} sway={7.5} delay={1.5} depth={0.5} eager /> : null}
      <Crumb items={[['Cavo Sol', '/'], ...under, [crumb]]} />
      <h1 className="ptitle">{title}</h1>
      {lede ? (
        <p className="lede soft" data-r="p">
          {lede}
        </p>
      ) : null}
      {children}
    </section>
  )
}

/** Circular call to action: a hairline ring whose arc grows on hover. */
export function CircleLink({ href, children, onClickPrefill }: { href: string; children: ReactNode; onClickPrefill?: boolean }) {
  return (
    <a className="cbtn" href={u(href)} data-mag="" data-prefill={onClickPrefill ? '' : undefined}>
      <svg viewBox="0 0 210 210" aria-hidden="true">
        <circle cx="105" cy="105" r="103.5" className="ring" />
        <circle cx="105" cy="105" r="103.5" className="arc" />
      </svg>
      <span>{children}</span>
    </a>
  )
}

/** Slider of residence types: plays on its own, pauses while you read, curtains between slides. */
export function TypeSlider({
  label,
  items,
  action,
}: {
  label: string
  items: { name: string; beds: string; size: string; status: string; image?: string | null; text?: string; href?: string }[]
  action?: (name: string, href?: string) => ReactNode
}) {
  const n = items.length
  return (
    <div className="sl" data-slider="" aria-roledescription="carousel" aria-label={label}>
      <div className="sl-head">
        <p className="cap">{label}</p>
        <div className="sl-pag">
          <button type="button" data-s-prev="" aria-label={t('Previous residence type')}><Icon name="arrow" className="flip" /></button>
          <span data-s-cur="">01</span>
          <span className="sl-bar" aria-hidden="true">
            <i data-s-bar="" />
          </span>
          <span data-s-next="">{String(Math.min(2, n)).padStart(2, '0')}</span>
          <button type="button" data-s-nextb="" aria-label={t('Next residence type')}><Icon name="arrow" /></button>
        </div>
      </div>
      <div className="sl-stage">
        {items.map((x, i) => (
          <article data-slide="" key={x.name} aria-roledescription="slide" aria-label={t('{i} of {n}: {name}', { i: i + 1, n, name: x.name })}>
            <div className="sl-grid">
              <dl className="sl-l">
                <dt className="cap" data-sc="">{t('Bedrooms')}</dt>
                <dd data-sc="">{x.beds}</dd>
                <dt className="cap" data-sc="">{t('Size')}</dt>
                <dd data-sc="">{x.size}</dd>
              </dl>
              <Ph className={`sl-ph${x.image?.includes('/plans/') ? ' plan' : ''}`} src={x.image} alt={x.image?.includes('/plans/') ? t('Floor plan of {name}', { name: x.name }) : ''} caption={t('Plan coming soon')} />
              <div className="sl-r">
                <p className="cap" data-sc="">
                  {STATUS[x.status] ?? x.status}
                </p>
                <p data-sp="">{x.text ?? t('The plan and the price will be here as soon as they are confirmed.')}</p>
                <div data-sc="">{action?.(x.name, x.href)}</div>
              </div>
            </div>
            <h3 className="sl-name">{x.name}</h3>
          </article>
        ))}
      </div>
      <div className="sl-dots" aria-hidden="true">
        {items.map((x) => (
          <i data-s-dot="" key={x.name} />
        ))}
      </div>
    </div>
  )
}
