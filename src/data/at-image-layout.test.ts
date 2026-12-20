import { test } from 'node:test';
import assert from 'node:assert/strict';
import sampled from './at-image-colours.json';
import { nextStillIndex } from './projects';
import { colourFlow, colourGroup, colourThumbnails, imageColour } from './at-image-layout';
const images = Object.keys(sampled).map(src => ({ src, width: 1600, height: 900 }));
test('warm-to-cool bands stay ordered and neutral/dark groups stay at the end', () => {
  const ordered = colourFlow(images, x => x);
  assert.equal(ordered.length, images.length);
  assert.equal(new Set(ordered.map(x => x.src)).size, images.length);
  const groups = ordered.map(colourGroup);
  assert.deepEqual(groups, [...groups].sort((a,b) => a-b));
  assert.ok(groups.includes(9) && groups.includes(10));
});
test('available portrait and landscape images alternate within the same colour band', () => {
  const src = images[0]!.src;
  const mixed = [0,1,2,3].map(i => ({ src, width: i < 2 ? 600 : 1000, height: i < 2 ? 1000 : 600 }));
  const ordered = colourFlow(mixed,x=>x);
  for (let i=1;i<ordered.length;i++) assert.notEqual(ordered[i]!.width < ordered[i]!.height,ordered[i-1]!.width < ordered[i-1]!.height);
});
test('project galleries pin the cover first and colour-sort only the remaining pictures', () => {
  const original = [...images].reverse(); const before = [...original];
  const gallery = colourThumbnails(original);
  assert.equal(gallery[0]?.item, original[0]);
  assert.deepEqual(gallery.slice(1).map(entry => entry.item), colourFlow(original.slice(1), x => x));
  assert.deepEqual(gallery.map(entry => entry.index), gallery.map((_, index) => index));
  assert.deepEqual(original, before);
});
test('successive taps follow displayed thumbnails and wrap to the cover', () => {
  const gallery = colourThumbnails(images.slice(0, 9));
  let active = 0;
  for (const entry of gallery) {
    assert.equal(gallery[active]?.item.src, entry.item.src);
    active = nextStillIndex(active, gallery.length);
  }
  assert.equal(active, 0);
  assert.deepEqual(colourThumbnails([]), []);
  assert.equal(nextStillIndex(0, 1), 0);
});
test('all sampled images have a real dominant-colour loading background', () => {
  for (const image of images) assert.match(imageColour(image).colour,/^#[0-9a-f]{6}$/);
});
test('near-identical neighbours are separated when a different image exists in the same hue band', () => {
  const pair = images.flatMap(a => images.filter(b => colourGroup(a) === colourGroup(b) && Math.hypot(imageColour(a).r-imageColour(b).r, imageColour(a).g-imageColour(b).g, imageColour(a).b-imageColour(b).b) > 50).map(b => [a,b] as const))[0];
  assert.ok(pair);
  const ordered = colourFlow([pair[0],pair[0],pair[1],pair[1]],x=>x);
  for (let i=1;i<ordered.length;i++) assert.notEqual(ordered[i]!.src,ordered[i-1]!.src);
});
