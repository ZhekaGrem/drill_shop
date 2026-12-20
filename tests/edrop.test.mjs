// eDrop (/yedrop): контент релізу альбомів і чисті правила сторінки.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  EDROP,
  PLATFORMS,
  albumLinks,
  countdownTo,
  formatCountdown,
  formatReleaseDate,
  pickRandom,
} from '../src/shared/config/edrop.ts';

test('the drop has three albums with unique keys, covers under /yedrop/ and the TuneCore track lists', () => {
  assert.equal(EDROP.albums.length, 3);
  assert.equal(new Set(EDROP.albums.map((album) => album.key)).size, 3);
  for (const album of EDROP.albums) {
    assert.match(album.cover, /^\/yedrop\//);
    assert.match(album.snippet, /^\/yedrop\/.*\.mp3$/);
    assert.ok(album.title.length > 0);
    assert.equal(new Set(album.tracks).size, album.tracks.length, `${album.title}: duplicate track names`);
  }
  assert.deepEqual(
    EDROP.albums.map((album) => album.tracks.length),
    [56, 46, 35]
  );
  assert.equal(EDROP.albums[0].tracks[0], 'Вхід');
  assert.equal(EDROP.albums[1].tracks[31], 'Ніжно');
  assert.equal(EDROP.albums[2].tracks[34], 'Лайв на радіо');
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

test('the drop carries the small red note under the albums', () => {
  assert.equal(EDROP.note, 'Кожному, хто послухає, кріньч у подарунок');
});

test('the release date reads in Ukrainian', () => {
  assert.match(formatReleaseDate('2027-01-01'), /1 січня 2027/);
});

test('the countdown counts days and a clock down to 14:00 Kyiv time on release day, and stops at zero', () => {
  const release = new Date(EDROP.releaseAt);
  assert.equal(release.toISOString(), '2027-01-01T12:00:00.000Z');
  const left = countdownTo(release, new Date('2026-12-19T20:45:55+02:00'));
  assert.deepEqual(left, { days: 12, hours: 17, minutes: 14, seconds: 5 });
  assert.equal(formatCountdown(left), '12 дн · 17:14:05');
  assert.equal(formatCountdown({ days: 0, hours: 0, minutes: 9, seconds: 7 }), '00:09:07');
  assert.equal(countdownTo(release, new Date('2027-01-01T14:00:00+02:00')), null);
  assert.equal(countdownTo(release, new Date('2027-02-01T00:00:00+02:00')), null);
});
