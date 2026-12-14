import {TagIcon} from '@sanity/icons/Tag'
import {defineField, defineType} from 'sanity'
import {isUniquePageSlug, validateSlugSegment} from '../shared/pageRouting'
import {cmsDisplayName, cmsNameField} from '../shared/cmsName'

export default defineType({
  name: 'offer',
  title: 'Offer',
  icon: TagIcon,
  description: 'An offer detail page with introductory copy, images, and page sections.',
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
      description: 'The offer name, shown in listings and on its detail page.',
      type: 'string',
      group: 'page',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      description: 'The final part of the offer URL, such as weekend-stay in /offers/weekend-stay.',
      type: 'slug',
      group: 'page',
      options: {source: 'title', maxLength: 96, isUnique: isUniquePageSlug},
      validation: (Rule) => Rule.required().custom(validateSlugSegment),
    }),
    defineField({
      name: 'summary',
      title: 'Listing summary',
      description: 'A short introduction used in offer listings.',
      type: 'text',
      rows: 3,
      group: 'page',
    }),
    defineField({
      name: 'pageIntro',
      title: 'Page intro',
      description: 'Introductory copy shown at the top of the offer page.',
      type: 'standardPortableText',
      group: 'page',
    }),
    defineField({
      name: 'sections',
      title: 'Sections',
      description: 'Add and arrange images, offer details, and booking calls to action here.',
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
        title: cmsDisplayName('offer', cmsName, title),
        subtitle: slug ? `/offers/${slug} • ${count} section${count === 1 ? '' : 's'}` : `${count} section${count === 1 ? '' : 's'}`,
        media,
      }
    },
  },
})
