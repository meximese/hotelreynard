import {HomeIcon} from '@sanity/icons/Home'
import {defineField, defineType} from 'sanity'
import {cmsDisplayName, cmsNameField} from '../shared/cmsName'
import {pageGroups} from '../shared/pageFields'

export default defineType({
  name: 'roomsPage',
  title: 'Rooms page',
  icon: HomeIcon,
  description: 'The landing page content for the rooms section.',
  type: 'document',
  groups: pageGroups,
  fields: [
    {...cmsNameField, group: 'details'},
    defineField({
      name: 'title',
      title: 'Title',
      description: 'The main heading visitors see on this page.',
      type: 'string',
      group: 'details',
    }),
    defineField({
      name: 'hero',
      title: 'Top hero',
      description: 'An image or video with optional text shown at the top of the rooms page.',
      type: 'heroBlock',
      group: 'content',
    }),
    defineField({
      name: 'pageIntro',
      title: 'Page intro',
      description:
        'The introductory copy for the rooms page. Use the Intro style when you want larger lead text.',
      type: 'standardPortableText',
      group: 'content',
    }),
    defineField({
      name: 'sections',
      title: 'Sections',
      description: 'Add and arrange the rooms page sections here.',
      type: 'pageSection',
      group: 'content',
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
      media: 'hero.media.image',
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
