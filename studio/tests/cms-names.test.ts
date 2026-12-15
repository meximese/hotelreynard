import assert from 'node:assert/strict'
import {test} from 'node:test'
import type {PreviewConfig} from 'sanity'
import migration from '../migrations/cms-names'
import {schemaTypes} from '../src/schemaTypes'
import {internalLinkTargetTypes} from '../src/schemaTypes/objects/shared/linkFields'
import layoutRow from '../src/schemaTypes/objects/layoutRow'

function schema(name: string) {
  const type = schemaTypes.find((entry) => entry.name === name)
  assert.ok(type && 'fields' in type && 'preview' in type, name)
  const {fields, preview, title} = type
  assert.ok(fields && preview)
  return {fields, preview, title}
}

function preview({select, prepare}: PreviewConfig, data: Record<string, string>) {
  assert.ok(select && prepare)
  return prepare(Object.fromEntries(Object.entries(select).map(([key, path]) => [key, data[path]])))
}

test('each link target has a separate optional CMS name and a public title', () => {
  for (const {type} of internalLinkTargetTypes) {
    const entry = schema(type)
    const field = entry.fields.find(({name}) => name === 'cmsName')
    assert.equal(field?.title, 'CMS Name', type)
    assert.ok(field && !('validation' in field && field.validation))
    assert.ok(entry.fields.some(({name}) => name === 'title'))
    const display = (data: Record<string, string>) => preview(entry.preview, data).title
    assert.equal(display({cmsName: 'Staff', title: 'Public'}), 'Staff')
    assert.equal(display({cmsName: ' ', title: 'Public'}), 'Public')
    assert.equal(display({'slug.current': 'some-url'}), entry.title)
  }
})

test('editor-only objects use the type label when unnamed', () => {
  const columns = layoutRow.fields.find(({name}) => name === 'columns')
  assert.ok(columns && 'of' in columns && columns.of)
  const column = columns.of[0]
  assert.ok('preview' in column && column.preview)
  for (const entry of [
    {title: column.title, preview: column.preview},
    schema('sectionArtwork'),
    schema('reusableSection'),
  ]) {
    assert.equal(preview(entry.preview, {cmsName: 'Staff'}).title, 'Staff')
    assert.equal(preview(entry.preview, {}).title, entry.title)
  }
})

test('reference previews preserve link text and identify the destination by CMS name', () => {
  const data = {
    linkType: 'internal',
    'reference._type': 'artworkPage',
    'reference.cmsName': 'Staff',
    'reference.title': 'Public',
  }
  for (const name of ['link', 'button', 'navigationLink']) {
    const config = schema(name).preview
    const labeled = preview(config, {...data, label: 'Explore'})
    assert.equal(labeled.title, 'Explore')
    assert.match(labeled.subtitle || '', /Staff$/)
    if (name !== 'navigationLink') {
      assert.equal(preview(config, data).title, 'Staff')
      assert.equal(preview(config, {...data, 'reference.cmsName': ''}).title, 'Public')
      assert.equal(
        preview(config, {linkType: 'internal', 'reference._type': 'artworkPage'}).title,
        'Artists page',
      )
    }
  }
  const choice = schema('homeSettings').preview
  assert.equal(
    preview(choice, {'homePage.cmsName': 'Winter', 'homePage.title': 'Home'}).subtitle,
    'Winter',
  )
})

test('migration only renames editor fields and preserves existing CMS names', () => {
  const migrate = migration.migrate.object
  for (const _type of ['homePage', 'layoutColumn', 'sectionArtwork', 'reusableSection']) {
    const field = _type === 'homePage' ? 'editorName' : 'title'
    const data = {_type, title: 'Public', [field]: 'Staff'}
    assert.deepEqual(migrate(data), [
      {path: ['cmsName'], op: {type: 'setIfMissing', value: 'Staff'}},
      {path: [field], op: {type: 'unset'}},
    ])
    assert.equal(migrate({...data, cmsName: 'New name'}), undefined)
    assert.equal(migrate({_type, cmsName: 'Staff'}), undefined)
  }
  for (const {type} of internalLinkTargetTypes) {
    assert.equal(migrate({_type: type, title: 'Public'}), undefined)
  }
})
