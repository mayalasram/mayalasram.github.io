# Bug register

Severity: P0 data loss or a crash that stops progress. P1 broken play or a major block for keyboard, sound, or access. P2 friction. P3 polish.

## Fixed on this branch

| ID | Sev | What happened | Fix | Check |
| --- | --- | --- | --- | --- |
| AUD-1 | P1 | Character choice only listened to arrow keys when focus was already on a portrait. The world canvas is focusable. Space/Enter also focused the name field during the key, which can type a space or submit the form | `bdf13c3`. Arrows move portraits from window capture unless an input is focused. The name field is focused on the next turn. `arcades/src/input.js` ignores keys while `.cast-select-overlay` is open | Unit tests in `gf-core-preview/lab/selection.test.mjs` and `arcades/src/input.test.mjs`. Chromium: ArrowRight then Enter selects Vuk, value exactly `Vuk`, second card `aria-pressed=true`. Tunis: value exactly `Zoufri` |
| AUD-2 | P1 | The travel-bar Sound button clicked Journal ambient, then read `aria-pressed` before the async resume updated it. It treated that as off and dispatched `gf:journal-play`, which stopped the sound it had just requested. A second click could not recover | `89e6434` in `shared/shell/travel.mjs`. The click follows the button’s displayed state. Disabled controls are skipped, so a playing maze is not stuck behind a disabled ambient button | Chromium on `journal.html`: `aria-pressed` false → true → false. Label ended on “Sound off” |
| AUD-9 | P1 | `browser-audit` never mounted the game. The audit server sent `.mjs` as `application/octet-stream`, so Chromium refused the module graph and the boot screen never appeared | `d57b8c5`. Audit servers in `tools/*-audit.mjs` serve `.mjs` as `text/javascript` | `node tools/map-exit-audit.mjs` and the other three workflow scripts |
| AUD-10 | P1 | The sticky travel bar sat over the fixed sound button and took the click, so Journal and game sound could not be toggled from that control | `d57b8c5` in `shared/shell/travel.css`. The bar ignores pointer events; its buttons still receive them. The fixed sound control sits below the bar | Audio audit sound toggle |
| AUD-11 | P1 | Coastal Patrol, Sava Patrol, and the chases opened a quest dialog and a goal brief, both modal. The OK button was visible and did not receive the click, so the timer never started | `d57b8c5`. `openQuestDialog({ defer: true })`. `showModal()` runs when the brief’s OK handler starts the game | Map-exit patrol meter `3 hearts · 2 decoys`. Urban Help Hamma and drum escort |
| AUD-12 | P1 | Harbour Hopper’s spoken line constructed a second `AudioContext`. Tunis keeps one context per page | `d57b8c5`. `chatter` uses `existingContext()` from `shared/audio/output.mjs` and closes a context only when it created it | Audio audit: hopper contexts 1 |

## Open

| ID | Sev | Item | Why it was left |
| --- | --- | --- | --- |
| AUD-3 | P1 for “one game”, P2 if the two layers stay labelled | Room Tone rounds and the legacy campaign challenges are different activities. `status.mjs` still says several chapter puzzles are proposed even when a prop exists | Rewriting the rounds into the legacy games would change the creator’s chapter design. Recorded in `15_REMAINING_DECISIONS.md` |
| AUD-4 | P2 | At 320×568 the travel bar is two rows. With 136px of top padding, Help sits above the card and the intro line is fully visible. The card is taller than the viewport, so the lower biography and Confirm sit below the fold | Screenshot `screenshots/belgrade-select-320x568.png`. A one-row travel bar is a layout decision |
| AUD-5 | P2 | Passport export does not include Room Tone, maze, or standalone campaign saves | `journal/story/README.md` already says the story is not part of passport export. Exporting it would be a product decision |
| AUD-6 | P2 | Global Sound and the maze’s own Sound off are both on screen during play. This pass did not prove the travel bar mutes the maze’s own `AudioContext` | Maze screenshot shows both. Maze audio is not routed through `shared/audio/output.mjs` |
| AUD-7 | P2 | Chapter mechanics repeat: sliders, grids, ordered taps | They are solvable. Varying them is a design pass |
| AUD-8 | P3 | Some walk scenes reuse motifs. The walk README says so | Not treated as a defect |

## Looked for, not reproduced

- Silent guest identity write: existing guest tests still pass, and the studio shows “Check the storage agreement” when guest is clicked without the box.
- Story save clobber: `player.mjs` throws if `localStorage` changed since read, then keeps the run in memory.
- Wrong perspective tools: Nika and Zoufreya stay radio, Vuk and Zoufri stay camera.
- Chapter 11 with no effect: fold text and dawn callback differ for the three calls. Automated.
- Coté Bamboo invented contact: fields are empty strings.

No P0 was found in the paths that were run. That is not a claim that no P0 exists in an unopened challenge.
