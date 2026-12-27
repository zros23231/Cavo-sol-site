// Links to Stega for a home or a project, with the Stega logo. Server-rendered; the list is
// empty (and nothing shows) until the project's stegaShow switches are on. The reserve link
// carries the home's live status and hides itself unless the home is available.

import { Icon } from './icons'
import { StegaLogo } from './StegaMark'
import type { StegaLink } from '@/lib/stegaPaths'
import { t } from '@/lib/i18n'

export function StegaLinks({ links, title, home, status, compact = false }: { links: StegaLink[]; title: string; home?: string; status?: string; compact?: boolean }) {
  if (!links.length) return null
  return (
    <aside className={`ssv${compact ? ' ssv--c' : ''} ssl`} aria-label={t('{title} with Stega', { title })}>
      <p className="cap ssv-h">
        <span>{title}</span>
        <StegaLogo height={13} />
      </p>
      <ul>
        {links.map((l) => (
          <li key={l.key} className={l.key === 'reserve' ? 'ssl-res' : undefined} data-home={l.key === 'reserve' ? home : undefined} data-st={l.key === 'reserve' ? status : undefined}>
            <a href={l.url} target="_blank" rel="noopener">
              <Icon name={l.icon} />
              <span>{l.label}</span>
              <Icon name="arrow-up-right" className="ext" />
              <span className="sr">{t('(opens Stega in a new tab)')}</span>
            </a>
          </li>
        ))}
      </ul>
    </aside>
  )
}
