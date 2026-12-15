import {VideoIcon} from '@sanity/icons/Video'
import {defineField, defineType} from 'sanity'

type MediaValue = {
  image?: {asset?: {_ref?: string}}
  video?: {asset?: {_ref?: string}}
}

export function requireMedia(value: MediaValue | undefined) {
  return Boolean(value?.image?.asset?._ref || value?.video?.asset?._ref) || 'Add an image or video.'
}

const mediaFields = [
  defineField({
    name: 'image',
    title: 'Image',
    description: 'Shown as a still image, or as the poster before a video plays.',
    type: 'image',
    options: {hotspot: true},
  }),
  defineField({
    name: 'video',
    title: 'Video',
    description: 'Upload a web-ready MP4. Remove the video to show just the image.',
    type: 'file',
    options: {accept: 'video/mp4'},
    validation: (Rule) =>
      Rule.custom((file) =>
        !file?.asset?._ref || file.asset._ref.endsWith('-mp4') || 'Choose an MP4 video.',
      ),
  }),
  defineField({
    name: 'autoplay',
    title: 'Autoplay',
    description: 'Starts muted and respects the visitor’s reduced motion setting.',
    type: 'boolean',
    hidden: ({parent}) => !parent?.video?.asset,
  }),
  defineField({
    name: 'loop',
    title: 'Loop',
    type: 'boolean',
    hidden: ({parent}) => !parent?.video?.asset,
  }),
  defineField({
    name: 'muted',
    title: 'Start muted',
    type: 'boolean',
    hidden: ({parent}) => !parent?.video?.asset || Boolean(parent.autoplay),
  }),
  defineField({
    name: 'controls',
    title: 'Show full playback controls',
    description: 'Turn off to show only a play and pause button.',
    type: 'boolean',
    initialValue: true,
    hidden: ({parent}) => !parent?.video?.asset || !parent.autoplay,
  }),
  defineField({
    name: 'alt',
    title: 'Alternative text',
    description: 'Describe the image or video for screen readers.',
    type: 'string',
  }),
  defineField({name: 'caption', title: 'Caption', type: 'string'}),
  defineField({name: 'credit', title: 'Credit', type: 'string'}),
]

export default defineType({
  name: 'sectionMedia',
  title: 'Media',
  type: 'object',
  fields: mediaFields,
  preview: {
    select: {
      caption: 'caption',
      alt: 'alt',
      media: 'image',
      video: 'video.asset.originalFilename',
      image: 'image.asset.originalFilename',
    },
    prepare({caption, alt, media, video, image}) {
      return {
        title: caption || alt || video || image || 'Media',
        subtitle: video ? 'Video' : 'Image',
        media: media || (video ? VideoIcon : undefined),
      }
    },
  },
})
