import type { Field } from 'payload'

export const slugify = (v: string) =>
  v
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

/** URL name, filled from another field when left empty. */
export const slugField = (from: string): Field => ({
  name: 'slug',
  label: 'Web address',
  type: 'text',
  unique: true,
  index: true,
  admin: {
    position: 'sidebar',
    description: 'Used in the page address. Filled in for you from the name.',
  },
  hooks: {
    beforeValidate: [
      ({ value, data }) => {
        if (typeof value === 'string' && value.trim()) return slugify(value)
        const src = data?.[from]
        return typeof src === 'string' ? slugify(src) : value
      },
    ],
  },
})

export const seoFields: Field = {
  name: 'seo',
  label: 'Search and sharing',
  type: 'group',
  fields: [
    { name: 'title', type: 'text', localized: true, admin: { description: 'Browser tab and Google title. Leave empty to use the page name.' } },
    { name: 'description', type: 'textarea', localized: true, maxLength: 300 },
    { name: 'image', type: 'upload', relationTo: 'media', admin: { description: 'Picture shown when the page is shared.' } },
  ],
}
