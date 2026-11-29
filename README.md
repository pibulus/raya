# raya-radio-widget

Embeddable internet radio for any page. Raya is a small Web Component with a station picker, volume control, local volume/channel memory, and optional now-playing data.

![Raya embeddable internet radio widget in dark and light themes](screenshots/hero.png)

## CDN

After publishing this package version:

```html
<script
  src="https://cdn.jsdelivr.net/npm/raya-radio-widget@0.1.0/dist/radio-widget.min.js"
  integrity="sha384-Ydcw9o4IlgNM8puUfG4uaKz+jZH52qDnPCD+85k/h5PimddxN6LFi+W4kofAeXyK"
  crossorigin="anonymous"
></script>

<radio-widget theme="auto" default-channel="kpab"></radio-widget>
```

Before promoting a release snippet, verify `npm view raya-radio-widget@0.1.0`,
jsDelivr, and unpkg all resolve the published bundle.

## npm

```sh
npm install raya-radio-widget
```

```js
import 'raya-radio-widget';
```

```html
<radio-widget theme="dark"></radio-widget>
```

## Custom Channels

Channel lists are trusted configuration. Raya accepts absolute `https:` URLs for
streams and now-playing endpoints, and ignores malformed channel records.

```html
<radio-widget id="radio" theme="auto"></radio-widget>

<script type="module">
  import 'raya-radio-widget';

  document.getElementById('radio').channels = [
    {
      id: 'kpab',
      name: 'KPAB.fm',
      shortLabel: 'KPAB',
      description: 'Brunswick pirate radio.',
      stream: 'https://kpab.fm/radio.mp3',
      nowPlayingUrl: 'https://kpab.fm/api/nowplaying/1'
    },
    {
      id: 'groovesalad',
      name: 'Groove Salad',
      shortLabel: 'Groove Salad',
      description: 'Ambient and downtempo beats.',
      stream: 'https://ice2.somafm.com/groovesalad-128-mp3'
    }
  ];
</script>
```

## Attributes

- `theme`: `auto`, `light`, or `dark`.
- `channels`: JSON array of channel objects.
- `default-channel`: channel id used when no saved station exists.
- `volume`: `0` to `1`, or `0` to `100`.
- `storage-key`: localStorage namespace for saved volume and channel.

## Events

Raya re-emits core events from the component:

- `loading`
- `play`
- `pause`
- `channelchange`
- `channelsupdate`
- `volumechange`
- `nowplaying`
- `error`

```js
document.querySelector('radio-widget').addEventListener('nowplaying', (event) => {
  console.log(event.detail.nowPlaying);
});
```

## Styling

The component uses Shadow DOM and exposes parts for host-page styling:

```css
radio-widget::part(container) {
  --raya-surface: #ff5c77;
  --raya-accent: #b9f27c;
}
```

Available parts: `container`, `toggle`, `controls`.

## Production Notes

Recommended host-page CSP shape:

```http
Content-Security-Policy:
  script-src 'self' https://cdn.jsdelivr.net;
  media-src https://kpab.fm https://ice2.somafm.com;
  connect-src https://kpab.fm;
  img-src 'self' https: data:;
```

If you use custom channels, add their stream, metadata, and artwork origins to
`media-src`, `connect-src`, and `img-src`. Keep channel config trusted; it drives
browser requests for audio, metadata, and artwork.

## Build

```sh
npm install
npm test
npm run build
npm run pack:check
```
