# Test report — 10 December 2026

Times below are Europe/Paris (UTC+1). The run was local only, against `http://127.0.0.1:8765`. It is not a test of the live GitHub Pages site.

## Node

`node arcades/src/save.test.mjs` passed: duplicate pickup, three-glass cycle, a fourth cycle that does not stack luck, story save and load, core-save migration when the story key is absent, and the core key left in place.

`node --check` passed for the modules under `arcades/src/`. JSON files in `arcades/data/` parse.

The supplement's own `test.mjs` was left in `docs/recovery/playable-core/` and was not the test of this architecture. Its README says syntax and state tests had passed in its original environment, and that browser testing there did not.

## Browser

Headless Chrome, desktop 1280×900 and mobile 390×844, script `/tmp/qa/belgrade.mjs` in this environment. All of the checks below passed again after Baka Zora was moved off the kiosk label, locked district names were removed from the dot map, and keys 1–4 were added to the shopping kiosk.

Passed in that run:

- New game stays disabled until both introductions have been opened. Vuk's introduction names the camera.
- ArrowRight moves Nika on Trg Republike.
- Three rakija glasses reach Luck 1 and reset the cycle. The HUD shows Živeli's result as Luck 1.
- Baka Zora's conversation opens. A wrong kiosk answer spends the luck token and does not cost a heart. Bread, cherries, then flower completes the list.
- Dorćol is present and disabled, labelled under development.
- Frequency Control accepts bass −6, mid −6, treble +6 and unlocks the echo text.
- Concrete Escape can be finished. The story save then holds 3 fragments, Echo `E-DIMM-01`, and the shopping, clubs, and escape quests.
- Reload offers Continue as Nika and keeps the fragment count.
- The demo page, including its restart control, leaves `girvinia.belgrade.v1` unchanged.
- At 390px the page does not scroll sideways. Čukarica opens from the map. The Interact control receives a pointer event.
- Journal still has Play / Demo links for both worlds, the dinosaur canvas, the eight portfolio nav links, and the dinosaur still enters `playing`.
- Tunis `index.html` still loads.
- That Chrome session reported no page errors.

Screenshots from that run are in the agent artifacts: `belgrade-menu.png`, `belgrade-trg.png`, `belgrade-map.png`, `belgrade-frequency.png`, `belgrade-drugstore.png`, `belgrade-after-escape.png`, `belgrade-mobile-zemun.png`, `belgrade-mobile-cukarica.png`, `journal-arcades.png`.

An earlier map screenshot showed locked district names drawn on top of each other. The canvas now draws names only for districts you can enter. The buttons under the map still list the locked ones, and the second full run still found Dorćol disabled.

Concrete Escape's success in this run left the story at 4 hearts of 5, which matches the rule that a finished challenge copies its remaining hearts into the story.

## Not tested

A physical phone, a screen reader, Firefox, Safari, and the live site. Audio was unlocked by the gesture path; the test did not measure the frequency meters by ear. Creator playtesting has not happened. Do not call this build validated.
