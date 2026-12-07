import fs from 'node:fs/promises'
import {isDeepStrictEqual} from 'node:util'
import {createClient} from '@sanity/client'
import {spawnSync} from 'node:child_process'
import {gridSpacingOptions} from '../../shared/content-layout.ts'
import {columnSectionMembers} from '../../studio/src/schemaTypes/objects/shared/sectionMembers.ts'

// node --import tsx work/cms-demos/create-pages.mjs [--publish | --regenerate | --verify]
// Prepare first. --publish creates; --regenerate replaces only these two demo pages
// and any existing drafts. Both write modes validate against the current Studio schema.
const demoIds = ['page-demo-stay-and-dine', 'page-demo-around-the-table']
const outputDirectory = 'work/cms-demos'

async function validatePages() {
  const result = spawnSync('npm', ['exec', '--', 'sanity', 'documents', 'validate',
    '--file', '../work/cms-demos/pages.ndjson', '--yes', '--format', 'ndjson'], {
    cwd: 'studio', encoding: 'utf8', maxBuffer: 4 * 1024 * 1024,
  })
  if (result.status !== 0) throw new Error('Sanity document validation failed. No pages were written.')
  const findings = result.stdout.trim().split('\n').filter(Boolean).map((line) => JSON.parse(line))
  await fs.writeFile(`${outputDirectory}/validation.json`, JSON.stringify(findings, null, 2) + '\n')
  if (findings.some((finding) => finding.markers?.length)) {
    console.log(JSON.stringify(findings))
    throw new Error('Generated pages have schema findings. No pages were written.')
  }
  console.log('Both generated pages passed Studio document validation without warnings.')
}

async function verifyPages(client, expected) {
  const ids = expected.flatMap(({_id}) => [_id, `drafts.${_id}`])
  const current = await client.getDocuments(ids)
  for (const [index, actual] of current.entries()) {
    if (!actual && ids[index].startsWith('drafts.')) continue
    if (!actual) throw new Error(`Missing demo page: ${ids[index]}`)
    const {_createdAt, _updatedAt, _rev, _system, ...content} = actual
    const page = expected.find(({_id}) => _id === actual._id.replace(/^drafts\./, ''))
    if (!isDeepStrictEqual({...page, _id: actual._id}, content)) {
      throw new Error(`Saved content differs from the prepared page: ${actual._id}`)
    }
  }
  console.log('Verified published pages and any drafts match the generated content exactly.')
}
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
    await verifyPages(getClient(), expected)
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
  // Use the editor's 0–8 slider positions, never its obsolete spacing presets.
  const spacingLevel = (sides) => Object.fromEntries(Object.entries(sides).map(([side, level]) => {
    const option = Number.isInteger(level) && gridSpacingOptions[level]
    if (!option) throw new Error(`Invalid spacing level: ${level}`)
    return [side, option.value]
  }))
  const spacing = (base = {}, tablet, desktop) => ({
    _type: 'sectionSpacing', base: spacingLevel(base),
    ...(tablet && {tablet: spacingLevel(tablet)}), ...(desktop && {desktop: spacingLevel(desktop)}),
  })
  const section = (_type, fields) => ({_key: key(), _type, ...(_type !== 'layoutRow' && {textAlign: 'left'}), ...fields})
  const text = (eyebrow, title, paragraphs, fields = {}) => section('richTextBlock', {
    eyebrow, title, content: paragraphs.map((value) => block(value)), ...fields,
  })
  const image = (index, alt, fields = {}) => section('imageBlock', {
    imageWidth: 'full', blockAlign: 'center', media: photo(index, alt), ...fields,
  })
  const columnTypes = new Set(columnSectionMembers.map(({type}) => type))
  const column = (title, content, verticalAlign = 'center') => ({
    _key: key(), _type: 'layoutColumn', title, verticalAlign,
    content: content.map((item) => {
      if (!columnTypes.has(item._type)) throw new Error(`Unsupported column block: ${item._type}`)
      // These controls are hidden in columns and must not be emitted there.
      const {contentWidth, imageWidth, blockAlign, ...block} = item
      return block
    }),
  })
  const row = (layout, columns, fields = {}) => section('layoutRow', {
    layout, columns, gap: 'lg', contentWidth: 'document', ...fields,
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
    spacing: spacing({top: 2, bottom: 2}, {top: 3, bottom: 3}, {top: 4, bottom: 4}),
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
      ], {anchor: 'settle-in', reverseOnMobile: true, spacing: spacing({bottom: 2}, undefined, {bottom: 4})}),
      text('Your time, your pace', 'The best plan is a loose one.', [
        'There is room here for a little of everything: a book you have been meaning to finish, a walk with no particular destination, and a table worth lingering over. Pick a few favorites. Leave the rest open.',
      ], {contentWidth: 'narrow', textAlign: 'center'}),
      row('thirds', [
        column('01 · Arrive', [text('01 / Arrive', 'Make yourself at home.', ['Unpack a little. Get comfortable. Trade the journey for a quiet moment in your room.'])], 'top'),
        column('02 · Explore', [text('02 / Explore', 'Follow your curiosity.', ['Head out for a walk, find something unexpected, and take the long way back. The afternoon is yours.'])], 'top'),
        column('03 · Gather', [text('03 / Gather', 'Save room for dinner.', ['Meet downstairs, order something to share, and settle into the good part of the evening.'])], 'top'),
      ], {anchor: 'your-weekend', contentWidth: 'full'}),
      image(2, 'The restaurant dining room at Hotel Reynard, with wood tables and tall windows', {
        contentWidth: 'bleed', anchor: 'downstairs', spacing: spacing({bottom: 0}),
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
      ], {spacing: spacing({top: 2, bottom: 2}, undefined, {top: 4, bottom: 4})}),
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
      ], {anchor: 'menus', contentWidth: 'full'}),
      text('An open invitation', 'The occasion can be as simple as getting together.', [
        'A birthday. A reunion. A long-overdue dinner with friends. You do not need a grand reason to gather the people you love around a table.',
      ], {contentWidth: 'narrow', textAlign: 'center'}),
      row('33-66', [
        column('A room for the night', [image(10, 'A cozy guest-room sitting area with an orange sofa', {
          spacing: spacing({bottom: 1, left: 1}),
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

  const pages = JSON.parse(JSON.stringify([stay, dining]))
  await fs.writeFile('work/cms-demos/pages.json', JSON.stringify(pages, null, 2) + '\n')
  await fs.writeFile('work/cms-demos/pages.ndjson', pages.map((doc) => JSON.stringify(doc)).join('\n') + '\n')
  console.log(JSON.stringify(pages.map((doc) => ({id: doc._id, path: `/${doc.slug.current}`, sections: doc.sections.length, noIndex: doc.seo.noIndex}))))
  const regenerate = process.argv.includes('--regenerate')
  if (!process.argv.includes('--publish') && !regenerate && !process.argv.includes('--validate')) return

  await validatePages()
  if (process.argv.includes('--validate')) return

  const client = getClient()
  if (pages.length !== demoIds.length || pages.some(({_id}) => !demoIds.includes(_id))) throw new Error('Unexpected demo document IDs.')
  const existing = await client.fetch(`*[_id in $ids || (_type == "page" && coalesce(section, "root") == "root" && slug.current in $slugs)]{_id,_type}`, {
    ids: pages.flatMap(({_id}) => [_id, `drafts.${_id}`]), slugs: pages.map(({slug}) => slug.current),
  })
  if (existing.some((doc) => doc._type !== 'page' || !demoIds.includes(doc._id.replace(/^drafts\./, '')))) {
    throw new Error('A demo URL or ID is owned by another document; refusing to overwrite it.')
  }
  if (existing.length && !regenerate) throw new Error('Demo pages already exist; use --regenerate to replace them.')
  let transaction = client.transaction()
  const documentIds = []
  for (const page of pages) {
    transaction = regenerate ? transaction.createOrReplace(page) : transaction.create(page)
    documentIds.push(page._id)
    const draftId = `drafts.${page._id}`
    if (regenerate && existing.some(({_id}) => _id === draftId)) {
      transaction = transaction.createOrReplace({...page, _id: draftId})
      documentIds.push(draftId)
    }
  }
  const result = await transaction.commit()
  await fs.writeFile('work/cms-demos/creation-result.json', JSON.stringify({transactionId: result.transactionId, dataset: 'development', documentIds}, null, 2) + '\n')
  await verifyPages(client, pages)
  console.log(`${regenerate ? 'Regenerated' : 'Created'} both pages in the development dataset.`)
}

main().catch((error) => { console.error(`Demo creation failed: ${error.message}`); process.exitCode = 1 })
