import type { Field } from 'payload'

export const EMBLEMS = [
  { label: 'Cavo Sol (arch, sun and waves)', value: 'cs' },
  { label: 'Sol Marina (sail)', value: 'sm' },
  { label: 'Concept: palms', value: 'larnaca' },
  { label: 'Concept: headland', value: 'paphos' },
  { label: 'Concept: sea arch', value: 'ayia-napa' },
  { label: 'Concept: chapel on the hill', value: 'protaras' },
] as const

export const emblemField: Field = {
  name: 'emblem',
  label: 'Project mark',
  type: 'select',
  defaultValue: 'cs',
  options: EMBLEMS.map((e) => ({ label: e.label, value: e.value })),
  admin: { description: 'The scene drawn inside the arch for this project.' },
}
