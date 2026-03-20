// ===================================================================
// Raya Radio Widget — Styles
// ===================================================================

export const styles = /* css */ `
  :host {
    --raya-ink: #2d2d2d;
    --raya-bg: #fffaf5;
    --raya-surface: #ff6b6b;
    --raya-surface-2: #ff9ff3;
    --raya-surface-glow: rgba(255, 107, 107, 0.3);
    --raya-accent: #a8e6cf;
    --raya-accent-2: #c3b1e1;
    --raya-muted: #999;
    --raya-border: 3px;
    --raya-radius: 16px;
    --raya-shadow: 5px 5px 0 var(--raya-ink);
    --raya-shadow-sm: 2px 2px 0 var(--raya-ink);
    --raya-font-mono: 'JetBrains Mono', 'SF Mono', 'Fira Code', ui-monospace, monospace;
    --raya-font-body: system-ui, -apple-system, sans-serif;
    --raya-pill-bg: rgba(0, 0, 0, 0.05);
    --raya-spring: cubic-bezier(0.34, 1.56, 0.64, 1);
    --raya-off-bg: linear-gradient(135deg, #ffe0ec, #ffecd2, #e8d5f5);

    display: inline-block;
    font-family: var(--raya-font-body);
    font-size: 14px;
    color: var(--raya-ink);
  }

  :host([theme="dark"]) {
    --raya-ink: #e8e0d6;
    --raya-bg: #1e1e2e;
    --raya-surface: #ff6b6b;
    --raya-surface-2: #e056a0;
    --raya-surface-glow: rgba(255, 107, 107, 0.25);
    --raya-accent: #7dd3a8;
    --raya-accent-2: #b098d9;
    --raya-muted: #777;
    --raya-shadow: 5px 5px 0 rgba(255, 255, 255, 0.12);
    --raya-shadow-sm: 2px 2px 0 rgba(255, 255, 255, 0.1);
    --raya-pill-bg: rgba(255, 255, 255, 0.08);
    /* Candy OFF: warm lavender-to-teal, visibly distinct from the #1e1e2e card */
    --raya-off-bg: linear-gradient(135deg, #4a2d6b 0%, #1e3d5c 55%, #3a2458 100%);
  }

  @media (prefers-color-scheme: dark) {
    :host([theme="auto"]) {
      --raya-ink: #e8e0d6;
      --raya-bg: #1e1e2e;
      --raya-surface: #ff6b6b;
      --raya-surface-2: #e056a0;
      --raya-surface-glow: rgba(255, 107, 107, 0.25);
      --raya-accent: #7dd3a8;
      --raya-accent-2: #b098d9;
      --raya-muted: #777;
      --raya-shadow: 5px 5px 0 rgba(255, 255, 255, 0.12);
      --raya-shadow-sm: 2px 2px 0 rgba(255, 255, 255, 0.1);
      --raya-pill-bg: rgba(255, 255, 255, 0.08);
      --raya-off-bg: linear-gradient(135deg, #4a2d6b 0%, #1e3d5c 55%, #3a2458 100%);
    }
  }

  * { box-sizing: border-box; margin: 0; padding: 0; }

  .radio {
    border: var(--raya-border) solid var(--raya-ink);
    border-radius: var(--raya-radius);
    background: var(--raya-bg);
    box-shadow: var(--raya-shadow);
    overflow: hidden;
    width: 320px;
    transition: box-shadow 300ms ease, transform 300ms var(--raya-spring);
  }

  .radio:hover {
    transform: translate(-2px, -2px);
    box-shadow: 7px 7px 0 var(--raya-ink);
  }

  .radio.is-playing {
    box-shadow: 5px 5px 0 var(--raya-ink), 0 0 24px var(--raya-surface-glow);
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

  .radio__toggle::after {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(135deg, #ff6b6b, #ee5a24, #f368e0, #c3b1e1);
    background-size: 300% 300%;
    animation: toggleGrad 6s ease-in-out infinite;
    opacity: 0;
    transition: opacity 400ms ease;
    z-index: 0;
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
  .radio__toggle.is-active { color: white; }

  /* OFF state: label is readable against the dark-but-coloured toggle bg */
  :host([theme="dark"]) .radio__toggle:not(.is-active) .radio__label,
  :host([theme="auto"]) .radio__toggle:not(.is-active) .radio__label {
    color: rgba(195, 177, 225, 0.7);
  }

  :host([theme="dark"]) .radio__toggle:not(.is-active) .radio__status,
  :host([theme="auto"]) .radio__toggle:not(.is-active) .radio__status {
    color: #e8e0d6;
  }

  :host([theme="dark"]) .radio__toggle:not(.is-active) .radio__pill,
  :host([theme="auto"]) .radio__toggle:not(.is-active) .radio__pill {
    border-color: rgba(195, 177, 225, 0.45);
    color: rgba(195, 177, 225, 0.9);
    background: rgba(195, 177, 225, 0.12);
  }

  /* Icon */
  .radio__icon {
    font-size: 1.6rem;
    flex-shrink: 0;
    line-height: 1;
    filter: drop-shadow(0 1px 2px rgba(0,0,0,0.1));
  }

  .radio__toggle.is-active .radio__icon {
    animation: iconPop 400ms var(--raya-spring);
    filter: drop-shadow(0 2px 4px rgba(0,0,0,0.2));
  }

  @keyframes iconPop {
    0% { transform: scale(1); }
    40% { transform: scale(1.3) rotate(-8deg); }
    70% { transform: scale(0.9) rotate(4deg); }
    100% { transform: scale(1) rotate(0); }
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
    font-size: 0.62rem;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    color: var(--raya-muted);
  }

  .radio__toggle.is-active .radio__label { color: rgba(255,255,255,0.65); }

  .radio__status {
    font-weight: 700;
    font-size: 0.95rem;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    letter-spacing: -0.01em;
  }

  .radio__now-playing {
    font-family: var(--raya-font-mono);
    font-size: 0.65rem;
    color: rgba(255,255,255,0.55);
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

  /* Pill */
  .radio__pill {
    font-family: var(--raya-font-mono);
    font-size: 0.65rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    padding: 5px 14px;
    border-radius: 999px;
    border: var(--raya-border) solid var(--raya-ink);
    background: var(--raya-pill-bg);
    flex-shrink: 0;
    transition: all 250ms var(--raya-spring);
  }

  .radio__toggle.is-active .radio__pill {
    border-color: rgba(255,255,255,0.5);
    background: rgba(255,255,255,0.2);
    color: white;
    box-shadow: 0 0 10px rgba(255,255,255,0.2);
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
    background: rgba(255,255,255,0.75);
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
    gap: 10px;
    padding: 10px 14px;
    border-top: var(--raya-border) solid color-mix(in srgb, var(--raya-ink) 15%, transparent);
    background: color-mix(in srgb, var(--raya-ink) 3%, var(--raya-bg));
  }

  .radio__select {
    flex: 1;
    appearance: none;
    border: var(--raya-border) solid color-mix(in srgb, var(--raya-ink) 25%, transparent);
    border-radius: 10px;
    background: var(--raya-bg);
    color: var(--raya-ink);
    font-family: var(--raya-font-mono);
    font-size: 0.72rem;
    font-weight: 500;
    padding: 7px 28px 7px 10px;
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

  /* Volume */
  .radio__volume-row {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-shrink: 0;
  }

  .radio__volume-icon {
    font-size: 0.8rem;
    cursor: pointer;
    opacity: 0.6;
    transition: opacity 150ms ease, transform 150ms var(--raya-spring);
  }

  .radio__volume-icon:hover { opacity: 1; transform: scale(1.15); }

  .radio__volume {
    -webkit-appearance: none;
    appearance: none;
    width: 64px;
    height: 8px;
    border-radius: 4px;
    background: color-mix(in srgb, var(--raya-ink) 15%, transparent);
    outline: none;
    cursor: pointer;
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
`;
