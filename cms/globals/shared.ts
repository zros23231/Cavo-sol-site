import type { Field, GlobalConfig } from 'payload'

import { anyone, canEdit, isAdmin } from '../access'

export const ITALIC_HINT = 'Put *stars* around words to set them in italics.'

export const title = (defaultValue: string, name = 'title'): Field => ({
  name,
  type: 'text',
  required: true,
  localized: true,
  defaultValue,
  admin: { description: ITALIC_HINT },
})

export const pageGlobal = (
  slug: string,
  label: string,
  fields: Field[],
  opts: { adminOnly?: boolean; description?: string } = {},
): GlobalConfig => ({
  slug,
  label,
  admin: { group: 'Pages', description: opts.description },
  access: { read: anyone, update: opts.adminOnly ? isAdmin : canEdit },
  versions: { max: 20 },
  fields,
})
