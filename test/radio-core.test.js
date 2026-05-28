import assert from 'node:assert/strict';
import test from 'node:test';

import { RadioCore, DEFAULT_CHANNELS } from '../src/radio-core.js';

function installStorage(initial = {}) {
  const store = new Map(Object.entries(initial));
  globalThis.window = {
    localStorage: {
      getItem: (key) => store.get(key) ?? null,
      setItem: (key, value) => store.set(key, String(value)),
      removeItem: (key) => store.delete(key),
    },
  };
  return store;
}

function installAudio() {
  const instances = [];

  globalThis.Audio = class FakeAudio extends EventTarget {
    constructor() {
      super();
      this.preload = '';
      this._src = '';
      this._volume = 1;
      this.currentTime = 0;
      instances.push(this);
    }

    get src() { return this._src; }
    set src(value) { this._src = value; }

    get volume() { return this._volume; }
    set volume(value) {
      if (!Number.isFinite(value) || value < 0 || value > 1) {
        throw new RangeError('volume must be between 0 and 1');
      }
      this._volume = value;
    }

    async play() {}
    pause() {}
  };

  return instances;
}

test.afterEach(() => {
  delete globalThis.window;
  delete globalThis.Audio;
  delete globalThis.fetch;
});

test('constructor ignores malformed channel input', () => {
  installStorage();
  const core = new RadioCore({ channels: 'abc' });

  assert.equal(core.currentChannel.id, DEFAULT_CHANNELS[0].id);
  assert.equal(core.channels.length, DEFAULT_CHANNELS.length);
});

test('setChannels rejects invalid channel records and keeps the current list', () => {
  installStorage();
  const core = new RadioCore({
    channels: [
      { id: 'a', name: 'Station A', stream: 'https://example.com/a.mp3' },
    ],
  });

  assert.equal(core.setChannels([{ id: 'bad', name: 'Bad', stream: 'http://example.com/bad.mp3' }]), false);
  assert.deepEqual(core.channels, [
    { id: 'a', name: 'Station A', stream: 'https://example.com/a.mp3' },
  ]);
});

test('stored volume is finite and clamped before it touches Audio.volume', async () => {
  installStorage({ 'raya.volume': '2' });
  const audio = installAudio();
  const core = new RadioCore();

  assert.equal(core.volume, 1);
  await core.play('groovesalad');
  assert.equal(audio[0].volume, 1);
});

test('invalid stored volume falls back and is removed', async () => {
  const store = installStorage({ 'raya.volume': 'NaN' });
  const audio = installAudio();
  const core = new RadioCore();

  assert.equal(core.volume, 0.8);
  assert.equal(store.has('raya.volume'), false);
  await core.play('groovesalad');
  assert.equal(audio[0].volume, 0.8);
});

test('audio error events clear playing state and emit error', async () => {
  installStorage();
  const audio = installAudio();
  const core = new RadioCore({
    channels: [
      { id: 'a', name: 'Station A', stream: 'https://example.com/a.mp3' },
    ],
  });
  let errorDetail = null;
  core.addEventListener('error', (event) => { errorDetail = event.detail; });

  await core.play('a');
  audio[0].dispatchEvent(new Event('error'));

  assert.equal(core.isPlaying, false);
  assert.equal(core.isLoading, false);
  assert.equal(errorDetail.channel.id, 'a');
});

test('stale now-playing fetches cannot update a later station', async () => {
  installStorage();
  installAudio();

  let resolveFetch;
  globalThis.fetch = (_url, options) => new Promise((resolve, reject) => {
    resolveFetch = resolve;
    options?.signal?.addEventListener('abort', () => {
      const err = new Error('aborted');
      err.name = 'AbortError';
      reject(err);
    });
  });

  const core = new RadioCore({
    channels: [
      {
        id: 'one',
        name: 'One',
        stream: 'https://example.com/one.mp3',
        nowPlayingUrl: 'https://example.com/one.json',
      },
      { id: 'two', name: 'Two', stream: 'https://example.com/two.mp3' },
    ],
  });

  await core.play('one');
  await core.switchChannel('two');
  resolveFetch({
    ok: true,
    json: async () => ({
      now_playing: {
        song: {
          artist: 'Old Artist',
          title: 'Old Song',
          art: 'https://example.com/art.jpg',
        },
      },
    }),
  });
  await Promise.resolve();

  assert.equal(core.currentChannel.id, 'two');
  assert.equal(core.nowPlaying, null);
});
