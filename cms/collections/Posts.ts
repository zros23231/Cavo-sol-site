import type { CollectionConfig } from 'payload'

import { canEdit, publishedOrStaff } from '../access'
import { seoFields, slugField } from '../fields/slug'

export const Posts: CollectionConfig = {
  slug: 'posts',
  labels: { singular: 'Journal entry', plural: 'Journal' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'date', '_status'],
    group: 'Content',
    description: 'News, guides and construction updates.',
  },
  defaultSort: '-date',
  versions: { drafts: { schedulePublish: false }, maxPerDoc: 25 },
  access: {
    read: publishedOrStaff,
    create: canEdit,
    update: canEdit,
    delete: canEdit,
  },
  fields: [
    { name: 'title', type: 'text', required: true, localized: true },
    slugField('title'),
    {
      name: 'date',
      type: 'date',
      required: true,
      defaultValue: () => new Date().toISOString(),
      admin: { position: 'sidebar', date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMM yyyy' } },
    },
    {
      name: 'category',
      type: 'select',
      required: true,
      defaultValue: 'news',
      admin: { position: 'sidebar' },
      options: [
        { label: 'Construction', value: 'construction' },
        { label: 'Guide', value: 'guide' },
        { label: 'Buying', value: 'buying' },
        { label: 'News', value: 'news' },
      ],
    },
    {
      name: 'project',
      type: 'relationship',
      relationTo: 'projects',
      admin: { position: 'sidebar', description: 'Optional: the project this entry is about.' },
    },
    { name: 'excerpt', type: 'textarea', localized: true, admin: { description: 'One or two sentences for lists.' } },
    { name: 'cover', type: 'upload', relationTo: 'media' },
    { name: 'body', type: 'richText', localized: true },
    seoFields,
  ],
}
