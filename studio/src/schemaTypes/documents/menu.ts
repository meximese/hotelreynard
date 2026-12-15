import {DocumentTextIcon} from '@sanity/icons/DocumentText'
import {defineField, defineType} from 'sanity'
import {isUniquePageSlug, validateSlugSegment} from '../shared/pageRouting'
import {cmsDisplayName, cmsNameField} from '../shared/cmsName'
import {listingContentFields, pageGroups} from '../shared/pageFields'

export default defineType({
  name: 'menu',
  title: 'Menu',
  icon: DocumentTextIcon,
  description: 'A restaurant menu with dishes, prices, and other page content.',
  type: 'document',
  groups: pageGroups,
  fields: [
    {...cmsNameField, group: 'details'},
    defineField({
      name: 'title',
      title: 'Title',
      description: 'The menu name shown on the website.',
      type: 'string',
      group: 'details',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      description: 'The final part of the menu URL, such as lunch in /restaurant/lunch.',
      type: 'slug',
      group: 'details',
      options: {source: 'title', maxLength: 96, isUnique: isUniquePageSlug},
      validation: (Rule) => Rule.required().custom(validateSlugSegment),
    }),
    ...listingContentFields,
    defineField({
      name: 'seo',
      title: 'SEO',
      description: 'Search and social sharing details for this menu.',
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
        title: cmsDisplayName('menu', cmsName, title),
        subtitle: `${slug ? `/restaurant/${slug} • ` : ''}${count} section${count === 1 ? '' : 's'}`,
        media,
      }
    },
  },
})
