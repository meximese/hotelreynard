import {requireMedia} from './sectionMedia'
import {VisualOptionsInput} from '../../components/VisualOptionsInput'
import {sectionFields} from './shared/sectionFields'
import {defineField, defineType} from 'sanity'
import {sectionGroupsWithMedia} from './shared/sectionGroups'
import {blockAlignField, isInLayoutColumn} from './shared/layoutFields'

export default defineType({
  name: 'imageBlock',
  title: 'Media block',
  description: 'An image or video section with optional supporting copy.',
  type: 'object',
  groups: sectionGroupsWithMedia,
  fields: [
    ...sectionFields,
    {...blockAlignField, initialValue: 'center', group: 'layout'},
    defineField({
      name: 'imageWidth',
      components: {input: VisualOptionsInput},
      title: 'Media size within section',
      description:
        'Choose the media width. Media inside a layout column fills that column.',
      type: 'string',
      initialValue: 'full',
      hidden: isInLayoutColumn,
      options: {
        list: [
          {title: 'Small — 25%', value: 'small'},
          {title: 'Big — 50%', value: 'big'},
          {title: 'Wide — 75%', value: 'wide'},
          {title: 'Fill section — 100%', value: 'full'},
        ],
      },
      group: 'layout',
    }),
    defineField({
      name: 'eyebrow',
      title: 'Eyebrow',
      description: 'The smaller text that sits above the title to provide context.',
      type: 'sectionEyebrow',
      group: 'content',
    }),
    defineField({
      name: 'title',
      title: 'Title',
      description: 'The large text that is the primary focus of the block.',
      type: 'sectionTitle',
      group: 'content',
    }),
    defineField({
      name: 'body',
      title: 'Body',
      description: 'Optional supporting copy shown with the image or video.',
      type: 'sectionBody',
      group: 'content',
    }),
    defineField({
      name: 'textAlign',
      title: 'Text alignment',
      type: 'sectionTextAlign',
      group: 'layout',
    }),
    defineField({
      name: 'media',
      title: 'Media',
      type: 'sectionMedia',
      validation: (Rule) => Rule.required().custom(requireMedia),
      group: 'media',
    }),
  ],
  preview: {
    select: {
      title: 'title',
      eyebrow: 'eyebrow',
      body: 'body',
      media: 'media.image',
    },
    prepare({body, eyebrow, media, title}) {
      return {
        title: title || eyebrow || 'Media block',
        subtitle: body ? 'Media + supporting copy' : 'Media only',
        media,
      }
    },
  },
})
