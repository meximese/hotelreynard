import {defineField} from 'sanity'

export const sectionFields = [
  defineField({
    name: 'hidden',
    title: 'Hide section',
    description: 'Keep this content in the editor without displaying it on the website.',
    type: 'boolean',
    group: 'layout',
    initialValue: false,
  }),
  defineField({
    name: 'anchor',
    title: 'Section anchor',
    description: 'An optional link target, such as amenities. Link to it with #amenities.',
    type: 'string',
    group: 'layout',
    validation: (Rule) =>
      Rule.regex(/^[a-z][a-z0-9-]*$/).error(
        'Use lowercase letters, numbers, and hyphens; start with a letter.',
      ),
  }),
  defineField({
    name: 'contentWidth',
    title: 'Content width',
    description: 'Choose the width of the section within the page.',
    type: 'string',
    group: 'layout',
    options: {
      list: [
        {title: 'Website default', value: 'default'},
        {title: 'Narrow', value: 'narrow'},
        {title: 'Full available width', value: 'full'},
      ],
    },
  }),
  defineField({
    name: 'spacing',
    title: 'Section spacing',
    description: 'Adjust the space inside this section for each screen size.',
    type: 'sectionSpacing',
    group: 'layout',
  }),
]
