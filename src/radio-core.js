// ===================================================================
// Raya Radio Core
// ===================================================================
// Class-based audio state machine. Each instance owns its own Audio
// element, channel list, and localStorage namespace. Extends
// EventTarget so the widget layer can just listen.
// ===================================================================

const FALLBACK_STORE = new Map();
const DEFAULT_VOLUME = 0.8;
const NOW_PLAYING_INTERVAL = 30000;

const DEFAULT_CHANNELS = [
  {
    id: 'kpab',
    name: 'KPAB.fm',
    shortLabel: 'KPAB',
    description: 'Brunswick pirate radio, live from the good pile.',
    stream: 'https://kpab.fm/radio.mp3',
    nowPlayingUrl: 'https://kpab.fm/api/nowplaying/1',
  },
  {
    id: 'groovesalad',
    name: 'Groove Salad',
    shortLabel: 'Groove Salad',
    description: 'Ambient and downtempo beats from SomaFM.',
    stream: 'https://ice2.somafm.com/groovesalad-128-mp3',
  },
  {
    id: 'beatblender',
    name: 'Beat Blender',
    shortLabel: 'Beat Blender',
    description: 'Late-night deep house and downtempo chill.',
    stream: 'https://ice2.somafm.com/beatblender-128-mp3',
  },
  {
    id: 'fluid',
    name: 'Fluid',
    shortLabel: 'Fluid',
    description: 'Instrumental hip-hop, future soul, and liquid trap.',
    stream: 'https://ice2.somafm.com/fluid-128-mp3',
  },
  {
    id: 'lush',
    name: 'Lush',
    shortLabel: 'Lush',
    description: 'Mellow vocals with an electronic lean.',
    stream: 'https://ice2.somafm.com/lush-128-mp3',
  },
  {
    id: 'dronezone',
    name: 'Drone Zone',
    shortLabel: 'Drone Zone',
    description: 'Atmospheric textures with minimal beats.',
    stream: 'https://ice2.somafm.com/dronezone-128-mp3',
  },
  {
    id: 'deepspaceone',
    name: 'Deep Space One',
    shortLabel: 'Deep Space',
    description: 'Deep ambient electronics for inner and outer space.',
    stream: 'https://ice2.somafm.com/deepspaceone-128-mp3',
  },
  {
    id: 'secretagent',
    name: 'Secret Agent',
    shortLabel: 'Secret Agent',
    description: 'Spy lounge + noir.',
    stream: 'https://ice2.somafm.com/secretagent-128-mp3',
  },
  {
    id: 'defcon',
    name: 'DEF CON Radio',
    shortLabel: 'DEF CON',
    description: 'Hacker conference energy.',
    stream: 'https://ice2.somafm.com/defcon-128-mp3',
  },
];

function hasStorage() {
  try {
    return typeof window !== 'undefined' && !!window.localStorage;
  } catch {
    return false;
  }
}

function getStored(key) {
  if (!key) return null;
  if (hasStorage()) {
    try { return window.localStorage.getItem(key); }
    catch { return FALLBACK_STORE.get(key) ?? null; }
  }
  return FALLBACK_STORE.get(key) ?? null;
}

function setStored(key, value) {
  if (!key) return;
  if (hasStorage()) {
    try {
      value === null
        ? window.localStorage.removeItem(key)
        : window.localStorage.setItem(key, value);
      return;
    } catch { /* fall through */ }
  }
  value === null ? FALLBACK_STORE.delete(key) : FALLBACK_STORE.set(key, value);
}

function clampVolume(value, fallback = DEFAULT_VOLUME) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(0, Math.min(1, n));
}

function normalizeHttpsUrl(value) {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  try {
    const url = new URL(trimmed);
    return url.protocol === 'https:' ? url.href : null;
  } catch {
    return null;
  }
}

function cleanText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function normalizeChannel(channel) {
  if (!channel || typeof channel !== 'object' || Array.isArray(channel)) return null;

  const id = cleanText(channel.id);
  const name = cleanText(channel.name);
  const stream = normalizeHttpsUrl(channel.stream);
  if (!id || !name || !stream) return null;

  const normalized = { id, name, stream };
  const shortLabel = cleanText(channel.shortLabel);
  const description = cleanText(channel.description);
  const nowPlayingUrl = normalizeHttpsUrl(channel.nowPlayingUrl);

  if (shortLabel) normalized.shortLabel = shortLabel;
  if (description) normalized.description = description;
  if (nowPlayingUrl) normalized.nowPlayingUrl = nowPlayingUrl;

  return normalized;
}

function normalizeChannels(list) {
  if (!Array.isArray(list)) return [];

  const seen = new Set();
  const channels = [];

  for (const item of list) {
    const channel = normalizeChannel(item);
    if (!channel || seen.has(channel.id)) continue;
    seen.add(channel.id);
    channels.push(channel);
  }

  return channels;
}

export { DEFAULT_CHANNELS };

export class RadioCore extends EventTarget {
  constructor({ channels, storagePrefix = 'raya', defaultVolume = DEFAULT_VOLUME, defaultChannel } = {}) {
    super();
    this._prefix = storagePrefix;
    const customChannels = normalizeChannels(channels);
    this._channels = customChannels.length ? customChannels : [...DEFAULT_CHANNELS];
    this._audio = null;
    this._playing = false;
    this._loading = false;
    this._nowPlaying = null;
    this._pollTimer = null;
    this._pollRun = 0;
    this._pollControllers = new Set();
    this._playRun = 0;

    // Restore persisted state
    const volumeKey = `${this._prefix}.volume`;
    const storedVolume = getStored(volumeKey);
    const parsedStoredVolume = storedVolume === null ? null : Number(storedVolume);
    if (storedVolume !== null && !Number.isFinite(parsedStoredVolume)) {
      setStored(volumeKey, null);
    }
    this._volume = storedVolume !== null && Number.isFinite(parsedStoredVolume)
      ? clampVolume(parsedStoredVolume)
      : clampVolume(defaultVolume);

    const storedChannel = getStored(`${this._prefix}.channel`);
    this._channelId = this._validId(storedChannel)
      || this._validId(defaultChannel)
      || this._channels[0].id;
  }

  // -------------------------------------------------------------------
  // Public getters
  // -------------------------------------------------------------------

  get channels() { return [...this._channels]; }
  get currentChannel() { return this._findChannel(this._channelId); }
  get isPlaying() { return this._playing; }
  get isLoading() { return this._loading; }
  get volume() { return this._volume; }
  get nowPlaying() { return this._nowPlaying; }

  // -------------------------------------------------------------------
  // Public methods
  // -------------------------------------------------------------------

  setChannels(list) {
    const channels = normalizeChannels(list);
    if (!channels.length) return false;
    this._channels = channels;
    if (!this._validId(this._channelId)) {
      this._channelId = this._channels[0].id;
      setStored(`${this._prefix}.channel`, this._channelId);
      this._emit('channelchange', { channel: this.currentChannel });
    }
    this._emit('channelsupdate', { channels: this.channels });
    return true;
  }

  setVolume(n) {
    this._volume = clampVolume(n, this._volume);
    if (this._audio) this._audio.volume = this._volume;
    setStored(`${this._prefix}.volume`, String(this._volume));
    this._emit('volumechange', { volume: this._volume });
  }

  async play(channelId) {
    const id = this._validId(channelId) || this._channelId;
    const channel = this._findChannel(id);
    if (!channel) return;
    const playRun = ++this._playRun;

    this._channelId = id;
    setStored(`${this._prefix}.channel`, id);
    this._loading = true;
    this._emit('loading', { channel });

    try {
      const audio = this._ensureAudio();
      if (audio.src !== channel.stream) {
        audio.src = channel.stream;
      }

      await audio.play();
      if (playRun !== this._playRun || this._channelId !== id) return;
      this._loading = false;
      this._playing = true;
      this._emit('play', { channel });
      this._startNowPlaying(channel);
    } catch (err) {
      if (playRun !== this._playRun || this._channelId !== id) return;
      this._loading = false;
      this._playing = false;
      this._stopNowPlaying();
      this._emit('error', { error: err, channel });
      throw err;
    }
  }

  pause() {
    this._playRun += 1;
    if (this._audio) {
      this._audio.pause();
      try { this._audio.currentTime = 0; }
      catch { /* Some streams do not expose a seekable timeline. */ }
    }
    this._loading = false;
    this._playing = false;
    this._stopNowPlaying();
    this._emit('pause', { channel: this.currentChannel });
  }

  async toggle(channelId) {
    this._playing || this._loading ? this.pause() : await this.play(channelId);
  }

  async switchChannel(channelId) {
    const id = this._validId(channelId);
    if (!id) return;
    const wasPlaying = this._playing;
    this._channelId = id;
    setStored(`${this._prefix}.channel`, id);
    this._emit('channelchange', { channel: this._findChannel(id) });
    if (wasPlaying) await this.play(id);
  }

  destroy() {
    this.pause();
    if (this._audio) {
      this._audio.removeEventListener('waiting', this._handleAudioWaiting);
      this._audio.removeEventListener('stalled', this._handleAudioWaiting);
      this._audio.removeEventListener('playing', this._handleAudioPlaying);
      this._audio.removeEventListener('error', this._handleAudioError);
      this._audio.removeEventListener('ended', this._handleAudioEnded);
      this._audio.src = '';
      this._audio = null;
    }
    this._stopNowPlaying();
  }

  // -------------------------------------------------------------------
  // Private
  // -------------------------------------------------------------------

  _ensureAudio() {
    if (!this._audio) {
      this._audio = new Audio();
      this._audio.preload = 'none';
      this._audio.volume = this._volume;
      this._handleAudioWaiting = () => {
        if (!this._playing && !this._loading) return;
        this._loading = true;
        this._emit('loading', { channel: this.currentChannel });
      };
      this._handleAudioPlaying = () => {
        if (!this._playing && !this._loading) return;
        const shouldEmit = this._playing && this._loading;
        this._loading = false;
        if (shouldEmit) this._emit('play', { channel: this.currentChannel });
      };
      this._handleAudioError = () => this._failPlayback(this._audio?.error || new Error('Audio stream error'));
      this._handleAudioEnded = () => this._failPlayback(new Error('Audio stream ended'));
      this._audio.addEventListener('waiting', this._handleAudioWaiting);
      this._audio.addEventListener('stalled', this._handleAudioWaiting);
      this._audio.addEventListener('playing', this._handleAudioPlaying);
      this._audio.addEventListener('error', this._handleAudioError);
      this._audio.addEventListener('ended', this._handleAudioEnded);
    }
    return this._audio;
  }

  _findChannel(id) {
    return this._channels.find(c => c.id === id) || this._channels[0];
  }

  _validId(id) {
    if (!id) return null;
    return this._channels.some(c => c.id === id) ? id : null;
  }

  _emit(name, detail = {}) {
    this.dispatchEvent(new CustomEvent(name, { detail }));
  }

  _failPlayback(error) {
    if (!this._playing && !this._loading) return;
    const channel = this.currentChannel;
    this._loading = false;
    this._playing = false;
    this._stopNowPlaying();
    this._emit('error', { error, channel });
  }

  _startNowPlaying(channel) {
    this._stopNowPlaying();
    if (!channel.nowPlayingUrl) {
      this._nowPlaying = null;
      return;
    }
    const pollRun = ++this._pollRun;
    const poll = async () => {
      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      if (controller) this._pollControllers.add(controller);
      try {
        const res = await fetch(channel.nowPlayingUrl, controller ? { signal: controller.signal } : undefined);
        if (!res.ok) return;
        const data = await res.json();
        if (pollRun !== this._pollRun || !this._playing || this._channelId !== channel.id) return;
        const np = data?.now_playing?.song;
        if (np) {
          const art = normalizeHttpsUrl(np.art);
          this._nowPlaying = {
            title: np.title || '',
            artist: np.artist || '',
            art,
          };
          this._emit('nowplaying', { nowPlaying: this._nowPlaying });
        }
      } catch (err) {
        if (err?.name === 'AbortError') return;
        // Silently skip — now-playing is a nice-to-have
      } finally {
        if (controller) this._pollControllers.delete(controller);
      }
    };
    poll();
    this._pollTimer = setInterval(poll, NOW_PLAYING_INTERVAL);
  }

  _stopNowPlaying() {
    this._pollRun += 1;
    if (this._pollTimer) {
      clearInterval(this._pollTimer);
      this._pollTimer = null;
    }
    for (const controller of this._pollControllers) {
      controller.abort();
    }
    this._pollControllers.clear();
    this._nowPlaying = null;
  }
}
