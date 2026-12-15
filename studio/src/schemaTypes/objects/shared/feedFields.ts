import {defineField} from 'sanity'

export const feedFields = [
  defineField({
    name: 'eyebrow',
    title: 'Eyebrow',
    description: 'The smaller text that sits above the title to provide context.',
    type: 'sectionEyebrow',
    group: 'content',
  }),
  defineField({
    name: 'title',
    title: 'Title',
    description: 'The large text that is the primary focus of the block.',
    type: 'sectionTitle',
    group: 'content',
  }),
  defineField({
    name: 'body',
    title: 'Body',
    description: 'Optional supporting copy shown above the cards.',
    type: 'sectionBody',
    group: 'content',
  }),
  defineField({
    name: 'textAlign',
    title: 'Text alignment',
    description: 'Choose how the section heading and supporting copy are aligned.',
    type: 'sectionTextAlign',
    group: 'layout',
  }),
]
