import {VisualOptionsInput} from '../../components/VisualOptionsInput'
import {sectionFields} from './shared/sectionFields'
import {defineArrayMember, defineField, defineType} from 'sanity'
import {sectionGroups} from './shared/sectionGroups'
import sectionMedia, {requireMedia} from './sectionMedia'
import {blockAlignField} from './shared/layoutFields'
import {galleryModeForImageField} from './shared/galleryImageFields'

export default defineType({
  name: 'galleryBlock',
  title: 'Gallery',
  type: 'object',
  groups: sectionGroups,
  fields: [
    ...sectionFields,
    defineField({
      name: 'displayMode',
      components: {input: VisualOptionsInput},
      title: 'Display mode',
      description:
        'Use an editorial pair for one or two items with optional staggered sizes.',
      type: 'string',
      initialValue: 'grid',
      options: {
        layout: 'radio',
        list: [
          {title: 'Grid', value: 'grid'},
          {title: 'Editorial pair', value: 'repeater'},
          {title: 'Vertical', value: 'vertical'},
          {title: 'Custom', value: 'custom'},
          {title: 'Sticky scroll', value: 'stickyScroll'},
        ],
      },
      validation: (Rule) => Rule.required(),
      group: 'layout',
    }),
    defineField({
      ...blockAlignField,
      group: 'layout',
      hidden: ({parent}) => parent?.displayMode !== 'repeater',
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
      name: 'showGalleryHeader',
      title: 'Show gallery header',
      description: 'Turn this on to show the eyebrow and title above the gallery.',
      type: 'boolean',
      initialValue: false,
      group: 'layout',
    }),
    defineField({
      name: 'showGalleryProgress',
      title: 'Show gallery progress',
      description: 'Used by sticky scroll galleries.',
      type: 'boolean',
      initialValue: true,
      group: 'layout',
      hidden: ({parent}) => parent?.displayMode !== 'stickyScroll',
    }),
    defineField({
      name: 'images',
      title: 'Images and videos',
      description: 'Mix images and videos in the order they should appear.',
      type: 'array',
      of: [
        defineArrayMember({
          name: 'galleryItem',
          title: 'Media',
          type: 'object',
          preview: sectionMedia.preview,
          validation: (Rule) => Rule.custom(requireMedia),
          fields: [
            ...sectionMedia.fields,
            defineField({
              name: 'size',
              title: 'Item size in pair',
              description:
                'Large + large gives equal sizes. Large + small creates a staggered pair. For precise column proportions, use a Layout row.',
              hidden: (context) => galleryModeForImageField(context) !== 'repeater',
              type: 'string',
              initialValue: 'big',
              options: {
                layout: 'radio',
                list: [
                  {title: 'Large', value: 'big'},
                  {title: 'Small', value: 'small'},
                ],
              },
            }),
            defineField({
              name: 'fullWidth',
              title: 'Span both gallery columns',
              description:
                'Use the whole gallery row. The section Content width controls the gallery width on the page.',
              hidden: (context) => !['grid', 'custom'].includes(galleryModeForImageField(context)),
              type: 'boolean',
              initialValue: false,
              options: {
                layout: 'checkbox',
              },
            }),
            defineField({
              name: 'layout',
              title: 'Custom layout',
              description: 'Position this item within a Custom gallery.',
              hidden: (context) =>
                galleryModeForImageField(context) !== 'custom' ||
                context.parent?.fullWidth === true,
              type: 'string',
              initialValue: 'center',
              options: {
                layout: 'radio',
                list: [
                  {title: 'Centered', value: 'center'},
                  {title: '2-Column', value: 'half'},
                ],
              },
            }),
          ],
        }),
      ],
      validation: (Rule) =>
        Rule.custom((images, context) => {
          const parent = context.parent as {displayMode?: string} | undefined
          if (parent?.displayMode !== 'repeater') return true
          return images && images.length >= 1 && images.length <= 2
            ? true
            : 'Editorial pairs need one or two items.'
        }),
      group: 'content',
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
      displayMode: 'displayMode',
      media: 'images.0.image',
    },
    prepare({title, displayMode, media}) {
      const modeLabels: Record<string, string> = {
        grid: 'Grid',
        repeater: 'Editorial pair',
        vertical: 'Vertical',
        custom: 'Custom',
        stickyScroll: 'Sticky scroll',
      }

      return {
        title: title || 'Gallery',
        subtitle: modeLabels[displayMode] || 'Gallery',
        media,
      }
    },
  },
})
