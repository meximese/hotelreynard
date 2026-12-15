import {HomeIcon} from '@sanity/icons/Home'
import {defineArrayMember, defineField, defineType} from 'sanity'
import {isUniquePageSlug, validateSlugSegment} from '../shared/pageRouting'
import {cmsDisplayName, cmsNameField} from '../shared/cmsName'
import {listingContentFields, pageGroups} from '../shared/pageFields'

export default defineType({
  name: 'room',
  title: 'Room',
  icon: HomeIcon,
  description: 'A room content type used for room pages and curated room lists.',
  type: 'document',
  groups: pageGroups,
  fields: [
    {...cmsNameField, group: 'details'},
    defineField({
      name: 'title',
      title: 'Title',
      description: 'The room name shown on the website.',
      type: 'string',
      group: 'details',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      description: 'The path used for this room in the website URL.',
      type: 'slug',
      group: 'details',
      options: {source: 'title', maxLength: 96, isUnique: isUniquePageSlug},
      validation: (Rule) => Rule.required().custom(validateSlugSegment),
    }),
    defineField({
      name: 'status',
      title: 'Status',
      description: 'Hidden rooms are excluded from room feeds.',
      type: 'string',
      group: 'details',
      options: {list: ['hidden', 'featured', 'published']},
      initialValue: 'published',
    }),
    defineField({
      name: 'publiclyNamed',
      title: 'Publicly named',
      description: 'Turn this on if this room should be referred to by name on the public site.',
      type: 'boolean',
      initialValue: true,
      group: 'details',
    }),
    defineField({
      name: 'isPublicPageEnabled',
      title: 'Public page enabled',
      description: 'Turn this off if the room should not have its own public room page.',
      type: 'boolean',
      initialValue: true,
      group: 'details',
    }),
    defineField({
      name: 'highlights',
      title: 'Highlights',
      description: 'Short callouts for the most important room details.',
      type: 'array',
      group: 'details',
      of: [defineArrayMember({type: 'string'})],
    }),
    defineField({
      name: 'artisanFeatures',
      title: 'Artisan features',
      description: 'Special crafted elements or details worth highlighting.',
      type: 'array',
      group: 'details',
      of: [defineArrayMember({type: 'artisanFeature'})],
    }),
    defineField({name: 'occupancy', title: 'Occupancy', description: 'How many guests the room can sleep comfortably.', type: 'string', group: 'details'}),
    defineField({name: 'bedType', title: 'Bed type', description: 'The bed setup for the room.', type: 'string', group: 'details'}),
    defineField({name: 'bathroomType', title: 'Bathroom type', description: 'A short summary of the bathroom setup.', type: 'string', group: 'details'}),
    defineField({
      name: 'accessibilityNotes',
      title: 'Accessibility notes',
      description: 'Important accessibility details for the room.',
      type: 'text',
      rows: 3,
      group: 'details',
    }),
    defineField({
      name: 'petPolicy',
      title: 'Pet policy',
      description: 'Whether pets are allowed and any related notes.',
      type: 'text',
      rows: 3,
      group: 'details',
    }),
    defineField({name: 'roomSize', title: 'Room size', description: 'The room size, if you want to show it.', type: 'string', group: 'details'}),
    defineField({name: 'sortOrder', title: 'Sort order', description: 'Used for featured rooms. In a room feed, drag rooms to set their order.', type: 'number', group: 'details'}),
    defineField({name: 'bookingLabel', title: 'Booking label', description: 'Optional custom text for room-specific booking buttons.', type: 'string', group: 'details'}),
    defineField({name: 'bookingCategoryKey', title: 'Booking category key', description: 'Optional booking system key for this room category.', type: 'string', group: 'details'}),
    ...listingContentFields,
    defineField({
      name: 'seo',
      title: 'SEO',
      description: 'Search and social sharing details for this room.',
      type: 'seo',
      group: 'seo',
    }),
  ],
  preview: {
    select: {
      cmsName: 'cmsName',
      title: 'title',
      slug: 'slug.current',
      status: 'status',
      publiclyNamed: 'publiclyNamed',
      media: 'heroImage',
    },
    prepare({cmsName, media, publiclyNamed, slug, status, title}) {
      const parts = [slug ? `/rooms/${slug}` : null, status, publiclyNamed === false ? 'Unnamed publicly' : null].filter(Boolean)

      return {
        title: cmsDisplayName('room', cmsName, title),
        subtitle: parts.join(' • ') || 'Room',
        media,
      }
    },
  },
})
