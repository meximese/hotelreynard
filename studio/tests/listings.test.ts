import assert from 'node:assert/strict'
import {test} from 'node:test'
import artist from '../src/schemaTypes/documents/artist'
import artworkPage from '../src/schemaTypes/documents/artworkPage'
import offer from '../src/schemaTypes/documents/offer'
import offersPage from '../src/schemaTypes/documents/offersPage'
import room from '../src/schemaTypes/documents/room'
import roomsPage from '../src/schemaTypes/documents/roomsPage'
import artistFeed from '../src/schemaTypes/objects/artistFeedBlock'
import offerFeed from '../src/schemaTypes/objects/offerFeedBlock'
import roomFeed from '../src/schemaTypes/objects/roomFeedBlock'
import {
  columnSectionMembers,
  sectionMembers,
} from '../src/schemaTypes/objects/shared/sectionMembers'

test('listing and overview editors separate details, content and SEO', () => {
  for (const schema of [artist, artworkPage, offer, offersPage, room, roomsPage]) {
    const tabs = schema.groups?.filter(({hidden}) => !hidden)
    assert.deepEqual(
      tabs?.map(({title}) => title),
      ['Details', 'Content', 'SEO'],
    )
    assert.equal(tabs?.find((tab) => tab.default)?.name, 'details')
    const field = (key: string) => schema.fields.find(({name}) => name === key)
    assert.equal(field('cmsName')?.group, 'details')
    assert.equal(field('cmsName')?.validation, undefined)
    assert.equal(field('title')?.group, 'details')
    assert.equal(field('seo')?.group, 'seo')
    assert.equal(field('sections')?.type, 'pageSection')
    const content = schema.fields.filter(({group}) => group === 'content').map(({name}) => name)
    if (schema.name.endsWith('Page')) {
      assert.deepEqual(content, ['hero', 'pageIntro', 'sections'])
    } else {
      assert.equal(field('slug')?.group, 'details')
      assert.ok(field('title')?.validation)
      assert.deepEqual(content, ['summary', 'heroImage', 'sections'])
      assert.equal(field('body'), undefined)
    }
  }
})

test('curated feeds only pick matching documents and stay outside layout columns', () => {
  for (const [feed, type] of [
    [artistFeed, 'artist'],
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
