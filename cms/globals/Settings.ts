import type { GlobalConfig } from 'payload'

import { anyone, isAdmin } from '../access'

export const Settings: GlobalConfig = {
  slug: 'settings',
  label: 'Company and contact',
  admin: { group: 'Settings', description: 'Shown in the footer, on Contact and in the enquiry form.' },
  access: { read: anyone, update: isAdmin },
  fields: [
    { name: 'company', type: 'text', defaultValue: 'Cavo Sol' },
    { name: 'legalName', label: 'Registered company name', type: 'text', defaultValue: 'Cavo Sol Developments LTD' },
    {
      type: 'row',
      fields: [
        { name: 'email', type: 'email', defaultValue: 'moshokir@cavo-sol.com' },
        { name: 'phone', type: 'text' },
        { name: 'whatsapp', label: 'WhatsApp number', type: 'text', admin: { description: 'International format, for example +357 99 123456.' } },
        { name: 'telegram', label: 'Telegram username', type: 'text' },
      ],
    },
    { name: 'address', type: 'textarea', localized: true },
    { name: 'hours', label: 'Opening hours', type: 'text', localized: true },
    { name: 'mapLink', label: 'Google Maps link to the office', type: 'text' },
    {
      name: 'socials',
      type: 'array',
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'label', type: 'text', required: true },
            { name: 'url', type: 'text', required: true },
          ],
        },
      ],
    },
    {
      name: 'languages',
      label: 'Languages shown on the site',
      type: 'select',
      hasMany: true,
      defaultValue: ['en'],
      options: [
        { label: 'English', value: 'en' },
        { label: 'Ελληνικά (Greek)', value: 'el' },
        { label: 'Русский (Russian)', value: 'ru' },
      ],
      admin: { description: 'Turn a language on once its pages are translated.' },
    },
    {
      name: 'enquiryRecipients',
      label: 'Send new enquiries to',
      type: 'array',
      defaultValue: [{ email: 'moshokir@cavo-sol.com' }],
      fields: [{ name: 'email', type: 'email', required: true }],
    },
    { name: 'replyTime', label: 'Reply promise', type: 'text', localized: true, defaultValue: 'We reply within one working day.' },
  ],
}
