import {DocumentTextIcon} from '@sanity/icons/DocumentText'
import {defineArrayMember, defineField, defineType} from 'sanity'
import {isUniquePageSlug, validateSlugSegment} from '../shared/pageRouting'
import {cmsDisplayName, cmsNameField} from '../shared/cmsName'

export default defineType({
  name: 'menu',
  title: 'Menu',
  icon: DocumentTextIcon,
  description: 'A readable menu made up of ordered sections and items.',
  type: 'document',
  groups: [
    {name: 'menu', title: 'Menu', default: true},
    {name: 'seo', title: 'SEO'},
  ],
  fields: [
    {...cmsNameField, group: 'menu'},
    defineField({
      name: 'title',
      title: 'Title',
      description: 'The menu name shown on the website.',
      type: 'string',
      group: 'menu',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      description: 'The final part of the menu URL, such as lunch in /restaurant/lunch.',
      type: 'slug',
      group: 'menu',
      options: {source: 'title', maxLength: 96, isUnique: isUniquePageSlug},
      validation: (Rule) => Rule.required().custom(validateSlugSegment),
    }),
    defineField({
      name: 'intro',
      title: 'Intro',
      description: 'Optional short copy shown above the menu.',
      type: 'text',
      rows: 3,
      group: 'menu',
    }),
    defineField({
      name: 'sections',
      title: 'Sections',
      description: 'Add sections in the order they should appear on the menu.',
      type: 'array',
      of: [defineArrayMember({type: 'menuSection'})],
      group: 'menu',
      validation: (Rule) => Rule.required().min(1),
    }),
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
    },
    prepare({cmsName, sections, slug, title}) {
      const sectionCount = Array.isArray(sections) ? sections.length : 0

      return {
        title: cmsDisplayName('menu', cmsName, title),
        subtitle: `${slug ? `/restaurant/${slug} • ` : ''}${sectionCount} section${sectionCount === 1 ? '' : 's'}`,
      }
    },
  },
})
