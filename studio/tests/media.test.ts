import assert from 'node:assert/strict'
import {test} from 'node:test'
import gallery from '../src/schemaTypes/objects/galleryBlock'
import hero from '../src/schemaTypes/objects/heroBlock'
import block from '../src/schemaTypes/objects/imageBlock'
import split from '../src/schemaTypes/objects/imageTextBlock'
import media, {requireMedia} from '../src/schemaTypes/objects/sectionMedia'

test('the same media fields are available in heroes, media blocks, split blocks and galleries', () => {
  for (const type of [hero, block, split]) {
    assert.equal(type.fields.find(({name}) => name === 'media')?.type, media.name)
  }
  const items = gallery.fields.find(({name}) => name === 'images')
  assert.ok(items && 'of' in items && items.of)
  const item = items.of[0]
  assert.ok('fields' in item && item.fields)
  assert.deepEqual(item.fields.slice(0, media.fields.length), media.fields)
  assert.ok(item.validation)
  const mediaField = block.fields.find(({name}) => name === 'media')
  assert.ok(mediaField && 'validation' in mediaField && mediaField.validation)
})

test('required media accepts an image, a video, or both, and rejects empty settings', () => {
  const image = {asset: {_ref: 'image-photo-800x600-jpg'}}
  const video = {asset: {_ref: 'file-clip-mp4'}}
  assert.equal(requireMedia({image}), true)
  assert.equal(requireMedia({video}), true)
  assert.equal(requireMedia({image, video}), true)
  assert.equal(requireMedia({image: {}, video: {}}), 'Add an image or video.')
  assert.equal(requireMedia(undefined), 'Add an image or video.')
})
