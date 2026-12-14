import {UserIcon} from '@sanity/icons/User'
import {defineField, defineType} from 'sanity'
import {isUniquePageSlug, validateSlugSegment} from '../shared/pageRouting'
import {cmsDisplayName, cmsNameField} from '../shared/cmsName'
import {listingContentFields, pageGroups} from '../shared/pageFields'

export default defineType({
  name: 'artist',
  title: 'Artist',
  icon: UserIcon,
  description: 'An artist profile with a biography and sections for their work.',
  type: 'document',
  groups: pageGroups,
  fields: [
    {...cmsNameField, group: 'details'},
    defineField({
      name: 'title',
      title: 'Title',
      description: 'The artist’s name, used in listings and on their profile.',
      type: 'string',
      group: 'details',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      description: 'The final part of this artist’s URL, such as jane-smith in /artists/jane-smith.',
      type: 'slug',
      group: 'details',
      options: {source: 'title', maxLength: 96, isUnique: isUniquePageSlug},
      validation: (Rule) => Rule.required().custom(validateSlugSegment),
    }),
    ...listingContentFields,
    defineField({
      name: 'seo',
      title: 'SEO',
      description: 'Search and social sharing details for this page.',
      type: 'seo',
      group: 'seo',
    }),
  ],
  preview: {
    select: {
      cmsName: 'cmsName',
      title: 'title',
      slug: 'slug.current',
      sections: 'sections',
      media: 'heroImage',
    },
    prepare({cmsName, media, sections, slug, title}) {
      const count = Array.isArray(sections) ? sections.length : 0

      return {
        title: cmsDisplayName('artist', cmsName, title),
        subtitle: slug ? `/artists/${slug} • ${count} section${count === 1 ? '' : 's'}` : `${count} section${count === 1 ? '' : 's'}`,
        media,
      }
    },
  },
})
