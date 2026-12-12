# Bug register

Severity: P0 data loss or a crash that stops progress. P1 broken play or a major block for keyboard, sound, or access. P2 friction. P3 polish.

## Fixed on this branch

| ID | Sev | What happened | Fix | Check |
| --- | --- | --- | --- | --- |
| AUD-1 | P1 | Character choice only listened to arrow keys when focus was already on a portrait. The world canvas is focusable. Space/Enter also focused the name field during the key, which can type a space or submit the form | `bdf13c3`. Arrows move portraits from window capture unless an input is focused. The name field is focused on the next turn. `arcades/src/input.js` ignores keys while `.cast-select-overlay` is open | Unit tests in `gf-core-preview/lab/selection.test.mjs` and `arcades/src/input.test.mjs`. Chromium: ArrowRight then Enter selects Vuk, value exactly `Vuk`, second card `aria-pressed=true`. Tunis: value exactly `Zoufri` |
| AUD-2 | P1 | The travel-bar Sound button clicked Journal ambient, then read `aria-pressed` before the async resume updated it. It treated that as off and dispatched `gf:journal-play`, which stopped the sound it had just requested. A second click could not recover | `89e6434` in `shared/shell/travel.mjs`. The click follows the button’s displayed state. Disabled controls are skipped, so a playing maze is not stuck behind a disabled ambient button | Chromium on `journal.html`: `aria-pressed` false → true → false. Label ended on “Sound off” |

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
