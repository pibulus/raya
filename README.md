# raya

Drop-in internet radio player for any webpage. One `<radio-widget>` tag, zero dependencies, Shadow DOM styling that stays out of your site's CSS.

Includes a station picker, volume control, saved channel/volume memory, and optional now-playing metadata.

![Raya embeddable internet radio widget in dark and light themes](screenshots/hero.png)

## Quick start
Drop in `dist/radio-widget.min.js` directly or via jsDelivr:

```html
<script src="https://cdn.jsdelivr.net/gh/pibulus/raya@main/dist/radio-widget.min.js"></script>

<radio-widget theme="auto" default-channel="kpab"></radio-widget>
```

## Custom channels
Pass an array of station objects (`https:` stream and optional `nowPlayingUrl`):

```html
<radio-widget id="radio" theme="auto"></radio-widget>

<script type="module">
  document.getElementById('radio').channels = [
    {
      id: 'kpab',
      name: 'KPAB.fm',
      shortLabel: 'KPAB',
      description: 'Brunswick pirate radio.',
      stream: 'https://kpab.fm/radio.mp3',
      nowPlayingUrl: 'https://kpab.fm/api/nowplaying/1'
    }
  ];
</script>
```

## Attributes & styling
- **Attributes:** `theme` (`auto` | `light` | `dark`), `channels`, `default-channel`, `volume` (`0` to `1` or `0` to `100`), `storage-key`.
- **Events:** `loading`, `play`, `pause`, `channelchange`, `channelsupdate`, `volumechange`, `nowplaying`, `error`.
- **CSS parts:** `container`, `toggle`, `controls` (override `--raya-surface` and `--raya-accent` via `radio-widget::part(container)`).

## License
[MIT](LICENSE). Built by [Pablo](https://madebypablo.app) in Melbourne and Bangkok.
