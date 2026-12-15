import {LinkIcon} from '@sanity/icons/Link'
import {defineField, defineType} from 'sanity'
import {linkFields} from './shared/linkFields'
import {linkPreview} from './shared/linkPreview'

export default defineType({
  name: 'button',
  title: 'Button',
  icon: LinkIcon,
  description:
    'A reusable button that can link to internal content, a path on this website, or an external URL.',
  type: 'object',
  fields: [
    defineField({
      name: 'label',
      title: 'Label',
      description: 'The button text, like a call to action.',
      type: 'string',
    }),
    ...linkFields,
  ],
  preview: linkPreview,
})
