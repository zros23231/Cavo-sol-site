import type { CollectionConfig } from 'payload'

import { isAdmin, isAdminField, signedIn } from '../access'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Team member', plural: 'Team logins' },
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['name', 'email', 'role'],
    group: 'Settings',
    description: 'People who can sign in to this panel.',
  },
  auth: {
    tokenExpiration: 60 * 60 * 24 * 7,
    maxLoginAttempts: 8,
    lockTime: 15 * 60 * 1000,
  },
  access: {
    read: signedIn,
    create: isAdmin,
    delete: isAdmin,
    update: ({ req }) => {
      if (!req.user) return false
      if ((req.user as { role?: string }).role === 'admin') return true
      return { id: { equals: req.user.id } }
    },
  },
  fields: [
    { name: 'name', type: 'text' },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'editor',
      saveToJWT: true,
      access: { update: isAdminField, create: isAdminField },
      options: [
        { label: 'Admin: everything, including logins', value: 'admin' },
        { label: 'Editor: projects, residences, journal and pages', value: 'editor' },
        { label: 'Sales: enquiries and residence availability', value: 'sales' },
      ],
    },
  ],
  hooks: {
    beforeChange: [
      async ({ data, operation, req }) => {
        // The very first account becomes the admin.
        if (operation === 'create') {
          const existing = await req.payload.count({ collection: 'users', req })
          if (existing.totalDocs === 0) data.role = 'admin'
        }
        return data
      },
    ],
  },
}
