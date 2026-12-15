import {feedFields} from './shared/feedFields'
import {sectionFields} from './shared/sectionFields'
import {BookIcon} from '@sanity/icons/Book'
import {defineArrayMember, defineField, defineType} from 'sanity'
import {sectionGroups} from './shared/sectionGroups'

export default defineType({
  name: 'menuFeedBlock',
  title: 'Menu feed block',
  description: 'Show selected restaurant menus as cards linking to their pages.',
  icon: BookIcon,
  type: 'object',
  groups: sectionGroups,
  fields: [
    ...sectionFields,
    ...feedFields,
    defineField({
      name: 'menus',
      title: 'Menus',
      description: 'Choose and order the menus to feature in this section.',
      type: 'array',
      validation: (Rule) => Rule.unique(),
      of: [
        defineArrayMember({
          type: 'reference',
          to: [{type: 'menu'}],
        }),
      ],
      group: 'content',
    }),
  ],
  preview: {
    select: {
      title: 'title',
      eyebrow: 'eyebrow',
      menus: 'menus',
    },
    prepare({eyebrow, menus, title}) {
      const count = Array.isArray(menus) ? menus.length : 0

      return {
        title: title || eyebrow || 'Menu feed block',
        subtitle: count ? `${count} menu${count === 1 ? '' : 's'}` : 'No menus selected',
      }
    },
  },
})
