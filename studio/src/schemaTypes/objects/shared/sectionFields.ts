import {defineField} from 'sanity'
import {sectionWidths} from '../../../../../shared/content-layout'
import {SectionWidthInput} from '../../../components/SectionWidthInput'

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
    description:
      'Full bleed reaches the screen edges; Full width keeps page gutters; Document is up to 1,000px; Narrow is up to 42rem. Inside a column, widths stay within that column.',
    type: 'string',
    group: 'layout',
    initialValue: 'document',
    components: {input: SectionWidthInput},
    options: {
      list: [...sectionWidths],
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
