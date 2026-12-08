import fs from 'node:fs/promises'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {createClient} from '@sanity/client'

// Creates only the component-demo page and, when needed, its demo artist.
// Run without --publish to prepare and inspect the document first.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
process.loadEnvFile(path.join(root, 'studio/.env.local'))
process.loadEnvFile(path.join(root, 'site/.env.local'))
const client = createClient({
  projectId: process.env.SANITY_STUDIO_PROJECT_ID,
  dataset: process.env.SANITY_STUDIO_DATASET,
  token: process.env.SANITY_API_WRITE_TOKEN || process.env.SANITY_AUTH_TOKEN,
  apiVersion: '2026-07-01',
  useCdn: false,
  perspective: 'raw',
  maxRetries: 0,
})

async function main() {
  if (process.argv.includes('--verify')) {
    const data = await client.withConfig({perspective: 'published', token: ''}).fetch(`{
      "page": *[_id == "page-test"][0]{_id, title, "slug":slug.current, "sectionCount":count(sections), "noIndex":seo.noIndex},
      "artists": *[_id == "page-test"][0].sections[_type == "artistFeedBlock"]{
        "resolved": (artists[]->{_id,title,slug})[defined(slug.current)]
      }
    }`)
    if (!data.page || !data.artists.every((feed) => feed.resolved.length > 0))
      throw new Error('The published demo page or its artist references are missing.')
    console.log(JSON.stringify(data))
    return
  }
  const inventory = await client.fetch(`{
    "existing": *[_type == "page" && (slug.current == "test" || _id in ["page-test", "drafts.page-test"])]{_id, title, section},
    "assets": *[_type == "sanity.imageAsset"] | order(_createdAt asc){_id, originalFilename, metadata{dimensions}},
    "rooms": *[_type == "room" && defined(slug.current) && !(_id in path("drafts.**"))] | order(defined(heroImage.asset._ref) desc, title asc)[0...3]{_id, title},
    "artists": *[_type == "artist" && defined(slug.current) && !(_id in path("drafts.**"))][0...3]{_id, title},
    "events": count(*[_type == "event" && status == "scheduled" && !(_id in path("drafts.**"))])
  }`)
  if (inventory.existing.length)
    throw new Error('A test page already exists; refusing to overwrite it.')
  if (!inventory.assets.length || !inventory.rooms.length || !inventory.events) {
    throw new Error('The demo needs existing image assets, rooms, and scheduled events.')
  }

  let keyId = 0
  const key = () => `demo-${++keyId}`
  const block = (text, style = 'normal', extra = {}) => ({
    _key: key(),
    _type: 'block',
    style,
    markDefs: [],
    children: [{_key: key(), _type: 'span', text, marks: []}],
    ...extra,
  })
  const reference = (id) => ({_key: key(), _type: 'reference', _ref: id})
  const link = (label, href) => ({_key: key(), _type: 'link', linkType: 'relative', label, href})
  const known = (filename) => inventory.assets.find((asset) => asset.originalFilename === filename)
  const room = known('pexels-ahmetcotur-19075430.jpg') || inventory.assets[0]
  const chair = known('pexels-thisispav-29350088.jpg') || room
  const detail = known('pexels-rahle-rabia-688134264-17948645.jpg') || room
  const landscape =
    inventory.assets.find(
      (asset) =>
        asset.originalFilename?.startsWith('QP_') && asset.metadata?.dimensions?.aspectRatio > 1,
    ) || room
  const image = (asset, caption, type = 'sectionImage') => ({
    _type: type,
    asset: {_type: 'reference', _ref: asset._id},
    alt:
      asset === chair
        ? 'A timber chair beside a softly lit curtain'
        : asset === detail
          ? 'A woven pendant and natural textures'
          : asset === room
            ? 'A guest room with soft daylight and natural materials'
            : 'Hotel Reynard',
    caption,
    credit: 'Demo image · existing Reynard image library',
  })
  const galleryImage = (asset, caption, options = {}) => ({
    _key: key(),
    ...image(asset, caption, 'image'),
    ...options,
  })
  const sections = []
  const add = (type, title, fields = {}) =>
    sections.push({_key: key(), _type: type, title, textAlign: 'left', ...fields})

  for (const [blockAlign, imageWidth, asset] of [
    ['left', 'big', landscape],
    ['center', 'wide', room],
    ['right', 'small', chair],
  ]) {
    add('imageBlock', `Image + caption — ${blockAlign}`, {
      blockAlign,
      imageWidth,
      media: image(asset, `${imageWidth} image, aligned ${blockAlign}`),
      body: 'A single image with an optional caption, source credit, and supporting copy.',
    })
  }
  for (const [layout, textAlign] of [
    ['imageLeft', 'left'],
    ['imageRight', 'right'],
    ['imageTop', 'center'],
    ['imageBottom', 'left'],
  ]) {
    add('imageTextBlock', `Image + text — ${layout.replace('image', '').toLowerCase()}`, {
      layout,
      textAlign,
      verticalAlign: 'center',
      eyebrow: 'Together, here',
      media: image(room, 'Natural light. An easy pace.'),
      body: 'A long lunch with friends. A weekend with your favourite people. An occasion that deserves a little more time. This example keeps the heading, copy, and links together beside the image.',
      callsToAction: [
        link('Explore the rooms', '/rooms'),
        link('Visit the restaurant', '/restaurant'),
      ],
    })
  }
  for (const displayMode of ['grid', 'vertical', 'custom', 'stickyScroll']) {
    add('galleryBlock', `Gallery — ${displayMode}`, {
      displayMode,
      showGalleryHeader: true,
      showGalleryProgress: true,
      images: [
        galleryImage(room, 'The room', {layout: 'half'}),
        galleryImage(chair, 'A quiet corner', {layout: 'half'}),
        galleryImage(landscape, 'A wider view', {fullWidth: true}),
      ],
    })
  }
  for (const [firstSize, secondSize] of [
    ['big', 'small'],
    ['small', 'big'],
    ['big', 'big'],
    ['small', 'small'],
  ]) {
    add('galleryBlock', `Image repeater — ${firstSize} / ${secondSize}`, {
      displayMode: 'repeater',
      showGalleryHeader: true,
      blockAlign: firstSize === 'small' ? 'right' : 'left',
      images: [
        galleryImage(chair, 'A corner of your own', {size: firstSize}),
        galleryImage(detail, 'Details worth noticing', {size: secondSize}),
      ],
    })
  }
  add('galleryBlock', 'Image repeater — single, centered', {
    displayMode: 'repeater',
    showGalleryHeader: true,
    blockAlign: 'center',
    images: [galleryImage(chair, 'One small image, centered', {size: 'small'})],
  })
  add('imageGridBlock', 'Image grid', {
    cards: [
      {
        _key: key(),
        _type: 'imageGridCard',
        title: 'Made for mornings',
        body: 'Soft light and a slower start. A room that makes it easy to settle into the day.',
        media: image(room, 'The room'),
        callsToAction: [link('Find your room', '/rooms')],
      },
      {
        _key: key(),
        _type: 'imageGridCard',
        title: 'Thoughtfully chosen',
        body: 'Warm textures and honest materials, brought together with care.',
        media: image(detail, 'The details'),
        callsToAction: [link('Explore Reynard', '/')],
      },
      {
        _key: key(),
        _type: 'imageGridCard',
        title: 'Your quiet corner',
        body: 'A good book, a long conversation, or nothing in particular.',
        media: image(chair, 'A place to pause'),
        callsToAction: [link('Stay awhile', '/rooms')],
      },
    ],
  })
  add('quoteBlock', 'Quote', {
    quote: 'A small hotel, a good table, and time to stay awhile.',
    attribution: 'Demo copy — Hotel Reynard',
    textAlign: 'center',
  })
  add('richTextBlock', 'Rich text', {
    content: [
      block('Headings, paragraphs, and simple formatting', 'h3'),
      {
        _key: key(),
        _type: 'block',
        style: 'normal',
        markDefs: [],
        children: [
          {_key: key(), _type: 'span', text: 'A paragraph with ', marks: []},
          {_key: key(), _type: 'span', text: 'strong text', marks: ['strong']},
          {_key: key(), _type: 'span', text: ' and ', marks: []},
          {_key: key(), _type: 'span', text: 'emphasis.', marks: ['em']},
        ],
      },
      block('A considered place to stay', 'normal', {listItem: 'bullet', level: 1}),
      block('A good table and warm hospitality', 'normal', {listItem: 'bullet', level: 1}),
      block('Slow down and stay a little longer.', 'blockquote'),
      {
        _key: key(),
        _type: 'block',
        style: 'normal',
        markDefs: [{_type: 'link', _key: 'rooms-link', linkType: 'relative', href: '/rooms'}],
        children: [{_key: key(), _type: 'span', text: 'Explore the rooms', marks: ['rooms-link']}],
      },
    ],
  })
  add('roomFeedBlock', 'Room feed', {
    body: 'A curated selection of existing room entries.',
    rooms: inventory.rooms.map((item) => reference(item._id)),
  })

  const supporting = []
  let artists = inventory.artists
  if (!artists.length) {
    const artist = {
      _id: 'artist-test-component-demo',
      _type: 'artist',
      title: 'Demo artist — component sample',
      slug: {_type: 'slug', current: 'test-component-demo'},
      summary: 'A sample profile used to demonstrate the artist feed on the test page.',
      hero: {_type: 'heroBlock', media: image(detail, 'Artist feed sample'), enableContent: false},
      pageIntro: [block('This is a demonstration entry, not a real artist profile.')],
      seo: {_type: 'seo', noIndex: true},
      sections: [],
    }
    supporting.push(artist)
    artists = [artist]
  }
  add('artistFeedBlock', 'Artist feed', {
    body: 'Artist cards populated from Sanity references.',
    artists: artists.map((item) => reference(item._id)),
  })
  add('eventFeedBlock', 'Event feed', {
    body: 'Existing scheduled events from the development dataset.',
    limit: 3,
  })
  add('bookingEmbedBlock', 'Booking', {
    body: 'The reusable room booking control. Opening it uses the configured booking provider.',
    bookingButton: {_type: 'bookingButton', label: 'Book a stay'},
  })
  add('openTableEmbedBlock', 'OpenTable — inline widget', {
    body: 'The inline restaurant reservation widget.',
    openTableDisplay: 'widget',
  })
  add('openTableEmbedBlock', 'OpenTable — reservation button', {
    body: 'The button version of the restaurant reservation control.',
    openTableDisplay: 'button',
    buttonLabel: 'Reserve a table',
  })
  sections.push({
    _key: key(),
    _type: 'newsletterSignup',
    showLabel: true,
    thankYouMessage: 'Thank you for subscribing.',
  })
  add('inquiryBlock', 'Private event inquiry', {
    body: 'The inquiry form for gatherings and private events. Use this page to review the layout; submitting a form still uses its configured destination.',
    callsToAction: [link('Visit the restaurant', '/restaurant')],
  })
  add('faqBlock', 'Frequently asked questions', {
    questions: [
      {
        _key: key(),
        _type: 'faqItem',
        question: 'What is this page for?',
        answer: [
          block('This page demonstrates every current section type and the main layout options.'),
        ],
      },
      {
        _key: key(),
        _type: 'faqItem',
        question: 'Can I edit these examples in Sanity?',
        answer: [
          block(
            'Yes. Each example is a regular page section with editable content and layout settings.',
          ),
        ],
      },
      {
        _key: key(),
        _type: 'faqItem',
        question: 'Are these real reservation and signup forms?',
        answer: [
          block(
            'Yes. The controls use the existing integrations. Avoid submitting sample information while reviewing the design.',
          ),
        ],
      },
    ],
  })

  const page = {
    _id: 'page-test',
    _type: 'page',
    title: 'Test',
    section: 'root',
    slug: {_type: 'slug', current: 'test'},
    hero: {
      _type: 'heroBlock',
      media: image(landscape, 'Desktop hero'),
      mobileMedia: image(room, 'Mobile hero'),
      caption: 'Hero — desktop image, alternate mobile image, content, and links',
      enableContent: true,
      title: 'A place to settle in.',
      body: 'Hotel Reynard · component and layout examples',
      callsToAction: [
        link('Explore the rooms', '/rooms'),
        link('Visit the restaurant', '/restaurant'),
      ],
      textAlign: 'right',
    },
    pageIntro: [
      block(
        'A working catalogue of the current hero and page sections, including image layouts, galleries, feeds, reservation controls, forms, and rich text.',
        'intro',
      ),
    ],
    seo: {_type: 'seo', metaTitle: 'Test — component examples', noIndex: true},
    sections,
  }
  const expected = [
    'galleryBlock',
    'imageBlock',
    'imageTextBlock',
    'imageGridBlock',
    'quoteBlock',
    'roomFeedBlock',
    'artistFeedBlock',
    'bookingEmbedBlock',
    'openTableEmbedBlock',
    'newsletterSignup',
    'eventFeedBlock',
    'inquiryBlock',
    'richTextBlock',
    'faqBlock',
  ]
  for (const type of expected)
    if (!sections.some((section) => section._type === type))
      throw new Error(`Missing demo: ${type}`)
  const output = path.join(root, 'work/layout-review/sanity-test-page.json')
  await fs.writeFile(output, JSON.stringify({page, supporting}, null, 2) + '\n')
  console.log(
    JSON.stringify({
      project: client.config().projectId,
      dataset: client.config().dataset,
      sections: sections.length,
      sectionTypes: expected.length,
      supportingDocuments: supporting.map(({_id, title}) => ({_id, title})),
      prepared: output,
    }),
  )

  if (!process.argv.includes('--publish')) return
  const transaction = client.transaction()
  for (const document of supporting) transaction.createIfNotExists(document)
  transaction.create(page)
  await transaction.commit()
  const saved = await client.fetch(
    '*[_id == "page-test"][0]{_id, title, "slug":slug.current, "sectionCount":count(sections), "types":array::unique(sections[]._type), "noIndex":seo.noIndex}',
  )
  if (saved?.sectionCount !== sections.length || saved.types.length !== expected.length)
    throw new Error('The saved page did not match the prepared catalogue.')
  console.log(JSON.stringify({created: saved}))
}

main().catch((error) => {
  // Sanity errors can contain request headers; never print the error object.
  console.error('Test page creation failed:', error.message)
  process.exitCode = 1
})
