# Art and audio

## Direction

Soft Pixel Brutalism / Concrete Vinyl. Edit `theme.css` only for the palette.

| Token | Value |
| --- | --- |
| `--pink` | `#ff91bc` |
| `--neon-pink` | `#ff68b5` |
| `--mint` | `#a9e5c6` |
| `--neon-green` | `#83ffc1` |
| `--concrete` | `#b8bdb5` |
| `--dark` | `#303934` |
| `--outline` | `#435249` |

Hearts and neon strokes on canvas come from `core/visual.js`, which reads those variables. Grain is the repeating gradient in `theme.css`. Type is the browser monospace stack. No webfont is loaded. Outlines are the dark concrete token, not pure black.

District pictures are still geometric: blocks, a kiosk, a door, a small figure. They are not final sprites.

## Buses

`core/audio.js` builds one AudioContext after a click, key, or touch.

- **Music** — gain only. Nothing is connected. The slider and mute are stored anyway.
- **Ambience** — a decoded MP3 excerpt. A content gain fades in over 0.8 seconds at level 0.9, then into the ambience bus. The loop overlaps itself by 1.2 seconds so the join is a crossfade, not a cut. Leaving the district fades the content gain to zero and stops the buffers.
- **Effects** — short oscillators into the effects bus. They are not samples.

Default bus levels: music 0.8, ambience 0.7, effects 0.8. Mute sets that bus to 0. The numbers are saved inside `girvinia.tunis.v1`.

## Field recording

**A Walk in La Marsa** is an original field recording by Maja Lasram.

The portfolio already publishes a 320 kb/s, 48 kHz, stereo preview of about 4:11.76 (`assets/audio/featured.mp3`, same bytes as `assets/audio/A_Walk_in_La_Marsa_compressed.mp3`). Its date tag is stored as `2025-02-1`. That preview was not re-encoded for this release.

The game publishes six derivatives only:

| File | Place | Source start | Format |
| --- | --- | --- | --- |
| `audio/ambience/gammarth.mp3` | Gammarth | 0:12 | 36 s, MP3, 44.1 kHz, stereo, 80 kb/s |
| `audio/ambience/la-marsa.mp3` | La Marsa | 0:52 | same |
| `audio/ambience/sidi-bou-said.mp3` | Sidi Bou Said | 1:36 | same |
| `audio/ambience/carthage.mp3` | Carthage | 2:20 | same |
| `audio/ambience/le-kram.mp3` | Le Kram | 2:56 | same |
| `audio/ambience/la-goulette.mp3` | La Goulette | 3:30 | same |

No extra filter was applied in the encoder. Pro Tools metadata was not copied. Fades are done in Web Audio at playback. Relais → Carrefour does not use the recording.

There is no `<audio>` element and no download control. A public file can still be requested by its address.

## Effects actually synthesized

| Action | Signal |
| --- | --- |
| Item collected, character chosen | Square oscillator, 660 Hz, 0.04 s, gain 0.02, into the effects bus |
| Camera | Square oscillator, 740 Hz, 0.045 s, gain 0.02 |
| Radio | Sine oscillator, exponential sweep 420 Hz to 1400 Hz, 0.28 s, gain 0.04 |

Frequency Control does not use these, and does not use the field recording. Its graph is documented in `demo/T01-frequency-control/AUDIO.md` from `games/eq.js`.

Relais Run’s module creates no audio nodes. On the world map, the radio chirp above can play before the drive starts. The drive itself stays silent.

## In development

- A real music cue.
- Final pixel sprites and district art.
- Sound for Relais Run.
- Echoes.
