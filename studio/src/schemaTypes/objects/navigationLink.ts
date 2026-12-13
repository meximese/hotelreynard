import {LinkIcon} from '@sanity/icons/Link'
import {defineField, defineType} from 'sanity'
import {validNavigationHref} from '../../../../shared/navigation'
import {internalLinkTargetTypes, linkTypeOptions} from './shared/linkFields'

export default defineType({
  name: 'navigationLink',
  title: 'Navigation link',
  type: 'object',
  icon: LinkIcon,
  fields: [
    defineField({
      name: 'label',
      title: 'Label',
      type: 'string',
      validation: (Rule) =>
        Rule.required().custom((label) => (label?.trim() ? true : 'Enter a label.')),
    }),
    defineField({
      name: 'hidden',
      title: 'Hide link',
      description: 'Keep this link in the editor without displaying it in the website menu.',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({
      name: 'linkType',
      title: 'Destination type',
      type: 'string',
      initialValue: 'internal',
      options: {layout: 'radio', list: linkTypeOptions.filter(({value}) => value !== 'special')},
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'reference',
      title: 'Page',
      type: 'reference',
      weak: true,
      to: internalLinkTargetTypes,
      options: {filter: '_type != "room" || coalesce(isPublicPageEnabled, true)'},
      hidden: ({parent}) => parent?.linkType !== 'internal',
      validation: (Rule) =>
        Rule.custom((value, {parent}) =>
          (parent as {linkType?: string} | undefined)?.linkType !== 'internal' || value
            ? true
            : 'Choose a page.',
        ),
    }),
    defineField({
      name: 'href',
      title: 'URL or path',
      type: 'string',
      description: 'Use a path like /events or a full URL like https://example.com.',
      hidden: ({parent}) => parent?.linkType !== 'relative' && parent?.linkType !== 'external',
      validation: (Rule) =>
        Rule.custom((value, {parent}) => {
          const type = (parent as {linkType?: string} | undefined)?.linkType
          if (type !== 'relative' && type !== 'external') return true
          if (value && validNavigationHref(value.trim(), type)) return true
          return type === 'relative'
            ? 'Enter a site path starting with /.'
            : 'Enter a full HTTP or HTTPS URL.'
        }),
    }),
  ],
  preview: {
    select: {
      label: 'label',
      hidden: 'hidden',
      linkType: 'linkType',
      page: 'reference.title',
      href: 'href',
    },
    prepare({label, hidden, linkType, page, href}) {
      return {
        title: `${hidden ? 'Hidden · ' : ''}${label || 'Untitled link'}`,
        subtitle: linkType === 'internal' ? page : href,
      }
    },
  },
})
