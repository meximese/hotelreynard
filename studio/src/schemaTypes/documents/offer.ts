import {TagIcon} from '@sanity/icons/Tag'
import {defineField, defineType} from 'sanity'
import {isUniquePageSlug, validateSlugSegment} from '../shared/pageRouting'
import {cmsDisplayName, cmsNameField} from '../shared/cmsName'
import {listingContentFields, pageGroups} from '../shared/pageFields'

export default defineType({
  name: 'offer',
  title: 'Offer',
  icon: TagIcon,
  description: 'An offer detail page with introductory copy, images, and page sections.',
  type: 'document',
  groups: pageGroups,
  fields: [
    {...cmsNameField, group: 'details'},
    defineField({
      name: 'title',
      title: 'Title',
      description: 'The offer name, shown in listings and on its detail page.',
      type: 'string',
      group: 'details',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      description: 'The final part of the offer URL, such as weekend-stay in /offers/weekend-stay.',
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
        title: cmsDisplayName('offer', cmsName, title),
        subtitle: slug ? `/offers/${slug} • ${count} section${count === 1 ? '' : 's'}` : `${count} section${count === 1 ? '' : 's'}`,
        media,
      }
    },
  },
})
