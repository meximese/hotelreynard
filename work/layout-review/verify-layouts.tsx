import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import sharp from 'sharp';
import {PageSections} from '../../site/src/components/page-sections';
import {MediaFigure} from '../../site/src/components/media-figure';
import {RoomCard} from '../../site/src/components/room-card';
import {OfferCard} from '../../site/src/components/offer-card';
import {ArtistCard} from '../../site/src/components/artist-card';
import {EventCard} from '../../site/src/components/event-card';
import {ImageGridCard} from '../../site/src/components/image-grid-card';
import type {PageSection, SanityImage} from '../../site/src/lib/content/types';

const photo: SanityImage = {
  _type: 'image',
  asset: {_type: 'reference', _ref: 'image-abcdef123456-900x1200-jpg'},
  alt: 'Daylight in a guest room',
  caption: 'A quiet corner of your own',
  credit: 'Sample project photography',
};
const render = (sections: PageSection[]) => renderToStaticMarkup(<PageSections sections={sections}/>);
assert.equal(renderToStaticMarkup(<MediaFigure/>), '');
assert.ok(!renderToStaticMarkup(<MediaFigure media={{...photo, caption: undefined, credit: undefined}}/>).includes('<figcaption'));
assert.ok(renderToStaticMarkup(<MediaFigure media={photo}/>).includes('<figcaption'));
assert.ok(renderToStaticMarkup(<MediaFigure media={{...photo, alt: ''}}/>).includes('alt=""'));

const film = renderToStaticMarkup(<MediaFigure media={{...photo, videoUrl: 'https://cdn.sanity.io/files/demo/production/clip.mp4'}}/>);
assert.match(film, /<video .*poster="https:\/\/cdn.sanity.io\/images\//);
assert.ok(!film.includes('<img'));
assert.ok(film.includes('<figcaption'));

const samples: Array<{id: string; section: PageSection}> = [];
for (const layout of ['imageLeft', 'imageRight', 'imageTop', 'imageBottom'] as const) {
  const section: PageSection = {
    _type: 'imageTextBlock', layout, textAlign: 'left', media: photo,
    title: 'Good company. A place of your own.', eyebrow: 'Together, here',
    body: 'A long lunch with friends. A weekend with your favourite people. An occasion that deserves a little more time.',
    callsToAction: [{linkType: 'relative', href: '/private-events', label: 'Plan a gathering'}],
  };
  const html = render([section]);
  assert.equal((html.match(/<h2/g) || []).length, 1);
  assert.ok(html.indexOf('split-feature__copy') < html.indexOf('<h2'));
  assert.ok(html.includes('href="/private-events"'));
  samples.push({id: layout, section});
}
for (const first of ['big', 'small'] as const) for (const second of ['big', 'small'] as const) {
  const section: PageSection = {_type: 'galleryBlock', displayMode: 'repeater', blockAlign: 'right', images: [{...photo, size: first}, {...photo, size: second}]};
  const html = render([section]);
  assert.equal((html.match(/<figure/g) || []).length, 2);
  assert.ok(html.includes(`data-mixed="${first !== second}"`));
  samples.push({id: first + '-' + second, section});
}
for (const blockAlign of ['left', 'center', 'right'] as const) {
  samples.push({id: 'single-' + blockAlign, section: {_type: 'galleryBlock', displayMode: 'repeater', blockAlign, images: [{...photo, size: 'small'}]}});
  samples.push({id: 'caption-' + blockAlign, section: {_type: 'imageBlock', title: 'Room to slow down.', media: photo, imageWidth: 'wide', blockAlign, textAlign: 'left', body: 'Soft light, thoughtful details, and a place to land after a day exploring the Gorge.'}});
}
{
  samples.push({id: 'grid', section: {_type: 'imageGridBlock', title: 'A sense of place.', cards: [
    {title: 'Made for mornings', media: photo, body: 'Soft light and a slower start. A room that makes it easy to settle into the day.'},
    {title: 'Thoughtfully chosen', media: photo, body: 'Warm textures and honest materials, brought together with care.'},
    {title: 'Your quiet corner', media: photo, body: 'A good book, a long conversation, or nothing in particular.'},
  ]}});
}
const gridHtml = render([samples.find(s => s.id === 'grid')!.section]);
assert.equal((gridHtml.match(/<article/g) || []).length, 3);
assert.ok(!gridHtml.includes('data-slot'));
const sharedCopy = {title: 'Card example', slug: {current: 'example'}, _id: 'example'};
const cards = [
  <RoomCard room={{...sharedCopy, _type: 'room', heroImage: photo, summary: 'Room description', highlights: ['King bed']}}/>,
  <ArtistCard artist={{...sharedCopy, _type: 'artist', heroImage: photo, summary: 'Artist description'}}/>,
  <EventCard event={{...sharedCopy, _type: 'event', heroImage: photo, summary: 'Event description'}}/>,
  <OfferCard offer={{...sharedCopy, _type: 'offer', heroImage: photo, summary: 'Offer description'}}/>,
  <ImageGridCard card={{title: 'Card example', media: photo, body: 'Image description', callsToAction: [{linkType: 'relative', href: '/rooms', label: 'Explore'}]}}/>,
];
for (const card of cards) {
  const markup = renderToStaticMarkup(card);
  assert.ok(markup.includes('class="card"'));
  assert.ok(markup.includes('class="card-image"'));
  assert.ok(markup.includes('class="card-stack"'));
  assert.ok(markup.includes('Card example'));
  assert.ok(markup.includes('<a '));
}
assert.ok(renderToStaticMarkup(cards[0]).includes('King bed'));
assert.ok(renderToStaticMarkup(cards[1]).includes('/artists/example'));
assert.ok(renderToStaticMarkup(cards[2]).includes('/events/example'));
assert.ok(renderToStaticMarkup(cards[3]).includes('/offers/example'));
for (const displayMode of ['grid', 'vertical', 'custom', 'stickyScroll'] as const) {
  const section: PageSection = {_type: 'galleryBlock', displayMode, images: [{...photo, layout: 'half'}, {...photo, layout: 'half'}]};
  assert.equal((render([section]).match(/<figcaption/g) || []).length, 2);
  samples.push({id: 'existing-' + displayMode, section});
}

let css = '';
for (const name of ['normalize', 'globals-base', 'globals-components', 'editorial-layouts', 'globals-utilities']) css += await fs.readFile('site/src/app/' + name + '.css', 'utf8');
const asset = 'data:image/webp;base64,' + (await sharp('assets/pexels-ahmetcotur-19075430.jpg').resize(900).webp({quality: 72}).toBuffer()).toString('base64');
const body = samples.map(({id, section}) => `<div id="${id}" style="padding-top:32px"><p style="margin-bottom:24px;color:var(--color-muted)">${id}</p>${render([section])}</div>`).join('');
const html = `<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width, initial-scale=1"><title>Reynard layout verification</title><style>${css}</style></head><body><main style="width:min(calc(100% - 32px),1000px);margin:auto">${body}</main></body></html>`
  .replace(/<img\b[^>]*>/g, tag => tag.replace(/\s(?:src|srcSet)="[^"]*"/g, '').replace('<img', `<img src="${asset}"`));
await fs.writeFile('site/public/__layout-review.html', html);
console.log('Passed: caption semantics, empty/decorative images, heading ownership, CTA links, all pair sizes, and three-card rendering.');
console.log('Prepared ' + samples.length + ' layout cases for browser verification using actual component markup and stylesheet files.');
