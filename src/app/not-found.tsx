import { Mark } from '@/components/marks'
import { Ar } from '@/components/icons'

export default function NotFound() {
  return (
    <section className="phero g lost" data-bg="light">
      <Mark emblem="cs" className="lostm" />
      <h1 className="ptitle">
        This page has drifted <em>out to sea.</em>
      </h1>
      <p className="soft">The link may be old, or the page may have moved.</p>
      <a className="lnk" href="/">
        Back to the shore <Ar />
      </a>
    </section>
  )
}
