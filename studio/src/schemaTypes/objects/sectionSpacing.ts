import {CogIcon} from '@sanity/icons/Cog'
import {defineField, defineType} from 'sanity'
import {SpacingInput} from '../../components/SpacingInput'
import {spacingOptions} from '../../../../shared/content-layout'

const sides = ['top', 'right', 'bottom', 'left'] as const

export default defineType({
  name: 'sectionSpacing',
  title: 'Section spacing',
  type: 'object',
  icon: CogIcon,
  description: 'Adjust padding using the website spacing scale.',
  components: {input: SpacingInput},
  fields: ['base', 'tablet', 'desktop'].map((name) =>
    defineField({
      name,
      title: name === 'base' ? 'Mobile / base' : name,
      type: 'object',
      fields: sides.map((side) =>
        defineField({
          name: side,
          title: side,
          type: 'string',
          description: `Padding on the ${side} edge.`,
          options: {list: [...spacingOptions]},
          validation: (Rule) =>
            Rule.custom((value) =>
              !value || spacingOptions.some((option) => option.value === value)
                ? true
                : 'Choose a spacing preset.',
            ),
        }),
      ),
    }),
  ),
})
