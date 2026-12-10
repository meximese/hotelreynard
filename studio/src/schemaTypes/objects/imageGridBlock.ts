import {sectionFields} from './shared/sectionFields'
import {ImageIcon} from '@sanity/icons/Image'
import {defineArrayMember, defineField, defineType} from 'sanity'
import {sectionGroups} from './shared/sectionGroups'

export default defineType({
  name: 'imageGridBlock',
  title: 'Image grid',
  description:
    'Images, titles, copy, and links using the same card layout as the room, artist, and event feeds.',
  icon: ImageIcon,
  type: 'object',
  groups: sectionGroups,
  fields: [
    ...sectionFields,
    defineField({
      name: 'eyebrow',
      title: 'Eyebrow',
      description: 'The smaller text above the title.',
      type: 'sectionEyebrow',
      group: 'content',
    }),
    defineField({
      name: 'title',
      title: 'Title',
      description: 'The heading above this collection.',
      type: 'sectionTitle',
      group: 'content',
    }),
    defineField({
      name: 'textAlign',
      title: 'Text alignment',
      description: 'Align the section heading.',
      type: 'sectionTextAlign',
      group: 'layout',
    }),
    defineField({
      name: 'cards',
      title: 'Cards',
      description: 'Add and arrange the cards. Cards stack vertically on small screens.',
      type: 'array',
      group: 'content',
      validation: (Rule) => Rule.min(1).required(),
      of: [
        defineArrayMember({
          name: 'imageGridCard',
          title: 'Image card',
          type: 'object',
          fields: [
            defineField({
              name: 'media',
              title: 'Image',
              description: 'The image above the card copy.',
              type: 'sectionImage',
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: 'title',
              title: 'Title',
              description: 'The heading for this card.',
              type: 'string',
            }),
            defineField({
              name: 'body',
              title: 'Body',
              description: 'Optional supporting copy below the title.',
              type: 'sectionBody',
            }),
            defineField({
              name: 'callsToAction',
              title: 'Calls to action',
              description: 'Optional links below the copy.',
              type: 'callsToAction',
            }),
          ],
          preview: {
            select: {title: 'title', media: 'media'},
            prepare: ({title, media}) => ({title: title || 'Image card', media}),
          },
        }),
      ],
    }),
  ],
  preview: {
    select: {title: 'title', media: 'cards.0.media'},
    prepare: ({title, media}) => ({title: title || 'Image grid', media}),
  },
})
