import assert from 'node:assert/strict'
import {test} from 'node:test'
import event from '../src/schemaTypes/documents/event'

test('events separate metadata, page content and SEO into three tabs', () => {
  const tabs = event.groups?.filter((tab) => !('hidden' in tab && tab.hidden))
  assert.deepEqual(tabs?.map(({title}) => title), ['Details', 'Content', 'SEO'])
  assert.equal(tabs?.find((tab) => tab.default)?.name, 'details')

  const fieldsIn = (tab: string) =>
    event.fields.filter(({group}) => group === tab).map(({name}) => name)
  assert.deepEqual(fieldsIn('details'), [
    'cmsName',
    'title',
    'slug',
    'startDateTime',
    'endDateTime',
    'eventType',
    'venueType',
    'status',
    'featured',
  ])
  assert.deepEqual(fieldsIn('content'), ['summary', 'heroImage', 'sections'])
  assert.deepEqual(fieldsIn('seo'), ['seo'])

  const field = (key: string) => event.fields.find(({name}) => name === key)
  const title = field('title')
  assert.ok(title && 'validation' in title && title.validation)
  assert.equal(field('summary')?.title, 'Short description')
  assert.equal(field('sections')?.type, 'pageSection')
  assert.equal(field('body'), undefined)
  assert.equal(field('callsToAction'), undefined)
})
