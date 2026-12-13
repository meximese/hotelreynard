import {CogIcon} from '@sanity/icons/Cog'
import {defineArrayMember, defineField, defineType} from 'sanity'
import {NavigationLinksInput} from '../../components/NavigationLinksInput'

export default defineType({
  name: 'siteSettings',
  title: 'Site settings',
  icon: CogIcon,
  description: 'Global website settings shared across the site.',
  type: 'document',
  groups: [
    {name: 'site', title: 'Site', default: true},
    {name: 'navigation', title: 'Navigation'},
    {name: 'hotel', title: 'Hotel'},
    {name: 'restaurant', title: 'Restaurant'},
    {name: 'seo', title: 'SEO'},
  ],
  fields: [
    defineField({
      name: 'siteTitle',
      title: 'Site title',
      description: 'The default site name used across the website.',
      type: 'string',
      group: 'site',
    }),
    defineField({
      name: 'announcement',
      title: 'Announcement',
      description: 'Optional short announcement text shown in shared site UI.',
      type: 'string',
      group: 'site',
    }),
    defineField({
      name: 'navigation',
      title: 'Main menu',
      description: 'The website uses starter links until you customize the menu here.',
      type: 'object',
      group: 'navigation',
      fields: [
        defineField({
          name: 'links',
          title: 'Links',
          description:
            'Drag links to reorder them. Use Hide link to remove a link from the website menu.',
          type: 'array',
          of: [defineArrayMember({type: 'navigationLink'})],
          components: {input: NavigationLinksInput},
        }),
      ],
    }),
    defineField({
      name: 'hotel',
      title: 'Hotel details',
      description: 'Public-facing hotel contact details, hours, and social links.',
      type: 'businessDetails',
      group: 'hotel',
    }),
    defineField({
      name: 'restaurant',
      title: 'Restaurant details',
      description: 'Public-facing restaurant contact details, service hours, and social links.',
      type: 'businessDetails',
      group: 'restaurant',
    }),
    defineField({
      name: 'seo',
      title: 'SEO',
      description: 'Default search and social sharing details for the site.',
      type: 'seo',
      group: 'seo',
    }),
  ],
  preview: {
    select: {
      title: 'siteTitle',
      subtitle: 'announcement',
    },
  },
})
