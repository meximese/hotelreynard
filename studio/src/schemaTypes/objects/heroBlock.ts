import {ImageIcon} from '@sanity/icons/Image'
import {defineField, defineType} from 'sanity'
import {sectionGroupsWithMedia} from './shared/sectionGroups'

export default defineType({
  name: 'heroBlock',
  title: 'Hero block',
  icon: ImageIcon,
  description: 'The hero media and optional copy shown at the top of a page.',
  type: 'object',
  groups: sectionGroupsWithMedia,
  fields: [
    defineField({
      name: 'media',
      title: 'Media',
      description: 'The image or video shown at the top of the page.',
      type: 'sectionMedia',
      group: 'media',
    }),
    defineField({
      name: 'mobileMedia',
      title: 'Mobile image',
      hidden: ({parent}) => Boolean(parent?.media?.video?.asset),
      description: 'Optional alternate image used for the page-level hero on smaller screens.',
      type: 'sectionImage',
      group: 'media',
    }),
    defineField({
      name: 'enableContent',
      title: 'Show hero content',
      description: 'Turn this on to show the hero title and body with the media.',
      type: 'boolean',
      group: 'content',
    }),
    defineField({
      name: 'title',
      title: 'Title',
      description: 'The main hero title shown with the media when hero content is enabled.',
      type: 'sectionTitle',
      group: 'content',
    }),
    defineField({
      name: 'body',
      title: 'Body',
      description: 'Supporting copy shown in the hero when hero content is enabled.',
      type: 'sectionBody',
      group: 'content',
    }),
    defineField({
      name: 'callsToAction',
      title: 'Calls to action',
      description: 'Add up to two calls to action shown with the hero content.',
      type: 'callsToAction',
      group: 'content',
    }),
    defineField({
      name: 'textAlign',
      title: 'Text alignment',
      type: 'sectionTextAlign',
      group: 'layout',
    }),
  ],
  preview: {
    select: {
      title: 'title',
      caption: 'media.caption',
      body: 'body',
      media: 'media.image',
      enableContent: 'enableContent',
    },
    prepare({body, caption, enableContent, media, title}) {
      return {
        title: title || caption || 'Hero block',
        subtitle: enableContent
          ? body
            ? 'Hero content enabled'
            : 'Hero content enabled, no body yet'
          : 'Media only',
        media,
      }
    },
  },
})
