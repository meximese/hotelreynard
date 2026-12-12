import {VisualOptionsInput} from '../../components/VisualOptionsInput'
import {sectionFields} from './shared/sectionFields'
import {defineField, defineType} from 'sanity'
import {sectionGroupsWithMedia} from './shared/sectionGroups'
import {blockAlignField, isInLayoutColumn} from './shared/layoutFields'

export default defineType({
  name: 'imageBlock',
  title: 'Image block',
  description: 'A simple image section with optional supporting copy.',
  type: 'object',
  groups: sectionGroupsWithMedia,
  fields: [
    ...sectionFields,
    {...blockAlignField, initialValue: 'center', group: 'layout'},
    defineField({
      name: 'imageWidth',
      components: {input: VisualOptionsInput},
      title: 'Image size within section',
      description:
        'Choose the image size within a standalone section. Images inside layout columns always fill the column.',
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
      description: 'Optional supporting copy shown with the image.',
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
      title: 'Image',
      description: 'The image shown in this section.',
      type: 'sectionImage',
      validation: (Rule) => Rule.required(),
      group: 'media',
    }),
  ],
  preview: {
    select: {
      title: 'title',
      eyebrow: 'eyebrow',
      body: 'body',
      media: 'media',
    },
    prepare({body, eyebrow, media, title}) {
      return {
        title: title || eyebrow || 'Image block',
        subtitle: body ? 'Image + supporting copy' : 'Image only',
        media,
      }
    },
  },
})
