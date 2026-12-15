import {BookIcon} from '@sanity/icons/Book'
import {defineArrayMember, defineField, defineType} from 'sanity'
import {cmsDisplayName, cmsNameField} from '../shared/cmsName'

export default defineType({
  name: 'restaurantPage',
  title: 'Restaurant page',
  icon: BookIcon,
  description: 'The core restaurant page, including its child menus and page sections.',
  type: 'document',
  groups: [
    {name: 'hero', title: 'Hero', default: true},
    {name: 'page', title: 'Page'},
    {name: 'menus', title: 'Menus'},
    {name: 'sections', title: 'Sections'},
    {name: 'seo', title: 'SEO'},
  ],
  fields: [
    defineField({
      name: 'hero',
      title: 'Top hero',
      description: 'An image or video with optional text shown at the top of the restaurant page.',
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
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'pageIntro',
      title: 'Page intro',
      description: 'The introductory copy for the restaurant page.',
      type: 'standardPortableText',
      group: 'page',
    }),
    defineField({
      name: 'menus',
      title: 'Featured menus',
      description: 'Choose and order menu links on the overview. Every menu has its own page under /restaurant.',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'reference',
          to: [{type: 'menu'}],
          options: {disableNew: true},
        }),
      ],
      group: 'menus',
    }),
    defineField({
      name: 'sections',
      title: 'Sections',
      description: 'Add and arrange the sections for the restaurant page.',
      type: 'pageSection',
      group: 'sections',
    }),
    defineField({
      name: 'seo',
      title: 'SEO',
      description: 'Search and social sharing details for the restaurant page.',
      type: 'seo',
      group: 'seo',
    }),
  ],
  preview: {
    select: {
      cmsName: 'cmsName',
      title: 'title',
      menus: 'menus',
      media: 'hero.media.image',
    },
    prepare({cmsName, media, menus, title}) {
      const count = Array.isArray(menus) ? menus.length : 0

      return {
        title: cmsDisplayName('restaurantPage', cmsName, title),
        subtitle: `${count} menu${count === 1 ? '' : 's'}`,
        media,
      }
    },
  },
})
