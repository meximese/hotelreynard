import {ALL_FIELDS_GROUP, defineField} from 'sanity'

export const pageGroups = [
  {name: 'details', title: 'Details', default: true},
  {name: 'content', title: 'Content'},
  {name: 'seo', title: 'SEO'},
  {...ALL_FIELDS_GROUP, hidden: true},
]

export const listingContentFields = [
  defineField({
    name: 'summary',
    title: 'Short description',
    description: 'A brief introduction shown on the card and below the page title.',
    type: 'text',
    rows: 3,
    group: 'content',
  }),
  defineField({
    name: 'heroImage',
    title: 'Image',
    description: 'The image shown on the card and at the top of the detail page.',
    type: 'sectionImage',
    group: 'content',
  }),
  defineField({
    name: 'sections',
    title: 'Sections',
    description: 'Add and arrange text, galleries, and other sections below the introduction.',
    type: 'pageSection',
    group: 'content',
  }),
]
