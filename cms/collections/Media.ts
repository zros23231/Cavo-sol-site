import type { CollectionConfig } from 'payload'

import { signedIn } from '../access'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'File', plural: 'Photos and files' },
  admin: {
    group: 'Library',
    description:
      'Photos, films, brochures, floor plans and 3D models (.glb). Large 3D models: export as GLB, ideally under 50 MB.',
    defaultColumns: ['filename', 'alt', 'mimeType', 'filesize'],
  },
  access: {
    // Visitors only ever get files marked as cleared, including the file URLs themselves.
    read: ({ req }) => (req.user ? true : { cleared: { not_equals: false } }),
    create: signedIn,
    update: signedIn,
    delete: signedIn,
  },
  fields: [
    {
      name: 'alt',
      label: 'Description',
      type: 'text',
      localized: true,
      admin: { description: 'What the file shows, for screen readers and search engines.' },
    },
    { name: 'caption', type: 'text', localized: true },
    {
      name: 'cleared',
      label: 'Cleared for the public site',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        position: 'sidebar',
        description:
          'Untick for architect drawings or renders that are not cleared yet. Uncleared files never appear on the site.',
      },
    },
  ],
  upload: {
    // Workers have no sharp, so no resizing or cropping on upload.
    crop: false,
    focalPoint: false,
    mimeTypes: [
      'image/*',
      'video/mp4',
      'video/webm',
      'application/pdf',
      'model/gltf-binary',
      'application/octet-stream',
    ],
  },
}
