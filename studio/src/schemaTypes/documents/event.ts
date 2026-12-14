import {CalendarIcon} from '@sanity/icons/Calendar'
import {defineField, defineType} from 'sanity'
import {eventAvailability, eventLabel, eventTypes, formatEventDate} from '../../../../shared/events'
import {isUniquePageSlug, validateSlugSegment} from '../shared/pageRouting'
import {cmsDisplayName, cmsNameField} from '../shared/cmsName'
import {pageGroups} from '../shared/pageFields'

export default defineType({
  name: 'event',
  title: 'Event',
  icon: CalendarIcon,
  description: 'A public event detail page and listing item.',
  type: 'document',
  groups: pageGroups,
  fields: [
    {...cmsNameField, group: 'details'},
    defineField({
      name: 'title',
      title: 'Title',
      description: 'The event name shown on the card and detail page.',
      type: 'string',
      group: 'details',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      description: 'The path used for this event in the website URL.',
      type: 'slug',
      group: 'details',
      options: {source: 'title', maxLength: 96, isUnique: isUniquePageSlug},
      validation: (Rule) => Rule.required().custom(validateSlugSegment),
    }),
    defineField({
      name: 'startDateTime',
      title: 'Start date and time',
      description: 'The card and detail page show this date in Pacific time.',
      type: 'datetime',
      group: 'details',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'endDateTime',
      title: 'End date and time',
      description: 'The event leaves the feed at this time. Leave blank to remove it when it starts.',
      type: 'datetime',
      group: 'details',
    }),
    defineField({
      name: 'eventType',
      title: 'Event type',
      description: 'The category shown on the card and detail page.',
      type: 'string',
      group: 'details',
      options: {list: eventTypes},
    }),
    defineField({
      name: 'venueType',
      title: 'Venue type',
      description: 'Where this event primarily takes place.',
      type: 'string',
      group: 'details',
      options: {list: ['restaurant', 'outdoorSpace', 'fullProperty']},
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'status',
      title: 'Availability',
      description: 'Dates control when this event appears in feeds. Cancelled events are hidden.',
      type: 'string',
      group: 'details',
      options: {list: eventAvailability},
      initialValue: 'scheduled',
    }),
    defineField({
      name: 'featured',
      title: 'Featured',
      description: 'Turn this on to feature the event in curated event lists.',
      type: 'boolean',
      initialValue: false,
      group: 'details',
    }),
    defineField({
      name: 'summary',
      title: 'Short description',
      description: 'A brief introduction below the title on the event detail page.',
      type: 'text',
      rows: 3,
      group: 'content',
    }),
    defineField({
      name: 'heroImage',
      title: 'Image',
      description: 'The image shown on the card and at the top of the detail page.',
      type: 'sectionImage',
      group: 'content',
    }),
    defineField({
      name: 'sections',
      title: 'Sections',
      description: 'Build the rest of the event page below the short description.',
      type: 'pageSection',
      group: 'content',
    }),
    defineField({
      name: 'seo',
      title: 'SEO',
      description: 'Search and social sharing details for this event.',
      type: 'seo',
      group: 'seo',
    }),
  ],
  preview: {
    select: {
      cmsName: 'cmsName',
      title: 'title',
      slug: 'slug.current',
      startDateTime: 'startDateTime',
      eventType: 'eventType',
      status: 'status',
      media: 'heroImage',
    },
    prepare({cmsName, eventType, media, slug, startDateTime, status, title}) {
      const parts = [
        formatEventDate(startDateTime),
        eventLabel(eventType, status),
        slug ? `/events/${slug}` : null,
      ].filter(Boolean)

      return {
        title: cmsDisplayName('event', cmsName, title),
        subtitle: parts.join(' • ') || 'No schedule yet',
        media,
      }
    },
  },
})
