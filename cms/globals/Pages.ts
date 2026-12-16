import { pageGlobal, title } from './shared'

export const HomePage = pageGlobal('home', 'Home', [
  {
    type: 'tabs',
    tabs: [
      {
        label: 'Top',
        fields: [
          { name: 'kicker', type: 'text', localized: true, defaultValue: 'Residences on the Limassol coast' },
          title('Homes that face *the sun.*', 'heading'),
          {
            name: 'intro',
            type: 'textarea',
            localized: true,
            defaultValue:
              'Cavo Sol designs and builds a small number of residences on the Limassol coast, each planned around where the light falls.',
          },
          { name: 'heroImage', label: 'Picture in the arch', type: 'upload', relationTo: 'media' },
          { name: 'heroVideoDay', label: 'Film, day (optional)', type: 'upload', relationTo: 'media' },
          { name: 'heroVideoDusk', label: 'Film, dusk (optional)', type: 'upload', relationTo: 'media' },
        ],
      },
      {
        label: 'Approach',
        fields: [
          {
            name: 'statement',
            type: 'textarea',
            localized: true,
            defaultValue:
              'We start every plan with the path of the {sun} sun, then shape rooms, terraces and shade around it.',
            admin: { description: 'Write {sun} where the small orange sun should sit.' },
          },
        ],
      },
      {
        label: 'Pictures',
        fields: [
          { name: 'galleryLabel', type: 'text', localized: true, defaultValue: 'Limassol, in pictures' },
          {
            name: 'gallery',
            type: 'array',
            fields: [
              { name: 'image', type: 'upload', relationTo: 'media' },
              { name: 'caption', type: 'text', localized: true },
            ],
          },
        ],
      },
      {
        label: 'Numbers',
        fields: [
          { name: 'numbersLabel', type: 'text', localized: true, defaultValue: 'Why Limassol' },
          {
            name: 'numbers',
            type: 'array',
            maxRows: 3,
            fields: [
              {
                type: 'row',
                fields: [
                  { name: 'value', type: 'number', required: true },
                  { name: 'suffix', type: 'text' },
                ],
              },
              { name: 'text', type: 'text', localized: true },
            ],
          },
          { name: 'numbersNote', type: 'text', localized: true },
        ],
      },
    ],
  },
])

export const ProjectsPage = pageGlobal('projects-page', 'Projects page', [
  title('Projects'),
  {
    name: 'lede',
    type: 'textarea',
    localized: true,
    defaultValue: 'A small number of residences, each named for its place and drawn inside the same arch.',
  },
  {
    name: 'familyStatement',
    type: 'textarea',
    localized: true,
    defaultValue: 'Every project gets its own scene inside the same arch, so each one is distinct and clearly ours.',
  },
  {
    name: 'family',
    label: 'Future project marks',
    type: 'array',
    fields: [
      {
        type: 'row',
        fields: [
          {
            name: 'emblem',
            type: 'select',
            options: [
              { label: 'Palms', value: 'larnaca' },
              { label: 'Headland', value: 'paphos' },
              { label: 'Sea arch', value: 'ayia-napa' },
              { label: 'Chapel on the hill', value: 'protaras' },
            ],
          },
          { name: 'name', type: 'text', localized: true },
        ],
      },
    ],
  },
  { name: 'familyNote', type: 'text', localized: true },
])

export const AboutPage = pageGlobal('about', 'About', [
  title('Built around *the light.*'),
  { name: 'heroImage', type: 'upload', relationTo: 'media' },
  {
    name: 'statement',
    type: 'textarea',
    localized: true,
    defaultValue:
      'Cavo Sol is a Limassol developer making a few homes at a time, each designed around sun, sea and shade.',
  },
  { name: 'story', type: 'richText', localized: true },
  {
    name: 'principles',
    type: 'array',
    fields: [
      { name: 'title', type: 'text', required: true, localized: true },
      { name: 'text', type: 'textarea', localized: true },
    ],
  },
  {
    name: 'team',
    type: 'array',
    fields: [
      {
        type: 'row',
        fields: [
          { name: 'name', type: 'text' },
          { name: 'role', type: 'text', localized: true },
        ],
      },
      { name: 'photo', type: 'upload', relationTo: 'media' },
    ],
  },
  { name: 'partners', type: 'textarea', localized: true },
])

export const LimassolPage = pageGlobal('limassol', 'Living in Limassol', [
  title('Living in *Limassol*'),
  {
    name: 'lede',
    type: 'textarea',
    localized: true,
    defaultValue:
      'A working port, a marina, a long seafront and an old town, with the Troodos mountains an hour inland.',
  },
  {
    name: 'chapters',
    type: 'array',
    fields: [
      title('The *sea*'),
      { name: 'text', type: 'textarea', localized: true },
      { name: 'image', type: 'upload', relationTo: 'media' },
      { name: 'caption', type: 'text', localized: true },
    ],
  },
  {
    name: 'distances',
    label: 'Drive times',
    type: 'array',
    fields: [
      {
        type: 'row',
        fields: [
          { name: 'place', type: 'text', required: true, localized: true },
          { name: 'time', type: 'text', required: true, localized: true },
        ],
      },
    ],
  },
  { name: 'distancesNote', type: 'text', localized: true },
])

export const BuyingPage = pageGlobal('buying', 'Buying in Cyprus', [
  title('From reservation *to keys.*'),
  {
    name: 'lede',
    type: 'textarea',
    localized: true,
    defaultValue: 'What happens, in order, when you buy a Cavo Sol residence.',
  },
  {
    name: 'steps',
    type: 'array',
    fields: [
      {
        type: 'row',
        fields: [
          { name: 'mark', type: 'text', localized: true, admin: { description: 'Big label, like 10% or Keys.' } },
          { name: 'title', type: 'text', required: true, localized: true },
        ],
      },
      { name: 'text', type: 'textarea', localized: true },
    ],
  },
  {
    name: 'residency',
    type: 'group',
    fields: [
      { name: 'show', label: 'Show the residency section', type: 'checkbox', defaultValue: true },
      {
        name: 'statement',
        type: 'textarea',
        localized: true,
        defaultValue:
          'Buying new property in Cyprus can open a route to permanent residency for you and your family.',
      },
      { name: 'text', type: 'textarea', localized: true },
    ],
  },
  {
    name: 'faq',
    label: 'Questions',
    type: 'array',
    fields: [
      { name: 'q', label: 'Question', type: 'text', required: true, localized: true },
      { name: 'a', label: 'Answer', type: 'textarea', required: true, localized: true },
    ],
  },
])

export const ContactPage = pageGlobal('contact', 'Contact', [
  title('Come and *see the light.*'),
  { name: 'mapImage', type: 'upload', relationTo: 'media' },
])

export const PrivacyPage = pageGlobal(
  'privacy',
  'Privacy and cookies',
  [
    title('Privacy and cookies'),
    { name: 'updated', type: 'date' },
    { name: 'body', type: 'richText', localized: true },
  ],
  { adminOnly: true, description: 'Have this text checked by your lawyer before launch.' },
)
