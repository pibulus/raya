# raya-radio-widget

Embeddable internet radio for any page. Raya is a small Web Component with a station picker, volume control, local volume/channel memory, and optional now-playing data.

## CDN

```html
<script src="https://cdn.jsdelivr.net/npm/raya-radio-widget@0.1.0/dist/radio-widget.min.js"></script>

<radio-widget theme="auto" default-channel="kpab"></radio-widget>
```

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

- `play`
- `pause`
- `channelchange`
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

## Build

```sh
npm install
npm run build
npm run pack:check
```
