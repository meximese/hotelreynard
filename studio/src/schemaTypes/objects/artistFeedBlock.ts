import {feedFields} from './shared/feedFields'
import {sectionFields} from './shared/sectionFields'
import {UsersIcon} from '@sanity/icons/Users'
import {defineArrayMember, defineField, defineType} from 'sanity'
import {sectionGroups} from './shared/sectionGroups'

export default defineType({
  name: 'artistFeedBlock',
  title: 'Artist feed block',
  description: 'A curated list of artists shown as a feed section.',
  icon: UsersIcon,
  type: 'object',
  groups: sectionGroups,
  fields: [
    ...sectionFields,
    ...feedFields,
    defineField({
      name: 'artists',
      title: 'Artists',
      description: 'Choose and order the artists to feature in this section.',
      type: 'array',
      validation: (Rule) => Rule.unique(),
      of: [
        defineArrayMember({
          type: 'reference',
          to: [{type: 'artist'}],
        }),
      ],
      group: 'content',
    }),
  ],
  preview: {
    select: {
      title: 'title',
      eyebrow: 'eyebrow',
      artists: 'artists',
    },
    prepare({eyebrow, artists, title}) {
      const count = Array.isArray(artists) ? artists.length : 0

      return {
        title: title || eyebrow || 'Artist feed block',
        subtitle: count ? `${count} artist${count === 1 ? '' : 's'}` : 'No artists selected',
      }
    },
  },
})
