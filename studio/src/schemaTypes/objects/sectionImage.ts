import {defineType} from 'sanity'
import {imageFields} from './shared/imageFields'

export default defineType({
  name: 'sectionImage',
  title: 'Section image',
  type: 'image',
  options: {hotspot: true},
  fields: imageFields,
})
