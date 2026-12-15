import {VisualOptionsInput} from '../../components/VisualOptionsInput'
import {sectionFields} from './shared/sectionFields'
import {ImageIcon} from '@sanity/icons/Image'
import {defineField, defineType} from 'sanity'
import {sectionGroups} from './shared/sectionGroups'
import {verticalAlignField} from './shared/layoutFields'

export default defineType({
  name: 'imageTextBlock',
  title: 'Media + text block',
  icon: ImageIcon,
  description: 'A split section with an image or video and supporting text content.',
  type: 'object',
  groups: sectionGroups,
  fields: [
    ...sectionFields,
    {...verticalAlignField, initialValue: 'center', group: 'layout'},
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
      validation: (Rule) => Rule.required(),
      group: 'content',
    }),
    defineField({
      name: 'body',
      title: 'Body',
      description: 'Supporting copy shown next to the image or video.',
      type: 'sectionBody',
      group: 'content',
    }),
    defineField({
      name: 'media',
      title: 'Media',
      description: 'The image or video shown alongside the text.',
      type: 'sectionMedia',
      group: 'content',
    }),
    defineField({
      name: 'callsToAction',
      title: 'Calls to action',
      description: 'Add up to two calls to action shown with the text content.',
      type: 'callsToAction',
      group: 'content',
    }),
    defineField({
      name: 'layout',
      components: {input: VisualOptionsInput},
      title: 'Layout',
      description: 'Choose how the media and text should be arranged.',
      type: 'string',
      initialValue: 'imageLeft',
      options: {
        list: [
          {title: 'Media left', value: 'imageLeft'},
          {title: 'Media right', value: 'imageRight'},
          {title: 'Media top', value: 'imageTop'},
          {title: 'Media bottom', value: 'imageBottom'},
        ],
        layout: 'radio',
      },
      group: 'layout',
    }),
    defineField({
      name: 'textAlign',
      title: 'Text alignment',
      type: 'sectionTextAlign',
      group: 'layout',
    }),
  ],
  preview: {
    select: {
      title: 'title',
      eyebrow: 'eyebrow',
      body: 'body',
      layout: 'layout',
      media: 'media.image',
    },
    prepare({body, eyebrow, layout, media, title}) {
      const layoutLabel =
        layout === 'imageRight'
          ? 'Media right'
          : layout === 'imageTop'
            ? 'Media top'
            : layout === 'imageBottom'
              ? 'Media bottom'
              : 'Media left'

      return {
        title: title || eyebrow || 'Media + text block',
        subtitle: body ? layoutLabel : `${layoutLabel} • no body yet`,
        media,
      }
    },
  },
})
