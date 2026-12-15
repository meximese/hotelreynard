import {sectionFields} from './shared/sectionFields'
import {defineField, defineType} from 'sanity'
import {sectionGroups} from './shared/sectionGroups'

export default defineType({
  name: 'eventFeedBlock',
  title: 'Event feed block',
  description: 'Automatically lists current and upcoming Event documents by start date.',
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
      description: 'Optional supporting copy shown above the event feed.',
      type: 'sectionBody',
      group: 'content',
    }),
    defineField({
      name: 'textAlign',
      title: 'Text alignment',
      type: 'sectionTextAlign',
      group: 'layout',
    }),
    defineField({
      name: 'limit',
      title: 'Limit',
      description: 'Show up to this many events in date order. Cancelled events and ordinary pages are excluded.',
      type: 'number',
      initialValue: 3,
      validation: (Rule) => Rule.integer().positive(),
      group: 'layout',
    }),
  ],
  preview: {
    select: {
      title: 'title',
      eyebrow: 'eyebrow',
      limit: 'limit',
    },
    prepare({eyebrow, limit, title}) {
      return {
        title: title || eyebrow || 'Event feed block',
        subtitle: `${limit || 3} upcoming event${limit === 1 ? '' : 's'}`,
      }
    },
  },
})
