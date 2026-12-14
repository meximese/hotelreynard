import {HomeIcon} from '@sanity/icons/Home'
import {defineField, defineType} from 'sanity'
import {cmsDisplayName, cmsNameField} from '../shared/cmsName'

export default defineType({
  name: 'roomsPage',
  title: 'Rooms page',
  icon: HomeIcon,
  description: 'The landing page content for the rooms section.',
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
      description: 'The hero image and optional content shown at the top of the rooms page.',
      type: 'heroBlock',
      group: 'hero',
    }),
    {...cmsNameField, group: 'page'},
    defineField({
      name: 'title',
      title: 'Title',
      description: 'The main heading visitors see on this page.',
      type: 'string',
      group: 'page',
    }),
    defineField({
      name: 'pageIntro',
      title: 'Page intro',
      description:
        'The introductory copy for the rooms page. Use the Intro style when you want larger lead text.',
      type: 'standardPortableText',
      group: 'page',
    }),
    defineField({
      name: 'sections',
      title: 'Sections',
      description: 'Add and arrange the rooms page sections here.',
      type: 'pageSection',
      group: 'sections',
    }),
    defineField({
      name: 'seo',
      title: 'SEO',
      description: 'Search and social sharing details for the rooms page.',
      type: 'seo',
      group: 'seo',
    }),
  ],
  initialValue: {title: 'Rooms'},
  preview: {
    select: {
      cmsName: 'cmsName',
      title: 'title',
      sections: 'sections',
      media: 'hero.media',
    },
    prepare({cmsName, media, sections, title}) {
      const count = Array.isArray(sections) ? sections.length : 0

      return {
        title: cmsDisplayName('roomsPage', cmsName, title),
        subtitle: count ? `${count} section${count === 1 ? '' : 's'}` : 'No sections yet',
        media,
      }
    },
  },
})
