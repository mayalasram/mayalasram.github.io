# Technical architecture

Native HTML, CSS, and ES modules. Canvas 2D. Web Audio. `localStorage`. No build step, no framework, no account, no paid API, no tracker.

GitHub Pages can serve the folder as static files. This branch is not the live site until it is merged.

## Modules

| Path | Role |
| --- | --- |
| `theme.css` | Palette, grain, hearts, focus, reduced motion |
| `core/visual.js` | `color`, `heart`, `neon` for canvas |
| `core/data.js` | Districts, clips, future arcade ids, Echo ids |
| `core/save.js` | Validates `girvinia.tunis.v1` |
| `core/audio.js` | Music, ambience, and effects buses |
| `core/worldmap.js` | Map |
| `core/explore.js` | District movement, talk, door, tools |
| `core/guard.js` | Context menu, drag, and copy on the game surface |
| `core/main.js` | Scene changes. Imports `games/eq.js` and `games/drive.js` |
| `games/eq.js` | Frequency Control |
| `games/drive.js` | Relais Run |
| `demo/registry.js` | Text for the catalog |
| `demo/present.js` | Renders that text as HTML with `textContent` |
| `demo/<id>/demo.js` | Imports the canonical module only |

A future arcade should be a new file in `games/`, a district or menu entry, and a `demo/<folder>/` that follows `docs/DEMO_STANDARD.md`. `demo.js` must not copy the rules and must not touch `localStorage`. Add the dossier fields to `demo/registry.js` so the catalog picks it up.

Movement in districts is 12 pixel steps with rectangle collision. It is not a Belgrade hybrid movement port.

## Save

Key: `girvinia.tunis.v1`.

Accepted fields: `character` (`Zoufri` or `Zoufreya`), `items` (known ids only), `done` (T01 and T08 only), `audio.volume` and `audio.mute` for the three buses. Unknown item ids and unknown completion ids are dropped. A 0.1.0 object without `audio` still loads. Standalone demos do not call this module.

## Audio session

Love Tunis and Love Belgrade each keep one `AudioContext`. SOUND ON at the welcome adopts the startup context after Parallel Hearts begins to fade, so the welcome file is not opened in a second context. SOUND OFF creates nothing until the player later presses Sound on.

Master sound is a bus gain. The coastal bed, or Belgrade's street or club bed, stays connected while muted, so Sound on brings the same ambience back. Leaving a district or the street still stops that bed. Volume sliders and the three mute buttons are separate from the master switch. Pause ducks the buses and does not change the Sound label. Play restores them.

Harbour Hopper and Tower Climb connect their stereo tones to the ambience bus of that same context. They do not call `close()` on it. The standalone Frequency Control demo still opens and closes its own context. Inside the Tunis story, Frequency Control uses the shared context and only disconnects its oscillators.

`shared/audio/resume.js` calls `resume()` inside the click that asked for sound. Escape opens the pause layer. M and the MAP button open the world map. The pause layer's inline grid no longer overrides the `hidden` state, so Play actually dismisses it.

## Cleanup

District changes remove the keyboard listener and stop ambience. Arcade modules return a function that cancels their animation frame. Frequency Control in the story disconnects its oscillators and leaves the shared context open. The standalone demo still closes the context it created. `pagehide` disposes the world context.

## Protection

The game surface blocks the context menu, dragging, and copy. The portfolio pages load `js/protect.js` and set `user-select: none` in `style.css`, with the same limits: keyboard focus still works, and a public URL can still fetch a file. There is no `eval` and no HTML injection of game text.

## Tested

10 December 2026, headless Chrome, local static server. Details are in the demo QA files. Not a production approval.
