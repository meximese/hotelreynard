import assert from 'node:assert/strict'
import {test} from 'node:test'
import {evaluate, parse} from 'groq-js'
import {pageSectionsProjection} from '../../site/src/lib/content/projections'
import {assets, documents} from '../src/seed/siteScaffold.json'

test('the development scaffold is self-contained apart from retained media', () => {
  const ids = new Set(documents.map((doc) => doc._id))
  assert.equal(ids.size, documents.length)
  assert.ok(documents.every((doc) => !doc._id.startsWith('drafts.')))
  assert.equal(documents.find((doc) => doc._id === 'homeSettings')?.homePage?._ref, 'homePage')
  assert.ok(ids.has('page-demo-stay-and-dine') && ids.has('page-demo-around-the-table'))
  const settings = documents.find((doc) => doc._id === 'siteSettings')
  assert.ok(settings && !('navigation' in settings))
  assert.equal(assets.filter((id) => id.startsWith('image-')).length, 19)
  assert.equal(assets.filter((id) => id.startsWith('file-')).length, 1)

  function check(value: unknown) {
    if (!value || typeof value !== 'object') return
    assert.ok(!('_sanityAsset' in value))
    if ('_ref' in value) {
      const id = String(value._ref)
      assert.ok(ids.has(id) || assets.includes(id), `Unresolved reference ${id}`)
    }
    Object.values(value).forEach(check)
  }
  check(documents)
})

test('both menus resolve all eight reusable sections through the site projection', async () => {
  const query = parse(`*[_id == $id][0]{${pageSectionsProjection}}`)
  const used = new Set<string>()
  for (const [meal, count] of [['Dinner', 25], ['Lunch', 18]] as const) {
    const params = {id: `menu-${meal.toLowerCase()}`}
    const result = await evaluate(query, {dataset: documents, params})
    const {sections} = await result.get()
    assert.equal(sections.length, 1)
    assert.equal(sections[0]._type, 'flowColumns')
    assert.equal(sections[0].blocks.length, 4)
    let items = 0
    for (const block of sections[0].blocks) {
      const source = documents.find((doc) => doc._id === block._sourceId)
      assert.equal(source?._type, 'reusableSection')
      assert.ok(source?.cmsName?.startsWith(`Menu - ${meal} - `))
      assert.equal(block._type, 'menuSection')
      used.add(block._sourceId)
      items += block.items.length
    }
    assert.equal(items, count)
  }
  assert.equal(used.size, 8)
})
