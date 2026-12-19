// eDrop (/edrop): контент релізу альбомів і чисті правила сторінки.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  EDROP,
  PLATFORMS,
  albumLinks,
  formatReleaseDate,
  pickRandom,
} from '../src/shared/config/edrop.ts';

test('the drop has three albums with unique keys and covers under /edrop/', () => {
  assert.equal(EDROP.albums.length, 3);
  assert.equal(new Set(EDROP.albums.map((album) => album.key)).size, 3);
  for (const album of EDROP.albums) {
    assert.match(album.cover, /^\/edrop\//);
    assert.ok(album.title.length > 0);
  }
  assert.deepEqual(
    PLATFORMS.map((platform) => platform.id),
    ['youtubeMusic', 'spotify', 'appleMusic']
  );
});

test('album buttons follow the platform order and skip empty links', () => {
  const links = albumLinks({
    links: { appleMusic: 'https://music.apple.com/x', spotify: '  ', youtubeMusic: 'https://music.youtube.com/y' },
  });
  assert.deepEqual(
    links.map((link) => link.platform),
    ['youtubeMusic', 'appleMusic']
  );
  assert.equal(links[0].label, 'YouTube Music');
  assert.deepEqual(albumLinks({ links: {} }), []);
});

test('pickRandom gives distinct items, never more than available, and follows the injected rng', () => {
  const items = ['a', 'b', 'c', 'd'];
  const picked = pickRandom(items, 3, () => 0);
  assert.deepEqual(picked, ['a', 'b', 'c']);
  assert.deepEqual(pickRandom(items, 10, () => 0.99), ['d', 'c', 'b', 'a']);
  assert.deepEqual(pickRandom([], 3), []);
  assert.deepEqual(items, ['a', 'b', 'c', 'd']);
  const random = pickRandom(items, 3);
  assert.equal(new Set(random).size, 3);
});

test('the release date reads in Ukrainian', () => {
  assert.match(formatReleaseDate('2027-01-01'), /1 січня 2027/);
});
