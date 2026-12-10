import {defineField, defineType} from 'sanity'
import {LinkIcon} from '@sanity/icons/Link'
import {
  normalizeRedirectPath,
  validRedirectSource,
  validRedirectDestination,
} from '../../../../shared/redirects'

export default defineType({
  name: 'redirect',
  title: 'Redirect',
  type: 'document',
  icon: LinkIcon,
  description:
    'Send an old page address to a new address. Published changes take effect within two minutes.',
  fields: [
    defineField({
      name: 'source',
      title: 'Old path',
      description: 'An exact page path, such as /old-dining. No query strings or wildcards.',
      type: 'string',
      validation: (Rule) =>
        Rule.required().custom(async (value, context) => {
          if (!value) return true
          if (!validRedirectSource(value))
            return 'Enter a page path starting with /, without query strings, fragments, file extensions, or reserved routes.'
          const id = context.document?._id.replace(/^drafts\./, '')
          const paths = await context
            .getClient({apiVersion: '2026-07-01'})
            .fetch<string[]>(
              '*[_type == "redirect" && defined(source) && !(_id in [$id, $draftId])].source',
              {id: id || '', draftId: `drafts.${id}`},
              {perspective: 'raw'},
            )
          return paths.some((path) => normalizeRedirectPath(path) === normalizeRedirectPath(value))
            ? 'Another redirect already uses this path.'
            : true
        }),
    }),
    defineField({
      name: 'destination',
      title: 'New address',
      description: 'A path such as /restaurant, or a full https:// address.',
      type: 'string',
      validation: (Rule) =>
        Rule.required().custom((value, context) => {
          if (!value) return true
          if (!validRedirectDestination(value))
            return 'Enter a website path starting with / or a full HTTPS address.'
          const source = context.document?.source
          return typeof source === 'string' &&
            value.startsWith('/') &&
            normalizeRedirectPath(new URL(value, 'https://redirect.invalid').pathname) ===
              normalizeRedirectPath(source)
            ? 'The new address must differ from the old path.'
            : true
        }),
    }),
    defineField({
      name: 'permanent',
      title: 'Permanent redirect',
      description: 'Use for permanently moved content. Turn off for a temporary redirect.',
      type: 'boolean',
      initialValue: true,
    }),
  ],
  preview: {select: {title: 'source', subtitle: 'destination'}},
})
