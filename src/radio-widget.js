// ===================================================================
// Raya Radio Widget — Web Component
// ===================================================================
// <radio-widget> — drop it on any page, get internet radio.
// Shadow DOM for style isolation. Zero dependencies.
//
// Click = play/pause. Select = pick station. That's it.
// ===================================================================

import { RadioCore, DEFAULT_CHANNELS } from './radio-core.js';
import { styles } from './styles.js';

class RadioWidget extends HTMLElement {
  static get observedAttributes() {
    return ['channels', 'default-channel', 'volume', 'storage-key', 'theme'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._core = null;
    this._els = {};
  }

  connectedCallback() {
    const channelsAttr = this.getAttribute('channels');
    let channels;
    if (channelsAttr) {
      try { channels = JSON.parse(channelsAttr); }
      catch { channels = null; }
    }

    this._core = new RadioCore({
      channels,
      storagePrefix: this.getAttribute('storage-key') || 'raya',
      defaultVolume: this._parseVolume(this.getAttribute('volume')),
    });

    if (!this.hasAttribute('theme')) this.setAttribute('theme', 'auto');

    this._render();
    this._bind();
  }

  disconnectedCallback() {
    this._core?.destroy();
    this._core = null;
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (!this._core) return;
    if (name === 'channels' && newVal) {
      try { this._core.setChannels(JSON.parse(newVal)); this._renderOptions(); }
      catch { /* bad JSON */ }
    }
    if (name === 'volume' && newVal !== null) {
      this._core.setVolume(this._parseVolume(newVal));
      if (this._els.volume) this._els.volume.value = this._core.volume * 100;
    }
  }

  // Public API
  get channels() { return this._core?.channels ?? []; }
  set channels(list) { this._core?.setChannels(list); this._renderOptions(); }
  get volume() { return this._core?.volume ?? 0.8; }
  set volume(n) { this._core?.setVolume(n); }
  get currentChannel() { return this._core?.currentChannel ?? null; }
  get isPlaying() { return this._core?.isPlaying ?? false; }
  async play(channelId) { await this._core?.play(channelId); }
  pause() { this._core?.pause(); }
  async toggle() { await this._core?.toggle(); }

  // -------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------

  _render() {
    const core = this._core;
    this.shadowRoot.innerHTML = `
      <style>${styles}</style>
      <div class="radio" part="container">
        <button class="radio__toggle" part="toggle" type="button" aria-pressed="false">
          <span class="radio__icon">📻</span>
          <span class="radio__copy">
            <span class="radio__label">Radio</span>
            <span class="radio__status">Off</span>
            <span class="radio__now-playing"></span>
          </span>
          <div class="radio__viz">
            <span class="radio__viz-bar" style="--h: 10px; --d: 380ms;"></span>
            <span class="radio__viz-bar" style="--h: 14px; --d: 450ms;"></span>
            <span class="radio__viz-bar" style="--h: 8px; --d: 320ms;"></span>
            <span class="radio__viz-bar" style="--h: 12px; --d: 500ms;"></span>
          </div>
          <span class="radio__live-dot"></span>
          <span class="radio__pill">Off</span>
        </button>
        <div class="radio__controls" part="controls">
          <select class="radio__select" aria-label="Station"></select>
          <div class="radio__volume-row">
            <span class="radio__volume-icon" title="Mute">🔊</span>
            <input type="range" class="radio__volume" min="0" max="100"
                   value="${Math.round(core.volume * 100)}" aria-label="Volume" />
          </div>
        </div>
      </div>
    `;

    const $ = (s) => this.shadowRoot.querySelector(s);
    this._els = {
      container: $('.radio'),
      toggle: $('.radio__toggle'),
      status: $('.radio__status'),
      pill: $('.radio__pill'),
      select: $('.radio__select'),
      volume: $('.radio__volume'),
      volumeIcon: $('.radio__volume-icon'),
      nowPlaying: $('.radio__now-playing'),
    };
    this._renderOptions();
  }

  _renderOptions() {
    const select = this._els.select;
    if (!select || !this._core) return;
    const channels = this._core.channels;
    const current = this._core.currentChannel;
    select.innerHTML = channels.map(ch =>
      `<option value="${ch.id}" ${ch.id === current.id ? 'selected' : ''}>${ch.name}</option>`
    ).join('');
  }

  _updateUI() {
    const core = this._core;
    if (!core) return;
    const { container, toggle, status, pill, select, nowPlaying } = this._els;
    const playing = core.isPlaying;
    const channel = core.currentChannel;

    container.classList.toggle('is-playing', playing);
    toggle.classList.toggle('is-active', playing);
    toggle.setAttribute('aria-pressed', playing ? 'true' : 'false');

    pill.textContent = playing ? 'Live' : 'Off';
    status.textContent = playing ? (channel.shortLabel || channel.name) : 'Off';

    if (select.value !== channel.id) select.value = channel.id;

    const np = core.nowPlaying;
    if (np && np.artist && playing) {
      nowPlaying.textContent = `${np.artist} — ${np.title}`;
      nowPlaying.classList.add('is-visible');
    } else {
      nowPlaying.classList.remove('is-visible');
      nowPlaying.textContent = '';
    }
  }

  // -------------------------------------------------------------------
  // Bind
  // -------------------------------------------------------------------

  _bind() {
    const core = this._core;
    const { toggle, select, volume, volumeIcon } = this._els;

    // Click = play/pause. That's it.
    toggle.addEventListener('click', async () => {
      try {
        await core.toggle();
      } catch (err) {
        console.warn('[raya]', err.message);
        // Show error briefly in status
        const { status, pill } = this._els;
        status.textContent = 'Stream unavailable';
        pill.textContent = 'Err';
        setTimeout(() => this._updateUI(), 2000);
      }
    });

    // Select = switch station
    select.addEventListener('change', async (e) => {
      try { await core.switchChannel(e.target.value); }
      catch (err) { console.warn('[raya]', err.message); }
    });

    // Volume
    volume.addEventListener('input', (e) => {
      core.setVolume(parseInt(e.target.value, 10) / 100);
    });

    // Mute toggle
    let _saved = core.volume;
    volumeIcon.addEventListener('click', (e) => {
      e.stopPropagation();
      if (core.volume > 0) {
        _saved = core.volume;
        core.setVolume(0);
        volume.value = 0;
        volumeIcon.textContent = '🔇';
      } else {
        core.setVolume(_saved || 0.8);
        volume.value = Math.round(core.volume * 100);
        volumeIcon.textContent = '🔊';
      }
    });

    // Forward core events
    for (const name of ['play', 'pause', 'channelchange', 'error', 'nowplaying', 'volumechange']) {
      core.addEventListener(name, (e) => {
        this._updateUI();
        this.dispatchEvent(new CustomEvent(name, { detail: e.detail, bubbles: true, composed: true }));
      });
    }
  }

  _parseVolume(val) {
    if (val === null || val === undefined) return 0.8;
    const n = parseFloat(val);
    if (isNaN(n)) return 0.8;
    return Math.max(0, Math.min(1, n > 1 ? n / 100 : n));
  }
}

customElements.define('radio-widget', RadioWidget);
export { RadioWidget };
