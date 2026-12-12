import {defineArrayMember, defineField} from 'sanity'
import {sectionWidths} from '../../../../../shared/content-layout'
import {SectionWidthInput} from '../../../components/SectionWidthInput'
import {isInLayoutColumn} from './layoutFields'

export const sectionFields = [
  defineField({
    name: 'artwork',
    title: 'Decorative artwork',
    description:
      'Add responsive backgrounds, badges, or stickers. Artwork is positioned over this section without adding to its height. Later items appear above earlier items on the same layer.',
    type: 'array',
    group: 'artwork',
    of: [defineArrayMember({type: 'sectionArtwork'})],
  }),
  defineField({
    name: 'clipArtwork',
    title: 'Clip artwork to section edges',
    description:
      'Turn off to let artwork extend past the section edges. Clipping is on by default.',
    type: 'boolean',
    group: 'artwork',
    initialValue: true,
    hidden: ({parent}) => !parent?.artwork?.length,
  }),
  defineField({
    name: 'hidden',
    title: 'Hide section',
    description: 'Keep this content in the editor without displaying it on the website.',
    type: 'boolean',
    group: 'content',
    initialValue: false,
  }),
  defineField({
    name: 'anchor',
    title: 'Section anchor',
    description: 'An optional link target, such as amenities. Link to it with #amenities.',
    type: 'string',
    group: 'content',
    validation: (Rule) =>
      Rule.regex(/^[a-z][a-z0-9-]*$/).error(
        'Use lowercase letters, numbers, and hyphens; start with a letter.',
      ),
  }),
  defineField({
    name: 'contentWidth',
    title: 'Content width',
    description:
      'Full bleed reaches the screen edges; Full width keeps page gutters; Document is up to 1,000px; Narrow is up to 42rem. Blocks inside columns fill the column.',
    type: 'string',
    group: 'layout',
    initialValue: 'document',
    hidden: isInLayoutColumn,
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
