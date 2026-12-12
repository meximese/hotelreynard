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
    defineField({
      name: 'eyebrow',
      title: 'Eyebrow',
      description: 'The smaller text that sits above the title to provide context.',
      type: 'sectionEyebrow',
      group: 'content',
    }),
    defineField({
      name: 'title',
      title: 'Title',
      description: 'The large text that is the primary focus of the block.',
      type: 'sectionTitle',
      group: 'content',
    }),
    defineField({
      name: 'body',
      title: 'Body',
      description: 'Optional supporting copy shown above the artist feed.',
      type: 'sectionBody',
      group: 'content',
    }),
    defineField({
      name: 'textAlign',
      title: 'Text alignment',
      description: 'Choose how the section heading and supporting copy are aligned.',
      type: 'sectionTextAlign',
      group: 'layout',
    }),
    defineField({
      name: 'artists',
      title: 'Artists',
      description: 'Choose and order the artists to feature in this section.',
      type: 'array',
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
