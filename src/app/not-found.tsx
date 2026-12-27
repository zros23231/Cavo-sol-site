import { Mark } from '@/components/marks'
import { Ar } from '@/components/icons'

export default function NotFound() {
  return (
    <section className="phero g lost" data-bg="light">
      <Mark emblem="cs" className="lostm" />
      <h1 className="ptitle">
        This page has <em>moved out.</em>
      </h1>
      <p className="soft">The link may be old, or the address may have a typo in it.</p>
      <a className="lnk" href="/">
        Back to the home page <Ar />
      </a>
    </section>
  )
}
