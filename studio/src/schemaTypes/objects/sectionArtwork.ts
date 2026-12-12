import {defineField, defineType, type Image} from 'sanity'
import {ImageIcon} from '@sanity/icons/Image'

type ArtworkValue = {mobile?: {image?: Image}; tablet?: {image?: Image}; desktop?: {image?: Image}}

export default defineType({
  name: 'sectionArtwork',
  title: 'Decorative artwork',
  type: 'object',
  icon: ImageIcon,
  description:
    'A decorative image behind or above the section content. Use normal image blocks for information guests need to read.',
  fields: [
    defineField({
      name: 'title',
      title: 'Editor label',
      description: 'A name to identify this background, badge, or sticker in Studio.',
      type: 'string',
    }),
    defineField({
      name: 'layer',
      title: 'Placement',
      description:
        'Background sits behind section content. Foreground sits above it. Artwork never blocks links or form controls.',
      type: 'string',
      initialValue: 'background',
      options: {
        layout: 'radio',
        list: [
          {title: 'Background', value: 'background'},
          {title: 'Foreground', value: 'foreground'},
        ],
      },
    }),
    defineField({
      name: 'mobile',
      title: 'Mobile / base',
      description:
        'Base settings for all screens. If no mobile image is set, the first tablet or desktop image is used.',
      type: 'sectionArtworkPlacement',
      options: {collapsible: true, collapsed: false},
    }),
    defineField({
      name: 'tablet',
      title: 'Tablet · 768px and wider',
      description: 'Optional overrides. Blank settings inherit from Mobile / base.',
      type: 'sectionArtworkPlacement',
      options: {collapsible: true, collapsed: true},
    }),
    defineField({
      name: 'desktop',
      title: 'Desktop · 1024px and wider',
      description: 'Optional overrides. Blank settings inherit from Tablet.',
      type: 'sectionArtworkPlacement',
      options: {collapsible: true, collapsed: true},
    }),
  ],
  validation: (Rule) =>
    Rule.custom((value) => {
      if (!value) return true
      const artwork = value as ArtworkValue
      return [artwork.mobile, artwork.tablet, artwork.desktop].some(
        (placement) => placement?.image?.asset?._ref,
      )
        ? true
        : 'Add an image at one of the screen sizes.'
    }),
  preview: {
    select: {
      title: 'title',
      layer: 'layer',
      mobile: 'mobile.image',
      tablet: 'tablet.image',
      desktop: 'desktop.image',
    },
    prepare: ({title, layer, mobile, tablet, desktop}) => ({
      title: title || 'Decorative artwork',
      subtitle: layer === 'foreground' ? 'Foreground' : 'Background',
      media: mobile || tablet || desktop,
    }),
  },
})
