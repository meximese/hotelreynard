import {defineField, defineType} from 'sanity'
import {DocumentsIcon} from '@sanity/icons/Documents'
import {sectionMembers, sectionInsertMenu} from '../objects/shared/sectionMembers'

export default defineType({
  name: 'reusableSection',
  title: 'Reusable section',
  type: 'document',
  icon: DocumentsIcon,
  description: 'A section referenced by multiple pages. Publishing changes updates every use.',
  fields: [
    defineField({
      name: 'title',
      title: 'Editor label',
      description: 'A name for finding this section when adding a reference.',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'sections',
      title: 'Section',
      description: 'Add one section to reuse across pages.',
      type: 'array',
      of: sectionMembers,
      options: {insertMenu: sectionInsertMenu},
      validation: (Rule) => Rule.required().length(1),
    }),
  ],
})
