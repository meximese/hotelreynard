import {feedFields} from './shared/feedFields'
import {sectionFields} from './shared/sectionFields'
import {HomeIcon} from '@sanity/icons/Home'
import {defineArrayMember, defineField, defineType} from 'sanity'
import {sectionGroups} from './shared/sectionGroups'

export default defineType({
  name: 'roomFeedBlock',
  title: 'Room feed block',
  description: 'A curated list of rooms shown as a feed section.',
  icon: HomeIcon,
  type: 'object',
  groups: sectionGroups,
  fields: [
    ...sectionFields,
    ...feedFields,
    defineField({
      name: 'rooms',
      title: 'Rooms',
      description: 'Choose and order the rooms to feature in this section.',
      type: 'array',
      validation: (Rule) => Rule.unique(),
      of: [
        defineArrayMember({
          type: 'reference',
          to: [{type: 'room'}],
          options: {filter: 'status != "hidden"'},
        }),
      ],
      group: 'content',
    }),
  ],
  preview: {
    select: {
      title: 'title',
      eyebrow: 'eyebrow',
      rooms: 'rooms',
    },
    prepare({eyebrow, rooms, title}) {
      const count = Array.isArray(rooms) ? rooms.length : 0

      return {
        title: title || eyebrow || 'Room feed block',
        subtitle: count ? `${count} room${count === 1 ? '' : 's'}` : 'No rooms selected',
      }
    },
  },
})
