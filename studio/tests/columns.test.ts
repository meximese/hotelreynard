import assert from 'node:assert/strict'
import {test} from 'node:test'
import flowColumns from '../src/schemaTypes/objects/flowColumns'
import layoutRow from '../src/schemaTypes/objects/layoutRow'
import pageSection from '../src/schemaTypes/objects/pageSection'
import {isInLayoutColumn} from '../src/schemaTypes/objects/shared/layoutFields'
import {sectionInsertMenu} from '../src/schemaTypes/objects/shared/sectionMembers'

test('manual and automatic columns are separate top-level layouts with shared controls', () => {
  const layouts = sectionInsertMenu.groups.find(({name}) => name === 'layout')
  for (const layout of [layoutRow, flowColumns]) {
    assert.ok(layouts?.of.includes(layout.name))
    assert.ok(pageSection.of.some(({type}) => type === layout.name))
  }
  for (const key of ['gap', 'spacing', 'contentWidth', 'artwork']) {
    const field = layoutRow.fields.find(({name}) => name === key)
    assert.ok(field)
    assert.deepEqual(flowColumns.fields.find(({name}) => name === key), field)
  }
  const field = (key: string) => flowColumns.fields.find(({name}) => name === key)
  assert.equal(field('columns'), undefined)
  const count = field('columnCount')
  assert.ok(count && 'initialValue' in count)
  assert.equal(count.initialValue, 2)
  const blocks = flowColumns.fields.find(({name}) => name === 'blocks')
  assert.ok(blocks && 'of' in blocks && blocks.of)
  const types: string[] = blocks.of.map(({type}) => type)
  for (const type of ['menuSection', 'richTextBlock', 'imageBlock', 'reference']) {
    assert.ok(types.includes(type))
  }
  assert.ok(!types.includes('layoutRow') && !types.includes('flowColumns'))
})

test('nested blocks fill their column in both layouts', () => {
  const path = ['sections', {_key: 'outer'}]
  assert.equal(isInLayoutColumn({path: [...path, 'contentWidth']}), false)
  for (const child of [['blocks'], ['columns', {_key: 'left'}, 'content']]) {
    assert.equal(isInLayoutColumn({path: [...path, ...child, {_key: 'inner'}, 'contentWidth']}), true)
  }
})
