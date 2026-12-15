import {BookIcon} from '@sanity/icons/Book'
import {defineField, defineType} from 'sanity'
import {cmsDisplayName, cmsNameField} from '../shared/cmsName'
import {pageGroups} from '../shared/pageFields'

export default defineType({
  name: 'restaurantPage',
  title: 'Restaurant page',
  icon: BookIcon,
  description: 'The landing page content for the restaurant section.',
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
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'hero',
      title: 'Top hero',
      description: 'An image or video with optional text shown at the top of the restaurant page.',
      type: 'heroBlock',
      group: 'content',
    }),
    defineField({
      name: 'pageIntro',
      title: 'Page intro',
      description:
        'The introductory copy for the restaurant page. Use the Intro style when you want larger lead text.',
      type: 'standardPortableText',
      group: 'content',
    }),
    defineField({
      name: 'sections',
      title: 'Sections',
      description: 'Add a Menu feed to feature menus alongside other restaurant sections.',
      type: 'pageSection',
      group: 'content',
    }),
    defineField({
      name: 'seo',
      title: 'SEO',
      description: 'Search and social sharing details for the restaurant page.',
      type: 'seo',
      group: 'seo',
    }),
  ],
  initialValue: {title: 'Restaurant'},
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
        title: cmsDisplayName('restaurantPage', cmsName, title),
        subtitle: count ? `${count} section${count === 1 ? '' : 's'}` : 'No sections yet',
        media,
      }
    },
  },
})
