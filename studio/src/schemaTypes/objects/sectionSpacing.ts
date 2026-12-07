import {CogIcon} from '@sanity/icons/Cog'
import {defineField, defineType} from 'sanity'
import {SpacingInput} from '../../components/SpacingInput'
import {gridSpacingOptions, spacingValues} from '../../../../shared/content-layout'

const sides = ['top', 'right', 'bottom', 'left'] as const

export default defineType({
  name: 'sectionSpacing',
  title: 'Section spacing',
  type: 'object',
  icon: CogIcon,
  description: 'Adjust padding with eight increments, each a quarter grid-guide step.',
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
          options: {
            list: gridSpacingOptions.map(({value}, index) => ({title: String(index), value})),
          },
          validation: (Rule) =>
            Rule.custom((value) =>
              !value || Object.hasOwn(spacingValues, value) ? true : 'Choose a spacing preset.',
            ),
        }),
      ),
    }),
  ),
})
