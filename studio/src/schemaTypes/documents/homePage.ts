import {HomeIcon} from '@sanity/icons/Home'
import {defineField, defineType} from 'sanity'

export default defineType({
  name: 'homePage',
  title: 'Home page',
  icon: HomeIcon,
  description: 'Manage which page visitors see under Home → Choose home page.',
  type: 'document',
  groups: [
    {name: 'page', title: 'Page', default: true},
    {name: 'hero', title: 'Hero'},
    {name: 'sections', title: 'Sections'},
    {name: 'seo', title: 'SEO'},
  ],
  fields: [
    defineField({
      name: 'editorName',
      title: 'Name in Studio',
      description: 'Give this page a name like “Winter” or “Summer”. Visitors won’t see it.',
      type: 'string',
      group: 'page',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'hero',
      title: 'Top hero',
      description: 'The hero image and optional content shown at the top of the homepage.',
      type: 'heroBlock',
      group: 'hero',
    }),
    defineField({
      name: 'title',
      title: 'Title',
      description: 'Used for search and sharing when no SEO title is set.',
      type: 'string',
      group: 'page',
    }),
    defineField({
      name: 'pageIntro',
      title: 'Page intro',
      description: 'The introductory copy for the homepage. Use the Intro style when you want larger lead text.',
      type: 'standardPortableText',
      group: 'page',
    }),
    defineField({
      name: 'sections',
      title: 'Sections',
      description: 'Add and arrange the homepage sections here.',
      type: 'pageSection',
      group: 'sections',
    }),
    defineField({
      name: 'seo',
      title: 'SEO',
      description: 'Search and social sharing details for the homepage.',
      type: 'seo',
      group: 'seo',
    }),
  ],
  preview: {
    select: {
      editorName: 'editorName',
      title: 'title',
      sections: 'sections',
      media: 'hero.media',
    },
    prepare({editorName, media, sections, title}) {
      const count = Array.isArray(sections) ? sections.length : 0

      return {
        title: editorName || title || 'Home page',
        subtitle: count ? `${count} section${count === 1 ? '' : 's'}` : 'No sections yet',
        media,
      }
    },
  },
})
