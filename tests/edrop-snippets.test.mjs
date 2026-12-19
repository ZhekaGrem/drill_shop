// Плеєр сніпетів на /yedrop: один <audio>, грає щонайбільше один альбом.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { IDLE_SNIPPET, isSnippetPlaying, snippetAction } from '../src/widgets/EDrop/snippet-state.ts';

test('a tap on an idle cover loads and plays its snippet', () => {
  assert.equal(snippetAction(IDLE_SNIPPET, '/yedrop/snippet-1.mp3'), 'switch');
});

test('a tap on the playing cover pauses it, another tap resumes it', () => {
  const playing = { src: '/yedrop/snippet-1.mp3', playing: true };
  assert.equal(snippetAction(playing, '/yedrop/snippet-1.mp3'), 'pause');
  assert.equal(snippetAction({ ...playing, playing: false }, '/yedrop/snippet-1.mp3'), 'play');
});

test('a tap on another cover switches the player, so only one snippet plays', () => {
  const playing = { src: '/yedrop/snippet-1.mp3', playing: true };
  assert.equal(snippetAction(playing, '/yedrop/snippet-2.mp3'), 'switch');
  assert.equal(isSnippetPlaying(playing, '/yedrop/snippet-1.mp3'), true);
  assert.equal(isSnippetPlaying(playing, '/yedrop/snippet-2.mp3'), false);
});
