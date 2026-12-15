import {defineField, type ConditionalPropertyCallbackContext} from 'sanity'
import {gridSpacingOptions, spacingValues} from '../../../../../shared/content-layout'

export function isInLayoutColumn({path}: Pick<ConditionalPropertyCallbackContext, 'path'>) {
  return path.some(
    (segment, index) =>
      segment === 'blocks' || (segment === 'columns' && path[index + 2] === 'content'),
  )
}

export const columnGapField = defineField({
  name: 'gap',
  title: 'Column gap',
  description: 'Space between columns, using the same quarter grid-guide steps as section spacing.',
  type: 'string',
  group: 'layout',
  initialValue: 'grid025',
  options: {
    list: gridSpacingOptions.map(({value}, index) => ({title: String(index), value})),
  },
  validation: (Rule) =>
    Rule.custom((value) =>
      !value || Object.hasOwn(spacingValues, value)
        ? true
        : 'Choose a spacing preset.',
    ),
})

export const blockAlignField = defineField({
  name: 'blockAlign',
  title: 'Block alignment',
  description: 'Position the image or group within the available space.',
  type: 'string',
  initialValue: 'left',
  hidden: isInLayoutColumn,
  options: {
    layout: 'radio',
    list: [
      {title: 'Left', value: 'left'},
      {title: 'Center', value: 'center'},
      {title: 'Right', value: 'right'},
    ],
  },
})

export const verticalAlignField = defineField({
  name: 'verticalAlign',
  title: 'Vertical alignment',
  description: 'Align items along their top, center, or bottom edge.',
  type: 'string',
  initialValue: 'top',
  options: {
    layout: 'radio',
    list: [
      {title: 'Top', value: 'top'},
      {title: 'Center', value: 'center'},
      {title: 'Bottom', value: 'bottom'},
    ],
  },
})
