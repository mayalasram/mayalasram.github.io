# QA — Relais Run

Date: 10 December 2026. Tool: headless Chrome. Server: local static `http://127.0.0.1:8765`. Not the live GitHub Pages site.

## Standalone page

- Dossier shows the title, the road introduction, 2026-12-10, version 0.1.2, Maja Lasram, Girvinia_Floow, and the statement that the module creates no AudioContext.
- Start / retry began the run. The left arrow key steered. The run reached `MISSION COMPLETE — restart to play again.`
- `window.AudioContext` was not constructed by this page in the earlier pass that only steered, and the completion pass did not load an audio file.
- A pre-set `localStorage` string `girvinia.tunis.v1` stayed exactly `isolated` after a completed standalone run.
- At 390×844 CSS pixels the page did not scroll sideways.
- No console error on that page.
- Not marked final. Creator approval was not part of this pass.

## Inside the world

- The driver line and the road pass were given. Zoufreya’s radio, which is not this module, said this road is not the coast.
- The door opened this module at Distance 0 / 500.
- A separate steering loop, using the on-screen lane buttons and the pixels on the canvas, reached MISSION COMPLETE on the first attempt. The map then read 2/2.
- The world effects bus can already have an AudioContext before the arcade starts, because the radio chirp uses it. That is not created by `games/drive.js`. The standalone page, which does not load the world buses, constructed none.
