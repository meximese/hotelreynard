import {defineField, defineType} from 'sanity'
import {ImageIcon} from '@sanity/icons/Image'
import {artworkPositions} from '../../../../shared/section-artwork'

export default defineType({
  name: 'sectionArtworkPlacement',
  title: 'Artwork placement',
  type: 'object',
  icon: ImageIcon,
  description:
    'Set the image and placement at this screen size. Blank fields inherit from smaller screens.',
  fields: [
    defineField({
      name: 'image',
      title: 'Image',
      description:
        'Transparent PNGs work well. Leave blank to reuse the image from a smaller screen. Images keep their original proportions.',
      type: 'image',
      options: {hotspot: false},
    }),
    defineField({
      name: 'hidden',
      title: 'Hide at this size',
      description:
        'Hide the artwork at this screen size. The setting carries forward until overridden.',
      type: 'boolean',
    }),
    defineField({
      name: 'position',
      title: 'Anchor',
      description: 'Attach the image to this point on the section. The default is Center.',
      type: 'string',
      options: {list: artworkPositions.map(({title, value}) => ({title, value}))},
    }),
    defineField({
      name: 'width',
      title: 'Width (%)',
      description:
        'Image width as a percentage of this section, including inside a column. Default: 100%.',
      type: 'number',
      validation: (Rule) => Rule.min(1).max(200),
    }),
    defineField({
      name: 'offsetX',
      title: 'Horizontal offset (px)',
      description: 'Move right with a positive value, or left with a negative value. Default: 0.',
      type: 'number',
    }),
    defineField({
      name: 'offsetY',
      title: 'Vertical offset (px)',
      description: 'Move down with a positive value, or up with a negative value. Default: 0.',
      type: 'number',
    }),
    defineField({
      name: 'rotation',
      title: 'Rotation (degrees)',
      description:
        'Rotate clockwise with a positive value, or counterclockwise with a negative value. Default: 0.',
      type: 'number',
      validation: (Rule) => Rule.min(-180).max(180),
    }),
  ],
})
