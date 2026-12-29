// "Powered by" credit with the Stega logo (owner, 2026-12-16: the logo, not text).
// Stega is presented as Cavo Sol's technology partner. Usage:
//   <StegaMark />                         logo only, links to Stega
//   <StegaMark label="3D digital twin by" />  small label before the logo
// The logo draws in currentColor, so it follows the text colour of where it sits.

import { STEGA_SVG_INNER, STEGA_VIEWBOX } from './stegaLockup'
import { stegaOrigin } from '@/lib/stega'
import { t } from '@/lib/i18n'

type Props = { label?: string; height?: number; href?: string | null; className?: string }

export function StegaLogo({ height = 18, className }: { height?: number; className?: string }) {
  const [, , w, h] = STEGA_VIEWBOX.split(' ').map(Number)
  return (
    <svg
      className={className}
      viewBox={STEGA_VIEWBOX}
      width={Math.round((height * w!) / h!)}
      height={height}
      fill="currentColor"
      role="img"
      aria-label={t('Stega')}
      dangerouslySetInnerHTML={{ __html: STEGA_SVG_INNER }}
    />
  )
}

export function StegaMark({ label = t('Powered by'), height = 18, href, className }: Props) {
  const link = href === undefined ? stegaOrigin() : href
  const body = (
    <>
      {label ? <span className="stega-mark__label">{label}</span> : null}
      <StegaLogo height={height} />
    </>
  )
  const cls = ['stega-mark', className].filter(Boolean).join(' ')
  return link ? (
    <a className={cls} href={link} target="_blank" rel="noopener" title={t("Stega, Cavo Sol's technology partner")}>
      {body}
    </a>
  ) : (
    <span className={cls}>{body}</span>
  )
}
