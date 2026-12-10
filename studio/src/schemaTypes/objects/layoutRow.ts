import {defineArrayMember, defineField, defineType} from 'sanity'
import {DashboardIcon} from '@sanity/icons/Dashboard'
import {gridSpacingOptions, rowLayouts, spacingValues} from '../../../../shared/content-layout'
import {VisualOptionsInput} from '../../components/VisualOptionsInput'
import {ColumnsInput} from '../../components/ColumnsInput'
import {sectionFields} from './shared/sectionFields'
import {columnSectionMembers, reusableSectionMember, sectionInsertMenu} from './shared/sectionMembers'
import {sectionGroups} from './shared/sectionGroups'

export default defineType({
  name: 'layoutRow',
  title: 'Layout row',
  description: 'Arrange independent content in columns that stack on small screens.',
  type: 'object',
  icon: DashboardIcon,
  groups: sectionGroups,
  fields: [
    defineField({
      name: 'layout',
      title: 'Column layout',
      description: 'Choose the proportions of the columns.',
      type: 'string',
      group: 'content',
      initialValue: '50-50',
      components: {input: VisualOptionsInput},
      options: {list: rowLayouts.map(({title, value}) => ({title, value}))},
      validation: (Rule) =>
        Rule.required().custom((value) =>
          !value || rowLayouts.some((option) => option.value === value)
            ? true
            : 'Choose one of the available layouts.',
        ),
    }),
    defineField({
      name: 'columns',
      title: 'Columns',
      description: 'Add and reorder content within each column. Extra columns wrap to another row.',
      type: 'array',
      group: 'content',
      components: {input: ColumnsInput},
      validation: (Rule) => Rule.required().min(1).max(4),
      of: [
        defineArrayMember({
          name: 'layoutColumn',
          title: 'Column',
          type: 'object',
          icon: DashboardIcon,
          fields: [
            defineField({
              name: 'title',
              title: 'Editor label',
              description: 'A label to identify this column in Studio.',
              type: 'string',
            }),
            defineField({
              name: 'verticalAlign',
              title: 'Vertical alignment',
              description: 'Position this column when neighboring columns are taller.',
              type: 'string',
              initialValue: 'top',
              options: {
                list: [
                  {title: 'Top', value: 'top'},
                  {title: 'Center', value: 'center'},
                  {title: 'Bottom', value: 'bottom'},
                ],
              },
            }),
            defineField({
              name: 'content',
              title: 'Content',
              description: 'Add blocks that fill this column. Image + Text, grids, feeds, and galleries belong outside layout rows.',
              type: 'array',
              of: [...columnSectionMembers, reusableSectionMember],
              options: {insertMenu: {filter: true, views: sectionInsertMenu.views}},
            }),
          ],
          preview: {
            select: {title: 'title', content: 'content'},
            prepare: ({title, content}) => ({
              title: title || 'Column',
              subtitle: `${content?.length || 0} sections`,
            }),
          },
        }),
      ],
    }),
    defineField({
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
    }),
    defineField({
      name: 'reverseOnMobile',
      title: 'Reverse columns on mobile',
      description: 'Display the last column first on screens narrower than 768px.',
      type: 'boolean',
      group: 'layout',
      initialValue: false,
    }),
    ...sectionFields,
  ],
  preview: {
    select: {layout: 'layout', columns: 'columns', hidden: 'hidden'},
    prepare: ({layout, columns, hidden}) => ({
      title: `${hidden ? 'Hidden · ' : ''}Layout row — ${rowLayouts.find((option) => option.value === layout)?.title || 'Columns'}`,
      subtitle: `${columns?.length || 0} columns`,
    }),
  },
})
