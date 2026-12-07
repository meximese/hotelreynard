import {defineField} from 'sanity'

export const imageFields = [
  defineField({
    name: 'alt',
    title: 'Alternative text',
    description: 'Describe the image for accessibility and screen readers.',
    type: 'string',
  }),
  defineField({
    name: 'caption',
    title: 'Caption',
    description: 'Optional text displayed below the image.',
    type: 'string',
  }),
  defineField({
    name: 'credit',
    title: 'Photo credit',
    description: 'Optional photographer or source credit displayed below the image.',
    type: 'string',
  }),
]
