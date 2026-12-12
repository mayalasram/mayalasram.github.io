# Executive summary

Audit branch `qa/girvinia-full-audit`, started from `origin/gf-world-integration` at `a15d923fabb2df14d8fe2f3c03fdba7288cb3137` (QA21, 12 December 2026, 09:21 +0100). That tip matched the known baseline. No newer commits were on the branch. Nothing here was merged, and `main` was not pushed.

## What this build is

Girvinia’s Arcades is a two-city listening game on top of a portfolio Journal. The walk atlas has **87 Tunis stops (13 of them on Djerba) and 70 Belgrade stops, 157 in total**. Those counts come from `shared/walk/routes.js` plus `shared/walk/island.js`, and `journal/story/continuity.test.mjs` locks them. Belgrade’s older `arcades/data/world.json` is a different list: 21 campaign rooms, 7 marked playable. It is not the 157.

Room Tone is a 20-chapter story with 4 acts, 4 perspectives, 3 studio choices and 3 endings. The 36 combinations produce 36 different texts in automated tests. Optional Tunis rewards add echo lines. They do not change the ending and they are not written into the story inventory.

## What was verified

- Node: 110 tests, 0 failures, including the previous suite plus character-select, input, and continuity tests. Command is in `14_CHANGELOG.md`.
- Headless Chromium 131 (Playwright), emulation only: Journal, French switch, sound toggled off→on→off, Room Tone chapter 1 as Nika, keyboard selection of Vuk and Zoufri, Djerba island map, Belgrade walk, studio guest gate, Midnight Maze after its goal brief. Results: `docs/audit/browser-results.json`. Screenshots: `docs/audit/screenshots/`.
- Journal had no horizontal overflow at the 12 widths that were actually measured. Heights were not the full device matrix. See `03_DEVICE_TEST_MATRIX.md`.

## What was fixed

| Commit | Change |
| --- | --- |
| `28358c7` | Records the baseline SHA before edits |
| `bdf13c3` | Keyboard character selection works when focus is not already on a portrait. Space/Enter no longer moves into the name field during the key. World movement ignores keys while the chooser is open |
| `89e6434` | Travel-bar Sound no longer reads a stale state and then stops the ambience it just started. Language control sits in the chooser panel. Browser evidence added |

## What this pass did not do

No physical device. No claim that every stop, legacy challenge, or ending was played by hand. Chapter 1 of Room Tone was opened in the browser. The other 19 rounds were won by the automated solver in `journal/story/play.test.mjs`, not by a person. `journal/story/status.mjs` still marks a large part of the Belgrade campaign spine as proposed, and several Tunis lines as only partly present. That split is real. It was left in place.

## Opinion

This is a distinctive, playable prototype with a clear Journal, a real map, and a story whose rules hold together. It is suitable for a **guided external playtest** on desktop Chromium: Journal, one walk, Room Tone, and the maze. It is not a release candidate, and it is not ready to be described as tested on phones.

## Scores

Out of 10, from this pass only. No user research. Limits are in `13_PROFESSIONAL_GAME_REVIEW.md`.

| Area | Score |
| --- | --- |
| Art direction | 8 |
| Character design | 7 |
| Animation | 6 |
| Narrative | 7 |
| Gameplay | 6 |
| Game feel | 6 |
| Audio | 6 |
| UX | 7 |
| Mobile usability | 5 |
| Accessibility | 6 |
| Technical stability | 7 |
| Performance | 5 |
| Replayability | 7 |
| Cultural relevance | 7 |
| Originality | 8 |
| Commercial presentation | 6 |
| Funding readiness | 5 |
