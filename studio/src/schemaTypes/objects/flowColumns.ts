import {SplitVerticalIcon} from '@sanity/icons/SplitVertical'
import {defineField, defineType} from 'sanity'
import {flowColumnCounts} from '../../../../shared/content-layout'
import {columnGapField} from './shared/layoutFields'
import {sectionFields} from './shared/sectionFields'
import {sectionGroups} from './shared/sectionGroups'
import {columnContent} from './shared/sectionMembers'

export default defineType({
  name: 'flowColumns',
  title: 'Flow columns',
  description: 'Balance one ordered list of sections across equal columns.',
  type: 'object',
  icon: SplitVerticalIcon,
  groups: sectionGroups,
  fields: [
    defineField({
      name: 'columnCount',
      title: 'Columns on desktop',
      description: 'Sections flow down each column in order. Tablets show two columns and phones show one.',
      type: 'number',
      group: 'content',
      initialValue: 2,
      options: {
        layout: 'radio',
        direction: 'horizontal',
        list: flowColumnCounts.map((value) => ({title: String(value), value})),
      },
      validation: (Rule) => Rule.required().integer().min(2).max(4),
    }),
    defineField({
      name: 'blocks',
      title: 'Sections',
      description: 'Drag to reorder. The browser balances the columns and keeps each section together.',
      type: 'array',
      group: 'content',
      ...columnContent,
      validation: (Rule) => Rule.required().min(1),
    }),
    columnGapField,
    ...sectionFields,
  ],
  preview: {
    select: {columnCount: 'columnCount', blocks: 'blocks', hidden: 'hidden'},
    prepare: ({columnCount, blocks, hidden}) => ({
      title: `${hidden ? 'Hidden · ' : ''}Flow columns — ${columnCount || 2} columns`,
      subtitle: `${blocks?.length || 0} section${blocks?.length === 1 ? '' : 's'}`,
    }),
  },
})
