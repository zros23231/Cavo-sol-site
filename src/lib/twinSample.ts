// The stand-in homes of the old 3D selector. They live apart from content.ts on purpose: browser scripts import that
// file, and made-up homes must not travel to every visitor.
import twinSampleJson from '@content/twin-sample.json'
import type { SampleUnit } from './content'

const twinSample = twinSampleJson as unknown as SampleUnit[]

export const twinSampleOf = (slug: string) => twinSample.filter((r) => r.project === slug)
