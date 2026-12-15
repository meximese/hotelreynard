import {feedFields} from './shared/feedFields'
import {sectionFields} from './shared/sectionFields'
import {TagIcon} from '@sanity/icons/Tag'
import {defineArrayMember, defineField, defineType} from 'sanity'
import {sectionGroups} from './shared/sectionGroups'

export default defineType({
  name: 'offerFeedBlock',
  title: 'Offer feed block',
  description: 'A curated list of offers shown as a feed section.',
  icon: TagIcon,
  type: 'object',
  groups: sectionGroups,
  fields: [
    ...sectionFields,
    ...feedFields,
    defineField({
      name: 'offers',
      title: 'Offers',
      description: 'Choose and order the offers to feature in this section.',
      type: 'array',
      validation: (Rule) => Rule.unique(),
      of: [
        defineArrayMember({
          type: 'reference',
          to: [{type: 'offer'}],
        }),
      ],
      group: 'content',
    }),
  ],
  preview: {
    select: {
      title: 'title',
      eyebrow: 'eyebrow',
      offers: 'offers',
    },
    prepare({eyebrow, offers, title}) {
      const count = Array.isArray(offers) ? offers.length : 0

      return {
        title: title || eyebrow || 'Offer feed block',
        subtitle: count ? `${count} offer${count === 1 ? '' : 's'}` : 'No offers selected',
      }
    },
  },
})
