import {ImageIcon} from '@sanity/icons/Image'
import {defineField, defineType} from 'sanity'

export default defineType({
  name: 'artworkPage',
  title: 'Artists page',
  icon: ImageIcon,
  description: 'The landing page content for the artwork collection and artist pages.',
  type: 'document',
  groups: [
    {name: 'hero', title: 'Hero', default: true},
    {name: 'page', title: 'Page'},
    {name: 'sections', title: 'Sections'},
    {name: 'seo', title: 'SEO'},
  ],
  fields: [
    defineField({
      name: 'hero',
      title: 'Top hero',
      description: 'The hero image and optional content shown at the top of the artists page.',
      type: 'heroBlock',
      group: 'hero',
    }),
    defineField({
      name: 'title',
      title: 'Title',
      description: 'The internal title for this page.',
      type: 'string',
      group: 'page',
    }),
    defineField({
      name: 'pageIntro',
      title: 'Page intro',
      description:
        'The introductory copy for the artists page. Use the Intro style when you want larger lead text.',
      type: 'standardPortableText',
      group: 'page',
    }),
    defineField({
      name: 'sections',
      title: 'Sections',
      description: 'Add and arrange the artists page sections here.',
      type: 'pageSection',
      group: 'sections',
    }),
    defineField({
      name: 'seo',
      title: 'SEO',
      description: 'Search and social sharing details for the artists page.',
      type: 'seo',
      group: 'seo',
    }),
  ],
  initialValue: {title: 'Artists'},
  preview: {
    select: {
      title: 'title',
      sections: 'sections',
      media: 'hero.media',
    },
    prepare({media, sections, title}) {
      const count = Array.isArray(sections) ? sections.length : 0

      return {
        title: title || 'Artists page',
        subtitle: count ? `${count} section${count === 1 ? '' : 's'}` : 'No sections yet',
        media,
      }
    },
  },
})
