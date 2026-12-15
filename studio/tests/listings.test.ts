import assert from 'node:assert/strict'
import {test} from 'node:test'
import artist from '../src/schemaTypes/documents/artist'
import artworkPage from '../src/schemaTypes/documents/artworkPage'
import menu from '../src/schemaTypes/documents/menu'
import restaurantPage from '../src/schemaTypes/documents/restaurantPage'
import offer from '../src/schemaTypes/documents/offer'
import offersPage from '../src/schemaTypes/documents/offersPage'
import room from '../src/schemaTypes/documents/room'
import roomsPage from '../src/schemaTypes/documents/roomsPage'
import artistFeed from '../src/schemaTypes/objects/artistFeedBlock'
import menuSection from '../src/schemaTypes/objects/menuSection'
import menuFeed from '../src/schemaTypes/objects/menuFeedBlock'
import offerFeed from '../src/schemaTypes/objects/offerFeedBlock'
import roomFeed from '../src/schemaTypes/objects/roomFeedBlock'
import {
  columnSectionMembers,
  sectionMembers,
} from '../src/schemaTypes/objects/shared/sectionMembers'

test('listing and overview editors separate details, content and SEO', () => {
  for (const schema of [artist, artworkPage, menu, restaurantPage, offer, offersPage, room, roomsPage]) {
    const tabs = schema.groups?.filter((tab) => !('hidden' in tab && tab.hidden))
    assert.deepEqual(
      tabs?.map(({title}) => title),
      ['Details', 'Content', 'SEO'],
    )
    assert.equal(tabs?.find((tab) => tab.default)?.name, 'details')
    const field = (key: string) => schema.fields.find(({name}) => name === key)
    assert.equal(field('cmsName')?.group, 'details')
    const cmsName = field('cmsName')
    assert.ok(cmsName && !('validation' in cmsName && cmsName.validation))
    assert.equal(field('title')?.group, 'details')
    assert.equal(field('seo')?.group, 'seo')
    assert.equal(field('sections')?.type, 'pageSection')
    const content = schema.fields.filter(({group}) => group === 'content').map(({name}) => name)
    if (schema.name.endsWith('Page')) {
      assert.deepEqual(content, ['hero', 'pageIntro', 'sections'])
    } else {
      assert.equal(field('slug')?.group, 'details')
      const title = field('title')
      assert.ok(title && 'validation' in title && title.validation)
      assert.deepEqual(content, ['summary', 'heroImage', 'sections'])
      assert.equal(field('body'), undefined)
    }
  }
})

test('menu sections are available alongside regular content and keep the menu item editor', () => {
  assert.ok(sectionMembers.some(({type}) => type === menuSection.name))
  const items = menuSection.fields.find(({name}) => name === 'items')
  assert.ok(items && 'of' in items && items.of)
  assert.deepEqual(items.of.map(({type}) => type), ['menuItem'])
  assert.ok(items.validation)
})

test('curated feeds only pick matching documents and stay outside layout columns', () => {
  for (const [feed, type] of [
    [artistFeed, 'artist'],
    [menuFeed, 'menu'],
    [offerFeed, 'offer'],
    [roomFeed, 'room'],
  ] as const) {
    assert.ok(sectionMembers.some((member) => member.type === feed.name))
    assert.ok(!columnSectionMembers.some((member) => member.type === feed.name))
    const field = feed.fields.find(({name}) => name === `${type}s`)
    assert.ok(field && 'of' in field && field.of)
    assert.equal(field.of.length, 1)
    const reference = field.of[0]
    assert.ok(reference.type === 'reference' && 'to' in reference)
    assert.deepEqual(reference.to, [{type}])
  }
})
