import {defineArrayMember} from 'sanity'

export const sectionMembers = [
  defineArrayMember({type: 'galleryBlock'}),
  defineArrayMember({type: 'imageBlock'}),
  defineArrayMember({type: 'imageTextBlock'}),
  defineArrayMember({type: 'imageGridBlock'}),
  defineArrayMember({type: 'quoteBlock'}),
  defineArrayMember({type: 'roomFeedBlock'}),
  defineArrayMember({type: 'offerFeedBlock'}),
  defineArrayMember({type: 'artistFeedBlock'}),
  defineArrayMember({type: 'menuFeedBlock'}),
  defineArrayMember({type: 'menuSection'}),
  defineArrayMember({type: 'bookingEmbedBlock'}),
  defineArrayMember({type: 'openTableEmbedBlock'}),
  defineArrayMember({type: 'newsletterSignup'}),
  defineArrayMember({type: 'eventFeedBlock'}),
  defineArrayMember({type: 'inquiryBlock'}),
  defineArrayMember({type: 'richTextBlock'}),
  defineArrayMember({type: 'faqBlock'}),
]

// Composed sections stay at page level; columns contain independent content blocks.
export const columnSectionMembers = sectionMembers.filter(
  ({type}) =>
    ![
      'imageTextBlock',
      'imageGridBlock',
      'roomFeedBlock',
      'offerFeedBlock',
      'artistFeedBlock',
      'menuFeedBlock',
      'eventFeedBlock',
      'galleryBlock',
    ].includes(type),
)

export const reusableSectionMember = defineArrayMember({
  type: 'reference',
  title: 'Reusable section',
  to: [{type: 'reusableSection'}],
})

const thumbnails: Record<string, string> = {
  galleryBlock: 'image-gallery',
  imageBlock: 'hero.cover',
  imageTextBlock: 'hero.split',
  imageGridBlock: 'card-list',
  quoteBlock: 'quote-list',
  roomFeedBlock: 'card-list',
  offerFeedBlock: 'card-list',
  artistFeedBlock: 'person-list',
  menuFeedBlock: 'card-list',
  menuSection: 'step-list',
  bookingEmbedBlock: 'callout',
  openTableEmbedBlock: 'form-module',
  newsletterSignup: 'form-module',
  eventFeedBlock: 'blog-post-list',
  inquiryBlock: 'form-module',
  richTextBlock: 'prose',
  faqBlock: 'accordion-list',
  layoutRow: 'card-list',
  flowColumns: 'blog-index',
  reference: 'callout',
}

export const sectionInsertMenu = {
  filter: true,
  views: [
    {
      name: 'grid' as const,
      previewImageUrl: (type: string) =>
        `/static/section-thumbnails/${thumbnails[type] || 'callout'}.webp`,
    },
    {name: 'list' as const},
  ],
  groups: [
    {
      name: 'content',
      title: 'Content',
      of: [
        'richTextBlock',
        'imageBlock',
        'imageTextBlock',
        'imageGridBlock',
        'galleryBlock',
        'quoteBlock',
        'faqBlock',
      ],
    },
    {
      name: 'hospitality',
      title: 'Hotel & dining',
      of: [
        'roomFeedBlock',
        'offerFeedBlock',
        'artistFeedBlock',
        'menuFeedBlock',
        'menuSection',
        'eventFeedBlock',
        'bookingEmbedBlock',
        'openTableEmbedBlock',
        'newsletterSignup',
        'inquiryBlock',
      ],
    },
    {name: 'layout', title: 'Layout & reuse', of: ['layoutRow', 'flowColumns', 'reference']},
  ],
}

export const columnContent = {
  of: [...columnSectionMembers, reusableSectionMember],
  options: {insertMenu: {filter: true, views: sectionInsertMenu.views}},
}
