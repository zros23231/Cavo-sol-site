import type { CollectionConfig } from 'payload'

import { canEdit, publishedOrStaff } from '../access'
import { emblemField } from '../fields/emblem'
import { seoFields, slugField } from '../fields/slug'

export const Projects: CollectionConfig = {
  slug: 'projects',
  labels: { singular: 'Project', plural: 'Projects' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['number', 'name', 'stage', 'location', '_status'],
    group: 'Projects',
    description: 'Each development. Add a new one here and it appears on the site once published.',
    listSearchableFields: ['name', 'location'],
  },
  defaultSort: 'number',
  versions: { drafts: true, maxPerDoc: 25 },
  access: {
    read: publishedOrStaff,
    create: canEdit,
    update: canEdit,
    delete: canEdit,
  },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', required: true, localized: true, admin: { width: '60%' } },
        {
          name: 'number',
          label: 'N°',
          type: 'number',
          required: true,
          min: 1,
          admin: { width: '20%', description: 'Order on the site: 1, 2, 3…' },
        },
      ],
    },
    slugField('name'),
    {
      name: 'stage',
      type: 'select',
      required: true,
      defaultValue: 'planning',
      admin: { position: 'sidebar' },
      options: [
        { label: 'In planning', value: 'planning' },
        { label: 'Now reserving', value: 'reserving' },
        { label: 'Under construction', value: 'construction' },
        { label: 'Completed', value: 'completed' },
        { label: 'Sold out', value: 'soldout' },
      ],
    },
    {
      name: 'featured',
      label: 'Feature on the home page',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar' },
    },
    {
      name: 'announced',
      label: 'Announced',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        position: 'sidebar',
        description: 'Untick to list it as "To be announced" with no page of its own.',
      },
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Overview',
          fields: [
            { name: 'byline', type: 'text', localized: true, defaultValue: 'By Cavo Sol' },
            { name: 'location', type: 'text', localized: true, defaultValue: 'Limassol' },
            emblemField,
            {
              name: 'summary',
              type: 'textarea',
              localized: true,
              admin: { description: 'One sentence, shown on the home page and in the projects list.' },
            },
            {
              name: 'statement',
              label: 'Big statement',
              type: 'textarea',
              localized: true,
              admin: { description: 'The large line on the project page.' },
            },
            { name: 'description', type: 'richText', localized: true },
            {
              name: 'heroImage',
              label: 'Main picture',
              type: 'upload',
              relationTo: 'media',
              admin: { description: 'Shown in the arch at the top of the project page.' },
            },
            {
              name: 'heroVideo',
              label: 'Main film (optional)',
              type: 'upload',
              relationTo: 'media',
              admin: { description: 'Short muted loop, MP4. Plays instead of the picture.' },
            },
          ],
        },
        {
          label: 'Key facts',
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'residencesCount', label: 'Number of residences', type: 'number' },
                { name: 'fromPrice', label: 'Prices from (€)', type: 'number' },
                { name: 'delivery', type: 'text', localized: true, admin: { description: 'For example "Summer 2028".' } },
              ],
            },
            {
              name: 'types',
              label: 'Residence types',
              type: 'array',
              labels: { singular: 'Type', plural: 'Types' },
              admin: { description: 'The summary table on the project page.' },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'name', type: 'text', required: true, localized: true },
                    { name: 'beds', label: 'Bedrooms', type: 'text', localized: true },
                    { name: 'size', type: 'text', localized: true },
                    {
                      name: 'status',
                      type: 'select',
                      defaultValue: 'available',
                      options: [
                        { label: 'Available', value: 'available' },
                        { label: 'Few left', value: 'few' },
                        { label: 'Reserved', value: 'reserved' },
                        { label: 'Sold', value: 'sold' },
                      ],
                    },
                  ],
                },
                { name: 'plan', label: 'Typical plan', type: 'upload', relationTo: 'media' },
                { name: 'note', type: 'textarea', localized: true },
              ],
            },
            {
              name: 'amenities',
              type: 'array',
              fields: [{ name: 'label', type: 'text', required: true, localized: true }],
            },
            { name: 'mapImage', label: 'Location map', type: 'upload', relationTo: 'media' },
          ],
        },
        {
          label: 'Payment plan',
          fields: [
            {
              name: 'payment',
              type: 'group',
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'deposit', label: 'Reservation (%)', type: 'number', defaultValue: 10 },
                    { name: 'months', label: 'Balance over (months)', type: 'number', defaultValue: 18 },
                  ],
                },
                {
                  name: 'note',
                  type: 'textarea',
                  localized: true,
                  admin: { description: 'For example how the instalments are spread.' },
                },
              ],
            },
          ],
        },
        {
          label: 'Gallery and brochure',
          fields: [
            {
              name: 'gallery',
              type: 'array',
              fields: [
                { name: 'image', type: 'upload', relationTo: 'media' },
                { name: 'caption', type: 'text', localized: true },
              ],
            },
            { name: 'brochure', type: 'upload', relationTo: 'media', admin: { description: 'PDF.' } },
          ],
        },
        {
          label: '3D model',
          description:
            'The interactive building on the site. Upload a GLB model whose parts are named with the residence codes (for example B-302). Until a model is uploaded, a simple stand-in building is shown.',
          fields: [
            {
              name: 'twin',
              type: 'group',
              label: false,
              fields: [
                {
                  name: 'enabled',
                  label: 'Show the 3D explorer for this project',
                  type: 'checkbox',
                  defaultValue: true,
                },
                {
                  name: 'model',
                  label: 'Building model (.glb)',
                  type: 'upload',
                  relationTo: 'media',
                  filterOptions: { mimeType: { in: ['model/gltf-binary', 'application/octet-stream'] } },
                },
                {
                  name: 'siteModel',
                  label: 'Surroundings model (.glb, optional)',
                  type: 'upload',
                  relationTo: 'media',
                  filterOptions: { mimeType: { in: ['model/gltf-binary', 'application/octet-stream'] } },
                  admin: { description: 'Landscape, neighbours and coast. Not clickable.' },
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'scale',
                      label: 'Model scale',
                      type: 'number',
                      defaultValue: 1,
                      admin: { description: '1 when the model is in metres.' },
                    },
                    {
                      name: 'latitude',
                      type: 'number',
                      defaultValue: 34.7,
                      admin: { description: 'For the sun position. Limassol is about 34.7.' },
                    },
                    {
                      name: 'northAngle',
                      label: 'North angle (°)',
                      type: 'number',
                      defaultValue: 0,
                      admin: { description: 'How far the model is turned from true north.' },
                    },
                  ],
                },
                {
                  name: 'start',
                  label: 'Opening camera',
                  type: 'group',
                  fields: [
                    {
                      type: 'row',
                      fields: [
                        { name: 'angle', type: 'number', defaultValue: -0.55, admin: { step: 0.05 } },
                        { name: 'distance', type: 'number', defaultValue: 82 },
                        { name: 'tilt', type: 'number', defaultValue: 0.2, admin: { step: 0.05 } },
                      ],
                    },
                  ],
                },
                {
                  name: 'pois',
                  label: 'Points of interest',
                  type: 'array',
                  labels: { singular: 'Point', plural: 'Points' },
                  admin: { description: 'Numbered pins in the Site view.' },
                  fields: [
                    {
                      type: 'row',
                      fields: [
                        { name: 'title', type: 'text', required: true, localized: true },
                        {
                          name: 'opens',
                          label: 'Click opens',
                          type: 'select',
                          defaultValue: 'card',
                          options: [
                            { label: 'An info card', value: 'card' },
                            { label: 'The building and residences', value: 'building' },
                          ],
                        },
                      ],
                    },
                    { name: 'text', type: 'textarea', localized: true },
                    { name: 'image', type: 'upload', relationTo: 'media' },
                    {
                      type: 'row',
                      fields: [
                        { name: 'x', type: 'number', defaultValue: 0 },
                        { name: 'y', type: 'number', defaultValue: 1.5 },
                        { name: 'z', type: 'number', defaultValue: 0 },
                      ],
                    },
                  ],
                },
                {
                  name: 'sampleNote',
                  label: 'Note under the model',
                  type: 'text',
                  localized: true,
                  admin: { description: 'For example "Sample data" while figures are not final. Leave empty to hide.' },
                },
              ],
            },
          ],
        },
        { label: 'Search and sharing', fields: [seoFields] },
      ],
    },
  ],
}
