import {UserIcon} from '@sanity/icons/User'
import {defineField, defineType} from 'sanity'
import {isUniquePageSlug, validateSlugSegment} from '../shared/pageRouting'
import {cmsDisplayName, cmsNameField} from '../shared/cmsName'

export default defineType({
  name: 'artist',
  title: 'Artist',
  icon: UserIcon,
  description: 'An artist profile with a biography and sections for their work.',
  type: 'document',
  groups: [
    {name: 'hero', title: 'Hero', default: true},
    {name: 'page', title: 'Page'},
    {name: 'sections', title: 'Sections'},
    {name: 'seo', title: 'SEO'},
  ],
  fields: [
    defineField({
      name: 'hero',
      title: 'Top hero',
      description: 'The hero image and optional content shown at the top of the page.',
      type: 'heroBlock',
      group: 'hero',
    }),
    {...cmsNameField, group: 'page'},
    defineField({
      name: 'title',
      title: 'Title',
      description: 'The artist’s name, used in listings and on their profile.',
      type: 'string',
      group: 'page',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      description: 'The final part of this artist’s URL, such as jane-smith in /artists/jane-smith.',
      type: 'slug',
      group: 'page',
      options: {source: 'title', maxLength: 96, isUnique: isUniquePageSlug},
      validation: (Rule) => Rule.required().custom(validateSlugSegment),
    }),
    defineField({
      name: 'summary',
      title: 'Listing summary',
      description: 'A short introduction used on artist cards.',
      type: 'text',
      rows: 3,
      group: 'page',
    }),
    defineField({
      name: 'pageIntro',
      title: 'Page intro',
      description: 'A short biography shown at the top of the artist’s profile.',
      type: 'standardPortableText',
      group: 'page',
    }),
    defineField({
      name: 'sections',
      title: 'Sections',
      description: 'Add artwork galleries, images, and longer biography sections here.',
      type: 'pageSection',
      group: 'sections',
    }),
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
      media: 'hero.media',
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
