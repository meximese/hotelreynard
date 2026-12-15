import {defineArrayMember, defineType} from 'sanity'
import {sectionMembers, reusableSectionMember, sectionInsertMenu} from './shared/sectionMembers'

export default defineType({
  name: 'pageSection',
  title: 'Page sections',
  description: 'Add and arrange the sections that make up this page.',
  type: 'array',
  of: [
    ...sectionMembers,
    defineArrayMember({type: 'layoutRow'}),
    defineArrayMember({type: 'flowColumns'}),
    reusableSectionMember,
  ],
  options: {insertMenu: sectionInsertMenu},
})
