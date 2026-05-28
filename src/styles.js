// ===================================================================
// Raya Radio Widget — Styles
// ===================================================================

export const styles = /* css */ `
  :host {
    --raya-ink: #2a2529;
    --raya-bg: #fff8ef;
    --raya-surface: #ff5c77;
    --raya-surface-2: #8fddc2;
    --raya-surface-glow: rgba(255, 92, 119, 0.28);
    --raya-accent: #b9f27c;
    --raya-accent-2: #7bc7ff;
    --raya-muted: #999;
    --raya-border: 3px;
    --raya-radius: 16px;
    --raya-shadow: 5px 5px 0 var(--raya-ink);
    --raya-shadow-sm: 2px 2px 0 var(--raya-ink);
    --raya-font-mono: 'JetBrains Mono', 'SF Mono', 'Fira Code', ui-monospace, monospace;
    --raya-font-body: system-ui, -apple-system, sans-serif;
    --raya-pill-bg: rgba(0, 0, 0, 0.05);
    --raya-off-label: var(--raya-muted);
    --raya-off-status: var(--raya-ink);
    --raya-off-pill-border: color-mix(in srgb, var(--raya-ink) 30%, transparent);
    --raya-off-pill-color: var(--raya-ink);
    --raya-off-pill-bg: rgba(0, 0, 0, 0.05);
    --raya-spring: cubic-bezier(0.34, 1.56, 0.64, 1);
    --raya-off-bg: linear-gradient(135deg, #fff1dd, #ffdbe5 52%, #dff7ef);

    display: block;
    inline-size: 344px;
    max-inline-size: 100%;
    font-family: var(--raya-font-body);
    font-size: 14px;
    color: var(--raya-ink);
    container-type: inline-size;
  }

  :host([theme="dark"]) {
    --raya-ink: #f3eadf;
    --raya-bg: #16141b;
    --raya-surface: #ff5c77;
    --raya-surface-2: #8fddc2;
    --raya-surface-glow: rgba(255, 92, 119, 0.25);
    --raya-accent: #b9f27c;
    --raya-accent-2: #7bc7ff;
    --raya-muted: #8f8790;
    --raya-shadow: 5px 5px 0 rgba(255, 255, 255, 0.12);
    --raya-shadow-sm: 2px 2px 0 rgba(255, 255, 255, 0.1);
    --raya-pill-bg: rgba(255, 255, 255, 0.08);
    --raya-off-label: rgba(143, 221, 194, 0.7);
    --raya-off-status: #f3eadf;
    --raya-off-pill-border: rgba(143, 221, 194, 0.45);
    --raya-off-pill-color: rgba(143, 221, 194, 0.92);
    --raya-off-pill-bg: rgba(143, 221, 194, 0.12);
    --raya-off-bg: linear-gradient(135deg, #2d1d26 0%, #132f31 58%, #25192f 100%);
  }

  @media (prefers-color-scheme: dark) {
    :host([theme="auto"]) {
      --raya-ink: #f3eadf;
      --raya-bg: #16141b;
      --raya-surface: #ff5c77;
      --raya-surface-2: #8fddc2;
      --raya-surface-glow: rgba(255, 92, 119, 0.25);
      --raya-accent: #b9f27c;
      --raya-accent-2: #7bc7ff;
      --raya-muted: #8f8790;
      --raya-shadow: 5px 5px 0 rgba(255, 255, 255, 0.12);
      --raya-shadow-sm: 2px 2px 0 rgba(255, 255, 255, 0.1);
      --raya-pill-bg: rgba(255, 255, 255, 0.08);
      --raya-off-label: rgba(143, 221, 194, 0.7);
      --raya-off-status: #f3eadf;
      --raya-off-pill-border: rgba(143, 221, 194, 0.45);
      --raya-off-pill-color: rgba(143, 221, 194, 0.92);
      --raya-off-pill-bg: rgba(143, 221, 194, 0.12);
      --raya-off-bg: linear-gradient(135deg, #2d1d26 0%, #132f31 58%, #25192f 100%);
    }
  }

  * { box-sizing: border-box; margin: 0; padding: 0; }

  .radio {
    border: var(--raya-border) solid var(--raya-ink);
    border-radius: var(--raya-radius);
    background: var(--raya-bg);
    box-shadow: var(--raya-shadow);
    overflow: hidden;
    width: 100%;
    transition: box-shadow 300ms ease, transform 300ms var(--raya-spring);
  }

  .radio:hover {
    transform: translate(-2px, -2px);
    box-shadow: 7px 7px 0 var(--raya-ink);
  }

  .radio.is-playing {
    box-shadow: 5px 5px 0 var(--raya-ink), 0 0 24px var(--raya-surface-glow);
  }

  .radio.is-loading {
    box-shadow: 5px 5px 0 var(--raya-ink), 0 0 18px color-mix(in srgb, var(--raya-accent-2) 42%, transparent);
  }

  /* ── Toggle ── */

  .radio__toggle {
    width: 100%;
    appearance: none;
    border: none;
    background: var(--raya-off-bg);
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 16px 18px;
    cursor: pointer;
    text-align: left;
    font-family: var(--raya-font-body);
    color: var(--raya-ink);
    transition: transform 120ms var(--raya-spring);
    position: relative;
    overflow: hidden;
  }

  .radio__toggle:focus-visible {
    outline: 2px solid var(--raya-accent);
    outline-offset: -5px;
  }

  .radio__toggle::after {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(135deg, #ff5c77, #f7a84f 38%, #8fddc2 72%, #7bc7ff);
    background-size: 300% 300%;
    animation: none;
    opacity: 0;
    transition: opacity 400ms ease;
    z-index: 0;
  }

  .radio__toggle.is-active::after {
    animation: toggleGrad 6s ease-in-out infinite;
  }

  @keyframes toggleGrad {
    0% { background-position: 0% 50%; }
    50% { background-position: 100% 50%; }
    100% { background-position: 0% 50%; }
  }

  .radio__toggle > * { position: relative; z-index: 1; }

  .radio__toggle:hover:not(.is-active) {
    filter: brightness(1.18) saturate(1.3);
  }

  .radio__toggle:hover { transform: scale(1.01); }
  .radio__toggle:active { transform: scale(0.97); }

  .radio__toggle.is-active::after { opacity: 1; }
  .radio__toggle.is-active { color: var(--raya-ink); }

  .radio__toggle:not(.is-active) .radio__label { color: var(--raya-off-label); }
  .radio__toggle:not(.is-active) .radio__status { color: var(--raya-off-status); }
  .radio__toggle:not(.is-active) .radio__pill {
    border-color: var(--raya-off-pill-border);
    color: var(--raya-off-pill-color);
    background: var(--raya-off-pill-bg);
  }

  /* Art */
  .radio__art {
    width: 48px;
    height: 48px;
    border: var(--raya-border) solid var(--raya-ink);
    border-radius: 12px;
    background:
      linear-gradient(135deg, rgba(255,255,255,0.35), transparent 45%),
      linear-gradient(135deg, var(--raya-surface), var(--raya-surface-2));
    flex-shrink: 0;
    display: grid;
    place-items: center;
    overflow: hidden;
    box-shadow: var(--raya-shadow-sm);
    transform: rotate(-2deg);
    transition: transform 260ms var(--raya-spring), box-shadow 260ms ease;
    position: relative;
  }

  .radio__art-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    opacity: 0;
    transform: scale(1.04);
    transition: opacity 220ms ease;
  }

  .radio__art.has-art .radio__art-img { opacity: 1; }

  .radio__art-fallback {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    font-family: var(--raya-font-mono);
    font-size: 0.82rem;
    font-weight: 800;
    letter-spacing: 0.04em;
    color: var(--raya-ink);
    opacity: 0.7;
  }

  .radio__art.has-art .radio__art-fallback { opacity: 0; }

  .radio__toggle.is-active .radio__art {
    animation: artPop 420ms var(--raya-spring);
    box-shadow: var(--raya-shadow-sm);
  }

  @keyframes artPop {
    0% { transform: scale(1); }
    40% { transform: scale(1.12) rotate(-6deg); }
    70% { transform: scale(0.96) rotate(3deg); }
    100% { transform: scale(1) rotate(-2deg); }
  }

  /* Copy */
  .radio__copy {
    display: flex;
    flex-direction: column;
    gap: 2px;
    flex: 1;
    min-width: 0;
  }

  .radio__label {
    font-family: var(--raya-font-mono);
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--raya-muted);
  }

  .radio__toggle.is-active .radio__label { color: rgba(0,0,0,0.55); }

  .radio__status {
    font-weight: 700;
    font-size: 0.95rem;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .radio__now-playing {
    font-family: var(--raya-font-mono);
    font-size: 0.75rem;
    color: rgba(0,0,0,0.55);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-height: 0;
    opacity: 0;
    transition: max-height 300ms ease, opacity 250ms ease;
  }

  .radio__now-playing.is-visible {
    max-height: 20px;
    opacity: 1;
  }

  .radio__toggle:not(.is-active) .radio__now-playing {
    color: color-mix(in srgb, var(--raya-ink) 58%, transparent);
  }

  /* Pill */
  .radio__pill {
    font-family: var(--raya-font-mono);
    font-size: 0.75rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    padding: 5px 14px;
    border-radius: 999px;
    border: var(--raya-border) solid var(--raya-ink);
    background: var(--raya-pill-bg);
    flex-shrink: 0;
    transition: all 250ms var(--raya-spring);
  }

  .radio__toggle.is-active .radio__pill {
    border-color: rgba(0,0,0,0.35);
    background: rgba(0,0,0,0.12);
    color: var(--raya-ink);
    box-shadow: 0 0 10px rgba(0,0,0,0.12);
  }

  .radio.is-loading .radio__pill {
    border-color: rgba(123,199,255,0.72);
    background: rgba(123,199,255,0.16);
    color: currentColor;
  }

  .radio.is-error .radio__pill {
    border-color: var(--raya-surface);
    background: color-mix(in srgb, var(--raya-surface) 18%, transparent);
    color: currentColor;
  }

  /* Live dot */
  .radio__live-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--raya-accent);
    display: none;
    flex-shrink: 0;
    box-shadow: 0 0 6px var(--raya-accent);
  }

  .radio__toggle.is-active .radio__live-dot {
    display: block;
    animation: pulse 1.5s ease-in-out infinite;
  }

  @keyframes pulse {
    0%, 100% { opacity: 1; transform: scale(1); box-shadow: 0 0 6px var(--raya-accent); }
    50% { opacity: 0.4; transform: scale(0.7); box-shadow: 0 0 2px var(--raya-accent); }
  }

  /* Viz bars */
  .radio__viz {
    display: flex;
    align-items: flex-end;
    gap: 2px;
    height: 16px;
    flex-shrink: 0;
    opacity: 0;
    transition: opacity 300ms ease;
  }

  .radio__toggle.is-active .radio__viz { opacity: 1; }

  .radio__viz-bar {
    width: 3px;
    border-radius: 2px;
    background: var(--raya-ink);
    opacity: 0.65;
    animation: viz var(--d, 400ms) ease-in-out infinite alternate;
  }

  @keyframes viz {
    0% { height: 3px; }
    100% { height: var(--h, 14px); }
  }

  /* ── Controls row ── */

  .radio__controls {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px;
    padding: 12px 16px;
    border-top: var(--raya-border) solid color-mix(in srgb, var(--raya-ink) 15%, transparent);
    background:
      linear-gradient(90deg, color-mix(in srgb, var(--raya-accent-2) 9%, transparent), transparent 45%),
      color-mix(in srgb, var(--raya-ink) 3%, var(--raya-bg));
  }

  .radio__select {
    flex: 1;
    appearance: none;
    border: var(--raya-border) solid color-mix(in srgb, var(--raya-ink) 25%, transparent);
    border-radius: 10px;
    background: var(--raya-bg);
    color: var(--raya-ink);
    font-family: var(--raya-font-mono);
    font-size: 0.8rem;
    font-weight: 500;
    min-height: 44px;
    padding: 8px 30px 8px 12px;
    cursor: pointer;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='10' viewBox='0 0 10 10'%3E%3Cpath d='M2 3.5l3 3 3-3' fill='none' stroke='%23999' stroke-width='1.5' stroke-linecap='round'/%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: right 8px center;
    transition: border-color 150ms ease, box-shadow 150ms ease;
    min-width: 0;
    box-shadow: var(--raya-shadow-sm);
  }

  .radio__select:hover {
    border-color: var(--raya-surface);
    box-shadow: 3px 3px 0 var(--raya-ink);
  }

  .radio__select:focus-visible {
    outline: 2px solid var(--raya-surface);
    outline-offset: 1px;
  }

  .radio__select:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  /* Volume */
  .radio__volume-row {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-shrink: 0;
    min-height: 44px;
  }

  .radio__volume-icon {
    appearance: none;
    border: 0;
    border-radius: 10px;
    background: transparent;
    color: currentColor;
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    font: inherit;
    font-size: 1rem;
    cursor: pointer;
    opacity: 0.6;
    transition: opacity 150ms ease, transform 150ms var(--raya-spring);
  }

  .radio__volume-icon:hover { opacity: 1; transform: scale(1.08); }

  .radio__volume-icon:focus-visible {
    outline: 2px solid var(--raya-surface);
    outline-offset: -4px;
  }

  .radio__volume {
    -webkit-appearance: none;
    appearance: none;
    width: 72px;
    height: 44px;
    background: transparent;
    outline: none;
    cursor: pointer;
  }

  .radio__volume:focus-visible {
    outline: 2px solid var(--raya-surface);
    outline-offset: -8px;
  }

  .radio__volume::-webkit-slider-runnable-track {
    height: 8px;
    border-radius: 4px;
    background: linear-gradient(
      to right,
      var(--raya-accent) var(--vol, 80%),
      color-mix(in srgb, var(--raya-ink) 15%, transparent) var(--vol, 80%)
    );
  }

  .radio__volume::-webkit-slider-thumb {
    -webkit-appearance: none;
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background: var(--raya-accent);
    border: var(--raya-border) solid var(--raya-ink);
    box-shadow: var(--raya-shadow-sm);
    cursor: pointer;
    transition: transform 150ms var(--raya-spring), box-shadow 150ms ease;
  }

  .radio__volume::-webkit-slider-thumb:hover {
    transform: scale(1.25);
    box-shadow: 3px 3px 0 var(--raya-ink);
  }

  .radio__volume::-webkit-slider-thumb:active {
    transform: scale(0.95);
    box-shadow: 1px 1px 0 var(--raya-ink);
  }

  .radio__volume::-moz-range-thumb {
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background: var(--raya-accent);
    border: var(--raya-border) solid var(--raya-ink);
    box-shadow: var(--raya-shadow-sm);
    cursor: pointer;
  }

  .radio__volume::-moz-range-track {
    height: 8px;
    border-radius: 4px;
    background: color-mix(in srgb, var(--raya-ink) 15%, transparent);
  }

  .radio__volume::-moz-range-progress {
    height: 8px;
    border-radius: 4px;
    background: var(--raya-accent);
  }

  @container (max-width: 320px) {
    .radio__controls {
      align-items: stretch;
    }

    .radio__select,
    .radio__volume-row {
      flex: 1 0 100%;
    }

    .radio__volume-row {
      justify-content: space-between;
    }

    .radio__volume {
      flex: 1;
      width: auto;
      min-width: 120px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .radio,
    .radio *,
    .radio *::before,
    .radio *::after {
      animation: none !important;
      transition-duration: 0.01ms !important;
      scroll-behavior: auto !important;
    }

    .radio:hover,
    .radio__toggle:hover,
    .radio__toggle:active,
    .radio__volume-icon:hover,
    .radio__volume::-webkit-slider-thumb:hover,
    .radio__volume::-webkit-slider-thumb:active {
      transform: none;
    }
  }
`;
