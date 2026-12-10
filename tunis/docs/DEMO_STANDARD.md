# Demo Standard — approved 2026-12-10
Every arcade has a stable demo/<id>-<slug>/ entry point, playable without story progression. Reuse canonical game modules; no duplicated gameplay code. Preserve immutable release archives privately in Drive. Only label a demo final after creator approval and browser QA. Record actual creation date (or earliest documented date), version, introduction, gameplay, controls, technical specifications, artistic direction, learning goals, credits, audio provenance and implementation, accessibility, tests and limitations. Credit original recordings to Maja Lasram; developer alias Girvinia_Floow. Distinguish recorded, synthesized, third-party and absent audio. Explain synthesis parameters and signal flow from actual code. Never publish original masters. No invented credits or test results. Maintain README.md, AUDIO.md, CREDITS.md, CHANGELOG.md, tests/ and assets/ per demo. Publish a demo catalog and direct links without modifying unrelated Journal content or Love Belgrade. No paid dependencies.

## Adding an arcade

1. Write the rules once, in `games/<name>.js`. Export one function `(root, finish)` that returns a cleanup function, as `eq` and `drive` do.
2. Create `demo/<id>-<slug>/` with `index.html`, `demo.js`, `README.md`, `AUDIO.md`, `CREDITS.md`, `CHANGELOG.md`, `assets/`, and `tests/`.
3. `demo.js` may import only the canonical module, mount it, restart it, and clean it up. It must not read or write `girvinia.tunis.v1`.
4. Add one object to `demo/registry.js`. The catalog and the demo page render it. Do not paste a second copy of the rules into `demo.js`.
5. Document the signal flow from the file you actually shipped. If a bus is silent, say so.
6. Keep the label at prototype until a browser pass is written in `tests/QA.md` and Maja Lasram marks it final.
