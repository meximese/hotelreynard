import {DocumentTextIcon} from '@sanity/icons/DocumentText'
import {defineField, defineType} from 'sanity'
import {reservedRootSlugs, siteSections} from '../../../../shared/content-routes'
import {isUniquePageSlug, validateSlugSegment} from '../shared/pageRouting'
import {cmsDisplayName, cmsNameField} from '../shared/cmsName'

export default defineType({
  name: 'page',
  title: 'Page',
  icon: DocumentTextIcon,
  description: 'A flexible page for editorial or secondary website content.',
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
      description: 'An image or video with optional text shown at the top of the page.',
      type: 'heroBlock',
      group: 'hero',
    }),
    {...cmsNameField, group: 'page'},
    defineField({
      name: 'title',
      title: 'Title',
      description: 'The main heading visitors see on this page.',
      type: 'string',
      group: 'page',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'section',
      title: 'Parent section',
      description: 'Choose the parent folder for this page, or Website root for a top-level page.',
      type: 'string',
      group: 'page',
      initialValue: 'root',
      options: {
        list: [
          {title: 'Website root /', value: 'root'},
          ...siteSections.map((section) => ({title: `${section.title} /${section.id}`, value: section.id})),
        ],
      },
      validation: (Rule) => Rule.custom((value) =>
        !value || value === 'root' || siteSections.some((section) => section.id === value)
          ? true
          : 'Choose one of the named parent sections.',
      ),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      description: 'The final part of the URL beneath the selected parent section, such as faq.',
      type: 'slug',
      group: 'page',
      options: {source: 'title', maxLength: 96, isUnique: isUniquePageSlug},
      validation: (Rule) =>
        Rule.required().custom((slug, context) => {
          const segmentValidation = validateSlugSegment(slug)
          if (segmentValidation !== true) return segmentValidation
          const section = context.document?.section || 'root'
          if (section === 'root' && slug?.current && reservedRootSlugs.includes(slug.current)) {
            return 'This slug is reserved for a parent section.'
          }
          return true
        }),
    }),
    defineField({
      name: 'pageIntro',
      title: 'Page intro',
      description: 'The introductory copy for this page. Use the Intro style when you want larger lead text.',
      type: 'standardPortableText',
      group: 'page',
    }),
    defineField({
      name: 'sections',
      title: 'Sections',
      description: 'Add and arrange the sections for this page here.',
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
      section: 'section',
      sections: 'sections',
      media: 'hero.media.image',
    },
    prepare({cmsName, media, section, sections, slug, title}) {
      const count = Array.isArray(sections) ? sections.length : 0

      return {
        title: cmsDisplayName('page', cmsName, title),
        subtitle: slug ? `${section && section !== 'root' ? `/${section}` : ''}/${slug} • ${count} section${count === 1 ? '' : 's'}` : `${count} section${count === 1 ? '' : 's'}`,
        media,
      }
    },
  },
})
