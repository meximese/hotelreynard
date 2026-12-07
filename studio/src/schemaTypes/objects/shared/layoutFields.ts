import {defineField} from 'sanity'

export const blockAlignField = defineField({
  name: 'blockAlign',
  title: 'Block alignment',
  description: 'Position the image or group within the available space.',
  type: 'string',
  initialValue: 'left',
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
