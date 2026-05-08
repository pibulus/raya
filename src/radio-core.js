// ===================================================================
// Raya Radio Core
// ===================================================================
// Class-based audio state machine. Each instance owns its own Audio
// element, channel list, and localStorage namespace. Extends
// EventTarget so the widget layer can just listen.
// ===================================================================

const FALLBACK_STORE = new Map();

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

export { DEFAULT_CHANNELS };

export class RadioCore extends EventTarget {
  constructor({ channels, storagePrefix = 'raya', defaultVolume = 0.8, defaultChannel } = {}) {
    super();
    this._prefix = storagePrefix;
    this._channels = channels?.length ? [...channels] : [...DEFAULT_CHANNELS];
    this._audio = null;
    this._playing = false;
    this._nowPlaying = null;
    this._pollTimer = null;

    // Restore persisted state
    const storedVolume = getStored(`${this._prefix}.volume`);
    this._volume = storedVolume !== null ? parseFloat(storedVolume) : defaultVolume;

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
  get volume() { return this._volume; }
  get nowPlaying() { return this._nowPlaying; }

  // -------------------------------------------------------------------
  // Public methods
  // -------------------------------------------------------------------

  setChannels(list) {
    if (!Array.isArray(list) || !list.length) return;
    this._channels = [...list];
    if (!this._validId(this._channelId)) {
      this._channelId = this._channels[0].id;
      setStored(`${this._prefix}.channel`, this._channelId);
      this._emit('channelchange', { channel: this.currentChannel });
    }
    this._emit('channelsupdate', { channels: this.channels });
  }

  setVolume(n) {
    const value = Number.isFinite(n) ? n : this._volume;
    this._volume = Math.max(0, Math.min(1, value));
    if (this._audio) this._audio.volume = this._volume;
    setStored(`${this._prefix}.volume`, String(this._volume));
    this._emit('volumechange', { volume: this._volume });
  }

  async play(channelId) {
    const id = this._validId(channelId) || this._channelId;
    const channel = this._findChannel(id);
    if (!channel) return;

    this._channelId = id;
    setStored(`${this._prefix}.channel`, id);

    const audio = this._ensureAudio();
    if (audio.src !== channel.stream) {
      audio.src = channel.stream;
    }

    try {
      await audio.play();
      this._playing = true;
      this._emit('play', { channel });
      this._startNowPlaying(channel);
    } catch (err) {
      this._playing = false;
      this._emit('error', { error: err, channel });
      throw err;
    }
  }

  pause() {
    if (this._audio) {
      this._audio.pause();
      this._audio.currentTime = 0;
    }
    this._playing = false;
    this._stopNowPlaying();
    this._emit('pause', { channel: this.currentChannel });
  }

  async toggle(channelId) {
    this._playing ? this.pause() : await this.play(channelId);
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

  _startNowPlaying(channel) {
    this._stopNowPlaying();
    if (!channel.nowPlayingUrl) {
      this._nowPlaying = null;
      return;
    }
    const poll = async () => {
      try {
        const res = await fetch(channel.nowPlayingUrl);
        if (!res.ok) return;
        const data = await res.json();
        const np = data?.now_playing?.song;
        if (np) {
          this._nowPlaying = {
            title: np.title || '',
            artist: np.artist || '',
            art: np.art || data?.now_playing?.song?.art || null,
          };
          this._emit('nowplaying', { nowPlaying: this._nowPlaying });
        }
      } catch {
        // Silently skip — now-playing is a nice-to-have
      }
    };
    poll();
    this._pollTimer = setInterval(poll, 30000);
  }

  _stopNowPlaying() {
    if (this._pollTimer) {
      clearInterval(this._pollTimer);
      this._pollTimer = null;
    }
    this._nowPlaying = null;
  }
}
