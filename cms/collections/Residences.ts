import type { CollectionConfig } from 'payload'

import { anyone, canEdit } from '../access'

const roleOf = (u: unknown) => (u && typeof u === 'object' ? (u as { role?: string }).role : undefined)

export const Residences: CollectionConfig = {
  slug: 'residences',
  labels: { singular: 'Residence', plural: 'Residences' },
  admin: {
    useAsTitle: 'code',
    defaultColumns: ['code', 'project', 'floor', 'beds', 'area', 'price', 'status'],
    group: 'Projects',
    description:
      'Every home in every project. The code links the residence to the matching part of the 3D model.',
    listSearchableFields: ['code'],
    pagination: { defaultLimit: 50 },
  },
  defaultSort: 'code',
  access: {
    read: anyone,
    create: canEdit,
    delete: canEdit,
    // Sales staff may change availability and price.
    update: ({ req }) => ['admin', 'editor', 'sales'].includes(roleOf(req.user) ?? ''),
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'code',
          type: 'text',
          required: true,
          unique: true,
          index: true,
          admin: { width: '30%', description: 'For example B-302. Must match the part name in the 3D model.' },
        },
        {
          name: 'project',
          type: 'relationship',
          relationTo: 'projects',
          required: true,
          index: true,
          admin: { width: '40%' },
        },
        {
          name: 'status',
          type: 'select',
          required: true,
          defaultValue: 'available',
          index: true,
          admin: { width: '30%' },
          options: [
            { label: 'Available', value: 'available' },
            { label: 'Reserved', value: 'reserved' },
            { label: 'Sold', value: 'sold' },
          ],
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'price', label: 'Price (€)', type: 'number', min: 0 },
        {
          name: 'showPrice',
          label: 'Show price on the site',
          type: 'checkbox',
          defaultValue: true,
          admin: { style: { alignSelf: 'center' } },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'floor', type: 'number', required: true, admin: { description: 'Ground floor is 0.' } },
        {
          name: 'type',
          type: 'text',
          admin: { description: 'A, B, C, P (penthouse)…' },
        },
        { name: 'beds', label: 'Bedrooms', type: 'number', required: true },
        { name: 'baths', label: 'Bathrooms', type: 'number' },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'area', label: 'Inside (m²)', type: 'number' },
        { name: 'terrace', label: 'Terrace (m²)', type: 'number' },
        {
          name: 'facing',
          type: 'select',
          options: ['North', 'North-east', 'East', 'South-east', 'South', 'South-west', 'West', 'North-west'].map(
            (v) => ({ label: v, value: v }),
          ),
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Pictures, plan and tour',
      admin: { initCollapsed: false },
      fields: [
        { name: 'floorPlan', label: 'Floor plan', type: 'upload', relationTo: 'media' },
        {
          name: 'interior',
          label: 'Interior pictures',
          type: 'upload',
          relationTo: 'media',
          hasMany: true,
        },
        {
          name: 'views',
          label: 'Photos of the view from this home',
          type: 'upload',
          relationTo: 'media',
          hasMany: true,
          admin: { description: 'Drone photos at this height work best. Without them, the site shows the 3D view.' },
        },
        {
          name: 'tourUrl',
          label: '360° tour link',
          type: 'text',
          admin: { description: 'Embeddable link from Matterport, Kuula or similar.' },
        },
      ],
    },
    {
      type: 'collapsible',
      label: '3D model link (advanced)',
      admin: { initCollapsed: true },
      fields: [
        {
          name: 'mesh',
          label: 'Part name in the 3D model',
          type: 'text',
          admin: { description: 'Leave empty when it is the same as the code.' },
        },
        {
          name: 'slot',
          label: 'Position on the stand-in building',
          type: 'number',
          admin: { description: 'Only for the simple stand-in model: 1 is the far left.' },
        },
      ],
    },
    {
      name: 'notes',
      label: 'Internal notes',
      type: 'textarea',
      access: { read: ({ req }) => Boolean(req.user) },
      admin: { description: 'Never shown on the site.' },
    },
  ],
  hooks: {
    beforeValidate: [
      ({ data }) => {
        if (data?.code) data.code = String(data.code).trim().toUpperCase()
        return data
      },
    ],
  },
}
