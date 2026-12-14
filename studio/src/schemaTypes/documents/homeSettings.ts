import {HomeIcon} from '@sanity/icons/Home'
import {defineField, defineType} from 'sanity'
import {cmsDisplayName} from '../shared/cmsName'

export default defineType({
  name: 'homeSettings',
  title: 'Choose home page',
  type: 'document',
  icon: HomeIcon,
  fields: [
    defineField({
      name: 'homePage',
      title: 'Home page',
      type: 'reference',
      to: [{type: 'homePage'}],
      initialValue: {_ref: 'homePage'},
      description:
        'Choose a page and preview it in Presentation. Publish this choice to switch the home page for visitors.',
      validation: (Rule) => Rule.required(),
    }),
  ],
  preview: {
    select: {cmsName: 'homePage.cmsName', title: 'homePage.title'},
    prepare: ({cmsName, title}) => ({
      title: 'Choose home page',
      subtitle: cmsDisplayName('homePage', cmsName, title),
    }),
  },
})
