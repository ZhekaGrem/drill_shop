// Радіо Цибуля в тонкому футері: підпис «Зараз грає» і завантаження скрипта радіо
// (docs/superpowers/plans/2026-12-08-radio-bar.md).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  IDLE_CHANGE,
  createRadioStore,
  radioAnnouncement,
  radioLine,
} from '../src/features/radio/model/radio.ts';
import { createRadioLoader } from '../src/features/radio/model/loader.ts';
import { marqueeTiming } from '../src/shared/components/Marquee/marqueeTiming.ts';

const TRACK = {
  title: 'Bomberman',
  source: 'Нечуті пісні · Hearing Paralysis — Hearing Paralysis',
  kind: 'song',
  url: 'https://example.test/a.mp3',
};
const SONG = 'Bomberman · Нечуті пісні · Hearing Paralysis — Hearing Paralysis';

test('нічого ще не грало — запрошення увімкнути', () => {
  assert.deepEqual(IDLE_CHANGE, { playing: false, state: 'paused', track: null });
  // Коротко, щоб на телефоні влазило і не їздило без потреби
  assert.equal(radioLine(IDLE_CHANGE), 'Радіо Цибуля · натисни ▶');
});

test('читач екрана чує трек один раз, а не кожне підвантаження', () => {
  const playing = radioAnnouncement({ playing: true, state: 'playing', track: TRACK });
  assert.equal(playing, `Зараз грає: ${SONG}`);
  // Буферизація посеред треку і пауза не міняють оголошення — отже, не озвучуються
  assert.equal(radioAnnouncement({ playing: true, state: 'loading', track: TRACK }), playing);
  assert.equal(radioAnnouncement({ playing: false, state: 'paused', track: TRACK }), playing);
  assert.equal(radioAnnouncement(IDLE_CHANGE), '');
  assert.equal(
    radioAnnouncement({ playing: false, state: 'blocked', track: TRACK }),
    'Браузер не дав звук — натисни ▶ ще раз'
  );
  assert.equal(
    radioAnnouncement({ playing: false, state: 'error', track: null }),
    'Не вдалося увімкнути радіо — спробуй ще раз'
  );
});

// ── Натискання смуги ─────────────────────────────────────────────────────────
// Підставні плеєр і завантажувач: що викликали і коли скрипт «приходить»
const radioSpy = () => {
  const calls = [];
  return {
    calls,
    api: {
      play: () => calls.push('play'),
      toggle: () => calls.push('toggle'),
      shuffle: () => calls.push('shuffle'),
    },
  };
};
const storeEnv = () => {
  const env = { api: undefined, loads: 0, settle: null, emit: null };
  env.getApi = () => env.api;
  env.load = () => {
    env.loads += 1;
    return new Promise((resolve, reject) => {
      env.settle = { resolve, reject };
    });
  };
  env.listen = (fn) => {
    env.emit = fn;
  };
  return env;
};
const flush = () => new Promise((resolve) => setImmediate(resolve));

test('плеєр уже є — натискання йде в нього одразу', () => {
  const env = storeEnv();
  const spy = radioSpy();
  env.api = spy.api;
  const store = createRadioStore(env);
  store.command('toggle');
  store.command('shuffle');
  assert.deepEqual(spy.calls, ['toggle', 'shuffle']);
});

test('стан смуги — те, що каже плеєр', () => {
  const env = storeEnv();
  const store = createRadioStore(env);
  let notified = 0;
  store.subscribe(() => (notified += 1));
  const change = { playing: true, state: 'playing', track: TRACK };
  env.emit(change);
  assert.equal(store.getSnapshot(), change);
  assert.equal(notified, 1);
});

test('▶ до приходу скрипта: «Вмикаємо…», а коли скрипт прийшов — play(), не toggle()', async () => {
  const env = storeEnv();
  const spy = radioSpy();
  const store = createRadioStore(env);
  store.command('toggle');
  assert.deepEqual(store.getSnapshot(), { playing: true, state: 'loading', track: null });
  env.api = spy.api;
  env.settle.resolve(spy.api);
  await flush();
  assert.deepEqual(spy.calls, ['play']);
});

test('друге натискання, поки скрипт іде, скасовує перше — музика не вмикається', async () => {
  const env = storeEnv();
  const spy = radioSpy();
  const store = createRadioStore(env);
  store.command('toggle');
  store.command('toggle');
  assert.deepEqual(store.getSnapshot(), { playing: false, state: 'paused', track: null });
  assert.equal(env.loads, 1);
  env.settle.resolve(spy.api);
  await flush();
  assert.deepEqual(spy.calls, []);
});

test('«Зашафлити» до приходу скрипта — shuffle(), коли він прийде', async () => {
  const env = storeEnv();
  const spy = radioSpy();
  const store = createRadioStore(env);
  store.command('shuffle');
  env.settle.resolve(spy.api);
  await flush();
  assert.deepEqual(spy.calls, ['shuffle']);
});

test('скрипт не прийшов — «Не вдалося», і наступне ▶ пробує знову', async () => {
  const env = storeEnv();
  const store = createRadioStore(env);
  store.command('toggle');
  env.settle.reject(new Error('offline'));
  await flush();
  assert.equal(store.getSnapshot().state, 'error');
  store.command('toggle');
  assert.equal(env.loads, 2);
});

test('після збою плеєра ▶ бере інший трек: той самий зламаний файл упав би знову', () => {
  const env = storeEnv();
  const spy = radioSpy();
  env.api = spy.api;
  const store = createRadioStore(env);
  store.subscribe(() => undefined);
  env.emit({ playing: false, state: 'error', track: TRACK });
  store.command('toggle');
  assert.deepEqual(spy.calls, ['shuffle']);
});

test('рядок каже, що з треком зараз', () => {
  assert.equal(radioLine({ playing: true, state: 'loading', track: null }), 'Вмикаємо радіо…');
  assert.equal(radioLine({ playing: true, state: 'playing', track: TRACK }), `Зараз грає: ${SONG}`);
  assert.equal(radioLine({ playing: true, state: 'loading', track: TRACK }), `Вмикаємо: ${SONG}`);
  assert.equal(radioLine({ playing: false, state: 'paused', track: TRACK }), `На паузі: ${SONG}`);
});

test('браузер не дав звук або радіо не ввімкнулось — підказка, що робити', () => {
  assert.equal(
    radioLine({ playing: false, state: 'blocked', track: TRACK }),
    'Браузер не дав звук — натисни ▶ ще раз'
  );
  assert.equal(
    radioLine({ playing: false, state: 'error', track: null }),
    'Не вдалося увімкнути радіо — спробуй ще раз'
  );
});

// Підставний «браузер»: inject запамʼятовує, хто чекає на скрипт
const fakeEnv = () => {
  const env = { api: undefined, injected: [], pending: [] };
  env.getApi = () => env.api;
  env.inject = (src, done) => {
    env.injected.push(src);
    env.pending.push(done);
  };
  return env;
};
const API = { toggle() {}, shuffle() {} };

test('скрипт уже на сторінці — нічого не вставляємо', async () => {
  const env = fakeEnv();
  env.api = API;
  const load = createRadioLoader(env);
  assert.equal(await load(), API);
  assert.equal(env.injected.length, 0);
});

test('два виклики до завантаження — один <script>, API отримують обидва', async () => {
  const env = fakeEnv();
  const load = createRadioLoader(env);
  const a = load();
  const b = load();
  assert.deepEqual(env.injected, ['https://tsybulia.radio.fm/src/embed/radio.js']);
  env.api = API;
  env.pending[0](true);
  assert.equal(await a, API);
  assert.equal(await b, API);
});

test('скрипт не завантажився — помилка, а наступна спроба вставляє його знову', async () => {
  const env = fakeEnv();
  const load = createRadioLoader(env);
  const first = load();
  env.pending[0](false);
  await assert.rejects(first);
  const second = load();
  assert.equal(env.injected.length, 2);
  env.api = API;
  env.pending[1](true);
  assert.equal(await second, API);
});

test('скрипт завантажився, а API нема — теж помилка', async () => {
  const env = fakeEnv();
  const load = createRadioLoader(env);
  const first = load();
  env.pending[0](true);
  await assert.rejects(first);
});

// ── Бігучий рядок ─────────────────────────────────────────────────────────────
test('рядок, що влазить, стоїть на місці', () => {
  assert.equal(marqueeTiming(200, 240), null);
  assert.equal(marqueeTiming(240, 240), null);
});

test('рядок, що не влазить, їде на свою довжину плюс проміжок', () => {
  assert.notEqual(marqueeTiming(241, 240), null);
  // 352 + 48 проміжку = 400px; 40px/с, з них 12% циклу рядок стоїть на старті
  assert.deepEqual(marqueeTiming(352, 240), { shift: 400, seconds: 11.36 });
});
