import {LinkIcon} from '@sanity/icons/Link'
import {defineType} from 'sanity'
import {linkFields} from './shared/linkFields'
import {linkPreview} from './shared/linkPreview'

export default defineType({
  name: 'link',
  title: 'Link',
  icon: LinkIcon,
  description:
    'A reusable link that can point to internal content, a path on this website, or an external URL.',
  type: 'object',
  fields: linkFields,
  preview: linkPreview,
})
