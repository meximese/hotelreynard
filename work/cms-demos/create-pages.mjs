import fs from 'node:fs/promises'
import {isDeepStrictEqual} from 'node:util'
import {createClient} from '@sanity/client'

// Prepare first; --publish creates only these two new development pages.
// Never replace documents: subsequent editorial changes belong in Studio.
function getClient() {
  process.loadEnvFile('studio/.env.local')
  process.loadEnvFile('site/.env.local')
  if (process.env.SANITY_STUDIO_DATASET !== 'development') throw new Error('Demo creation is limited to the development dataset.')
  return createClient({projectId: process.env.SANITY_STUDIO_PROJECT_ID,
    dataset: 'development', token: process.env.SANITY_API_WRITE_TOKEN || process.env.SANITY_AUTH_TOKEN,
    apiVersion: '2026-07-01', useCdn: false, perspective: 'raw', maxRetries: 0})
}

async function main() {
  if (process.argv.includes('--verify')) {
    const expected = JSON.parse(await fs.readFile('work/cms-demos/pages.json', 'utf8'))
    const receipt = JSON.parse(await fs.readFile('work/cms-demos/creation-result.json', 'utf8'))
    const current = await getClient().getDocuments([...expected.map(({_id}) => _id), 'page-test'])
    for (const [index, page] of expected.entries()) {
      const actual = current[index]
      if (!actual || !isDeepStrictEqual(page, Object.fromEntries(Object.keys(page).map((name) => [name, actual[name]])))) {
        throw new Error(`Published content differs from the prepared page: ${page._id}`)
      }
    }
    if (receipt.originalTestRevision && current[2]?._rev !== receipt.originalTestRevision) throw new Error('The original test page revision has changed.')
    console.log('Verified both published demo documents, noIndex settings, artwork, photos, and unchanged original test page.')
    return
  }
  const previews = JSON.parse(await fs.readFile('work/cms-demos/assets.json', 'utf8'))
  let sequence = 0
  const key = () => `editorial-${++sequence}`
  const ref = (id) => ({_type: 'reference', _ref: id})
  const photo = (index, alt) => ({_type: 'sectionImage', asset: ref(previews[index]._id), alt})
  const block = (text, style = 'normal') => ({
    _key: key(), _type: 'block', style, markDefs: [],
    children: [{_key: key(), _type: 'span', marks: [], text}],
  })
  const link = (label, href) => ({_key: key(), _type: 'link', linkType: 'relative', label, href})
  const spacing = (base = {}, tablet, desktop) => ({
    _type: 'sectionSpacing', base, ...(tablet && {tablet}), ...(desktop && {desktop}),
  })
  const section = (_type, fields) => ({_key: key(), _type, ...(_type !== 'layoutRow' && {textAlign: 'left'}), ...fields})
  const text = (eyebrow, title, paragraphs, fields = {}) => section('richTextBlock', {
    eyebrow, title, content: paragraphs.map((value) => block(value)), ...fields,
  })
  const image = (index, alt, fields = {}) => section('imageBlock', {
    imageWidth: 'full', blockAlign: 'center', media: photo(index, alt), ...fields,
  })
  const column = (title, content, verticalAlign = 'center') => ({
    _key: key(), _type: 'layoutColumn', title, verticalAlign, content,
  })
  const row = (layout, columns, fields = {}) => section('layoutRow', {
    layout, columns, gap: '2xl', contentWidth: 'document', ...fields,
  })
  const flowers = previews[1]
  const wordmark = previews[0]
  if (!flowers || !wordmark) throw new Error('The two uploaded brand PNGs are required.')
  const artwork = (asset, title, layer, mobile, tablet, desktop) => ({
    _key: key(), _type: 'sectionArtwork', title, layer,
    mobile: {_type: 'sectionArtworkPlacement', image: {_type: 'image', asset: ref(asset._id)}, ...mobile},
    tablet: {_type: 'sectionArtworkPlacement', ...tablet},
    desktop: {_type: 'sectionArtworkPlacement', ...desktop},
  })
  const cornerFlowers = (title = 'Flowers over the photograph') => artwork(flowers, title, 'foreground',
    {position: 'bottomRight', width: 30, offsetX: -8, offsetY: 12, rotation: -8},
    {width: 32, offsetX: 18, offsetY: 18, rotation: -10},
    {width: 30, offsetX: 24, offsetY: 24, rotation: -12},
  )
  const brandFlourish = () => text(undefined, undefined, [], {
    anchor: 'see-you-at-reynard', contentWidth: 'document',
    spacing: spacing({top: '2xl', bottom: '2xl'}, {top: 'section', bottom: 'section'}),
    artwork: [artwork(wordmark, 'A colorful Reynard sign-off', 'background',
      {position: 'center', width: 80, rotation: -3},
      {width: 58, rotation: -3}, {width: 46, rotation: -3})],
  })
  const bookRoom = (title, body) => section('bookingEmbedBlock', {
    eyebrow: 'Sleep here', title, body,
    bookingButton: {_type: 'bookingButton', label: 'Find your room'},
  })
  const bookTable = (title, body) => section('openTableEmbedBlock', {
    eyebrow: 'Eat here', title, body, openTableDisplay: 'button', buttonLabel: 'Reserve a table',
  })
  const page = (slug, title, intro, heroIndex, heroAlt, mobileIndex, sections) => ({
    _id: `page-${slug}`, _type: 'page', title, section: 'root', slug: {_type: 'slug', current: slug},
    hero: {_type: 'heroBlock', media: photo(heroIndex, heroAlt), mobileMedia: photo(mobileIndex, heroAlt), enableContent: false},
    pageIntro: [block(intro, 'intro')], sections,
    seo: {_type: 'seo', metaTitle: `${title} | Hotel Reynard`, metaDescription: intro.slice(0, 155), noIndex: true},
  })

  const stay = page('demo-stay-and-dine', 'A weekend, unhurried',
    'A room to settle into. A restaurant to wander down to. A little time with nowhere else to be. Make yourself at home at Hotel Reynard.',
    17, 'A Hotel Reynard guest room with an olive bedspread, warm wood and a red ceiling', 19, [
      row('33-66', [
        column('A quiet corner', [image(8, 'A sunlit armchair beside a guest-room window', {
          clipArtwork: false, artwork: [cornerFlowers()],
        })]),
        column('The invitation', [text('Check in. Settle in.', 'Less on the agenda. More to remember.', [
          'Put down your bags, find your favorite corner, and let the weekend find its own rhythm. Warm colors, thoughtful details, and a room that feels like yours for a while.',
          'Start with a wander. Come back for a drink. Let dinner turn into a long conversation, with your room just upstairs.',
        ])]),
      ], {anchor: 'settle-in', reverseOnMobile: true, spacing: spacing({bottom: 'section'}, undefined, {bottom: 'section'})}),
      text('Your time, your pace', 'The best plan is a loose one.', [
        'There is room here for a little of everything: a book you have been meaning to finish, a walk with no particular destination, and a table worth lingering over. Pick a few favorites. Leave the rest open.',
      ], {contentWidth: 'narrow', textAlign: 'center'}),
      row('thirds', [
        column('01 · Arrive', [text('01 / Arrive', 'Make yourself at home.', ['Unpack a little. Get comfortable. Trade the journey for a quiet moment in your room.'])], 'top'),
        column('02 · Explore', [text('02 / Explore', 'Follow your curiosity.', ['Head out for a walk, find something unexpected, and take the long way back. The afternoon is yours.'])], 'top'),
        column('03 · Gather', [text('03 / Gather', 'Save room for dinner.', ['Meet downstairs, order something to share, and settle into the good part of the evening.'])], 'top'),
      ], {anchor: 'your-weekend', contentWidth: 'full'}),
      image(2, 'The restaurant dining room at Hotel Reynard, with wood tables and tall windows', {
        contentWidth: 'bleed', anchor: 'downstairs', spacing: spacing({bottom: 'none'}),
        artwork: [artwork(flowers, 'Flowers tucked into the dining-room corner', 'foreground',
          {position: 'bottomLeft', width: 28, offsetX: -18, offsetY: 20, rotation: 14},
          {width: 20, offsetX: -28, offsetY: 30}, {width: 15, offsetX: -32, offsetY: 38})],
      }),
      row('66-33', [
        column('Dinner downstairs', [section('imageTextBlock', {
          eyebrow: 'From your room to your table', title: 'Dinner is already downstairs.',
          layout: 'imageBottom', textAlign: 'left',
          body: 'Come hungry, bring your favorite person, and make an evening of it. Staying upstairs means you can leave the journey home out of the conversation.',
          callsToAction: [link('Explore the restaurant', '/restaurant'), link('See the dinner menu', '/restaurant/dinner')],
        })]),
        column('Something to share', [image(16, 'A spread of plates ready to share at the restaurant')]),
      ], {spacing: spacing({top: 'section', bottom: 'section'})}),
      row('50-50', [
        column('Book a room', [bookRoom('Make a weekend of it.', 'Choose a room for your next little escape. Bring a book, good company, or just yourself.')], 'top'),
        column('Book a table', [bookTable('Pull up a chair.', 'Plan dinner alongside your stay. Rooms and restaurant tables are reserved separately, so choose a time that suits your evening.')], 'top'),
      ], {anchor: 'plan-your-stay'}),
      brandFlourish(),
    ])

  const dining = page('demo-around-the-table', 'Around the table',
    'A long lunch, a dinner that runs late, a reason to get everyone together. There is a place for it at the restaurant inside Hotel Reynard.',
    2, 'The welcoming restaurant dining room at Hotel Reynard', 3, [
      row('66-33', [
        column('Welcome to the restaurant', [text('Good food. Better company.', 'Come for a meal. Stay for the conversation.', [
          'Some meals are the main event. Others begin with “one quick drink” and become the best part of the day. Our restaurant is a place for both.',
          'Meet a friend, bring the family, or make a night of it with a room upstairs. We will leave you to the important part: enjoying the people at your table.',
        ])]),
        column('A table for two', [image(3, 'A striped restaurant banquette beside a tall window', {
          clipArtwork: false, artwork: [cornerFlowers('A floral sticker beside the banquette')],
        })]),
      ], {anchor: 'welcome'}),
      row('50-50', [
        column('Lunch', [section('imageTextBlock', {
          eyebrow: 'The afternoon edition', title: 'Lunch without a hurry.', layout: 'imageTop',
          media: photo(16, 'Small plates and a sharing board on a restaurant table'),
          body: 'A catch-up that deserves more than a coffee. Something good to share, something cold to drink, and an afternoon with a little breathing room.',
          callsToAction: [link('See the lunch menu', '/restaurant/lunch')],
        })], 'top'),
        column('Dinner', [section('imageTextBlock', {
          eyebrow: 'An evening well spent', title: 'Stay for supper.', layout: 'imageTop',
          media: photo(24, 'A drink on a warmly lit wooden bar'),
          body: 'Start with a drink and see where the evening goes. Explore the dinner menu, pick a few favorites, and let another story find its way around the table.',
          callsToAction: [link('See the dinner menu', '/restaurant/dinner')],
        })], 'top'),
      ], {anchor: 'menus', contentWidth: 'full', gap: 'xl'}),
      text('An open invitation', 'The occasion can be as simple as getting together.', [
        'A birthday. A reunion. A long-overdue dinner with friends. You do not need a grand reason to gather the people you love around a table.',
      ], {contentWidth: 'narrow', textAlign: 'center'}),
      row('33-66', [
        column('A room for the night', [image(10, 'A cozy guest-room sitting area with an orange sofa', {
          imageWidth: 'wide', blockAlign: 'right',
          spacing: spacing({bottom: 'lg', left: 'lg'}),
          artwork: [artwork(flowers, 'Flowers behind the guest-room photo', 'background',
            {position: 'bottomLeft', width: 32, offsetX: 0, offsetY: 0, rotation: -15},
            {width: 40}, {width: 45, rotation: -20})],
        })]),
        column('Stay together', [section('imageTextBlock', {
          eyebrow: 'Gather here. Stay here.', title: 'Make room for everyone.', layout: 'imageBottom',
          body: 'Turn a shared meal into a shared weekend. Bring your group together for dinner, then give everyone a place to settle in upstairs. Tell us what you have in mind and we can start the conversation.',
          callsToAction: [link('Talk to us about a group stay', '/group-stays'), link('Explore the rooms', '/rooms')],
        })]),
      ], {anchor: 'gatherings'}),
      row('50-50', [
        column('Reserve a table', [bookTable('We will save you a seat.', 'Choose your date, gather your people, and make a plan for a meal together.')], 'top'),
        column('Stay upstairs', [bookRoom('Let dinner become a getaway.', 'A room upstairs makes it easy to keep the evening unhurried. Book a stay to go with your table.')], 'top'),
      ], {anchor: 'reservations'}),
      section('faqBlock', {
        title: 'Before you join us', contentWidth: 'narrow',
        questions: [
          { _key: key(), _type: 'faqItem', question: 'Can I come just for a meal?', answer: [block('Of course. You do not need to be staying at the hotel to enjoy the restaurant. Make a table reservation and come on in.')] },
          { _key: key(), _type: 'faqItem', question: 'Does booking a room also reserve a table?', answer: [block('Rooms and tables are booked separately. Reserve your room and your restaurant table so both parts of your visit are planned.')] },
          { _key: key(), _type: 'faqItem', question: 'Where can I find the menus?', answer: [block('Use the lunch and dinner links above to explore the current menus before your visit.')] },
        ],
      }),
      brandFlourish(),
    ])

  const pages = [stay, dining]
  await fs.writeFile('work/cms-demos/pages.json', JSON.stringify(pages, null, 2) + '\n')
  await fs.writeFile('work/cms-demos/pages.ndjson', pages.map((doc) => JSON.stringify(doc)).join('\n') + '\n')
  console.log(JSON.stringify(pages.map((doc) => ({id: doc._id, path: `/${doc.slug.current}`, sections: doc.sections.length, noIndex: doc.seo.noIndex}))))
  if (!process.argv.includes('--publish')) return

  const client = getClient()
  const existing = await client.fetch(`*[_type == "page" && (_id in $ids || (coalesce(section, "root") == "root" && slug.current in $slugs))]{_id}`, {
    ids: pages.flatMap(({_id}) => [_id, `drafts.${_id}`]), slugs: pages.map(({slug}) => slug.current),
  })
  if (existing.length) throw new Error('One of the demo pages already exists; refusing to overwrite it.')
  const result = await pages.reduce((transaction, doc) => transaction.create(doc), client.transaction()).commit()
  await fs.writeFile('work/cms-demos/creation-result.json', JSON.stringify({transactionId: result.transactionId, documentIds: pages.map(({_id}) => _id)}, null, 2) + '\n')
  console.log('Created both pages in the development dataset.')
}

main().catch((error) => { console.error(`Demo creation failed: ${error.message}`); process.exitCode = 1 })
