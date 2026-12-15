import {BookIcon} from '@sanity/icons/Book'
import {defineArrayMember, defineField, defineType} from 'sanity'

export default defineType({
  name: 'menuSection',
  title: 'Menu section',
  icon: BookIcon,
  description: 'A list of dishes or drinks with descriptions and prices.',
  type: 'object',
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      description: 'For example, Starters, Mains, Sides, Cocktails, or Wine.',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'description',
      title: 'Description',
      description: 'Optional note or introduction for this section.',
      type: 'text',
      rows: 2,
    }),
    defineField({
      name: 'items',
      title: 'Items',
      type: 'array',
      of: [defineArrayMember({type: 'menuItem'})],
      validation: (Rule) => Rule.required().min(1),
    }),
  ],
  preview: {
    select: {
      title: 'title',
      items: 'items',
    },
    prepare({items, title}) {
      const count = Array.isArray(items) ? items.length : 0

      return {
        title: title || 'Menu section',
        subtitle: `${count} item${count === 1 ? '' : 's'}`,
      }
    },
  },
})
