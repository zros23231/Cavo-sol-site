import type { CollectionConfig } from 'payload'

import { canHandleEnquiries, isAdmin } from '../access'

export const Enquiries: CollectionConfig = {
  slug: 'enquiries',
  labels: { singular: 'Enquiry', plural: 'Enquiries' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['createdAt', 'name', 'interest', 'via', 'status'],
    group: 'Enquiries',
    description: 'Everything sent through the website form. A copy is emailed as it arrives.',
    listSearchableFields: ['name', 'email', 'phone', 'message'],
  },
  defaultSort: '-createdAt',
  access: {
    // Created only by the website form (server side), never directly.
    create: isAdmin,
    read: canHandleEnquiries,
    update: canHandleEnquiries,
    delete: isAdmin,
  },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'email', type: 'email', required: true },
        { name: 'phone', type: 'text' },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'interest', label: 'Interested in', type: 'text' },
        { name: 'residence', type: 'text' },
        {
          name: 'via',
          label: 'Reply by',
          type: 'select',
          options: ['WhatsApp', 'Phone', 'Telegram', 'Email'].map((v) => ({ label: v, value: v })),
        },
      ],
    },
    { name: 'message', type: 'textarea' },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'new',
      index: true,
      admin: { position: 'sidebar' },
      options: [
        { label: 'New', value: 'new' },
        { label: 'Replied', value: 'replied' },
        { label: 'Viewing booked', value: 'viewing' },
        { label: 'Reserved', value: 'reserved' },
        { label: 'Closed', value: 'closed' },
      ],
    },
    { name: 'assignedTo', type: 'relationship', relationTo: 'users', admin: { position: 'sidebar' } },
    { name: 'notes', label: 'Internal notes', type: 'textarea', admin: { position: 'sidebar' } },
    {
      type: 'collapsible',
      label: 'Where it came from',
      admin: { initCollapsed: true },
      fields: [
        { name: 'page', type: 'text', admin: { readOnly: true } },
        { name: 'language', type: 'text', admin: { readOnly: true } },
        { name: 'consent', type: 'checkbox', admin: { readOnly: true } },
        { name: 'emailed', label: 'Notification email sent', type: 'checkbox', admin: { readOnly: true } },
      ],
    },
  ],
}
