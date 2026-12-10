# Test register

## 10 December 2026 — urban encounters

`node shared/encounters/model.test.js`

`node shared/community/validate.test.js`

`node tunis/core/urban-save.test.mjs`

`node arcades/src/save.test.mjs`

`PLAYWRIGHT_PATH=/tmp/pw/node_modules/playwright/index.mjs node tools/urban-audit.mjs`

Headless Chromium 131. Result: 16 passed, 0 failed. La Marsa Hamma dialogue, Tunis save, pause, sound off/on, local trace export, phone-sized Tunis crowd, and provisional Miki on a tablet. Screenshots: `tunis-hamma.png`, `tunis-hamma-map.png`, `tunis-hamma-mobile.png`, `belgrade-miki.png`.

## 10 December 2026 — headless Chromium

Command, from the repo root, with Playwright installed locally:

`PLAYWRIGHT_PATH=/tmp/pw/node_modules/playwright/index.mjs node tools/audio-audit.mjs`

The script serves the repo on `127.0.0.1` and drives Chromium 131. Result: 25 passed, 0 failed.

| Check | Result |
| --- | --- |
| Tunis desktop, SOUND ON, Gammarth bed audible, one context, stereo destination | Pass |
| Tunis Sound off, on, off, on, bed restored, slider left at 0.35 | Pass |
| Tunis sound off, MAP, La Marsa, sound on, `la-marsa.mp3` | Pass |
| Tunis pause mute and Play resume | Pass |
| Tunis Harbour Hopper, one context, pause, sound off, sound on | Pass |
| Tunis 390×844, SOUND OFF creates no context, then on, off, on | Pass |
| Belgrade desktop street bed, repeated toggle, DIMM club bed after sound off/on | Pass |
| Belgrade pause and resume | Pass |
| Belgrade 768×1024, SOUND OFF creates no context, then on | Pass |
| Console `pageerror` on those passes | None |

Screenshots from that run:

- `docs/coordination/screenshots/tunis-map.png`
- `docs/coordination/screenshots/tunis-la-marsa.png`
- `docs/coordination/screenshots/tunis-harbour.png`
- `docs/coordination/screenshots/tunis-mobile.png`
- `docs/coordination/screenshots/belgrade-map.png`
- `docs/coordination/screenshots/belgrade-dimm.png`
- `docs/coordination/screenshots/belgrade-tablet.png`

Also passed, Node, no browser: Djerba logic, Belgrade save, display names, Harbour Hopper and Tower Climb simulation, studio reunion.

Not executed: a live SoundCloud widget play-through, and a full Tower Climb pause from inside the climb. Tower Climb uses the same platform bed as Harbour Hopper.
