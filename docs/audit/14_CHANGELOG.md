# Audit changelog

## Baseline

Branch `qa/girvinia-full-audit` was created from `origin/gf-world-integration`.

| | |
| --- | --- |
| SHA | `a15d923fabb2df14d8fe2f3c03fdba7288cb3137` |
| Subject | QA21 · Eddisco Secret Vibes, Emine greeting and Djerba night walks |
| Author | Maja Lasram |
| Commit time | 2026-12-12 09:21:11 +0100 |

The remote tip matched the known baseline. No newer commits were on `gf-world-integration` when this branch was created. Commit `28358c7` records that SHA and does not change the game.

## Fixes

| SHA | What changed |
| --- | --- |
| `28358c7` | Baseline note only |
| `bdf13c3` | Keyboard character selection. Arrows work when focus is off the portrait. The name field waits until Space or Enter has finished. World input ignores keys while the chooser is open. Continuity tests lock 87/13/70/157, the four tools, the 36 endings, and the chapter 11 consequences |
| `89e6434` | Travel-bar Sound follows the label instead of a stale `aria-pressed`, so Journal ambient can turn on and off. Language control moves into the chooser panel. Top padding leaves more room under the travel bar. Browser script, JSON, and screenshots |
| `d57b8c5` | The audit server now serves `.mjs` as JavaScript, so the module graph boots. The travel bar no longer covers the game sound button. A patrol or chase goal is the only modal until OK, then the game dialog opens. Spoken chatter reuses the page AudioContext. The browser scripts follow the current labels, briefs, and Journal quit |
| `720ea81` | The map-exit script focuses the map canvas before Enter or Space, and focuses the name field before confirming a character. On Playwright 1.66 the portrait could still be focused, so Enter selected the card again. GitHub’s `browser-audit` on `c8a00a6` stopped with the street canvas hidden |
| `81266ea` | The workflow audits close Room Tone with Back to map. QA26 on `main` opens that dialog when a character starts, and map keys do nothing while it is open |
| `1ea7992` | The Sava crossing check drags the side map when Walk left is hidden. QA26 hides those buttons on a coarse pointer |

## Tests run after the fixes

Node, from the repo root, 110 passed, 0 failed:

```text
node --test shared/walk/atlas.test.mjs shared/walk/release.test.mjs shared/map/overview.test.mjs shared/shell/travel.test.mjs shared/characters/names.test.js shared/community/validate.test.js shared/encounters/model.test.js shared/gameplay/lots-01c.test.mjs shared/locale/lang.test.mjs shared/places/cards.test.mjs shared/render/climate.test.js shared/render/district-art.test.mjs journal/story/play.test.mjs journal/story/continuity.test.mjs journal/night.test.mjs journal/scenes.test.mjs arcades/src/save.test.mjs arcades/src/input.test.mjs arcades/src/studio-reunion.test.mjs arcades/docs/recovery/playable-core/test.mjs tunis/guests/duet.test.mjs tunis/worlds/djerba/logic.test.mjs tunis/zou/logic.test.mjs tunis/core/urban-save.test.mjs gf-core-preview/lab/*.test.mjs
```

Browser, emulation only:

```text
PLAYWRIGHT_PATH=/tmp/pw/node_modules/playwright/index.mjs node tools/girvinia-audit.mjs
```

Playwright is not a project dependency. The script serves the repo on `127.0.0.1` and writes `docs/audit/browser-results.json` plus `docs/audit/screenshots/`. The last run was 19 checks, 19 passed, Chromium 131 headless.

`urban-audit.mjs` (31), `audio-audit.mjs` (31), `climate-audit.mjs` (5), and the workflow’s Node checks (`model`, `validate`, `names`, `urban-save`, `save`, `studio-reunion`) each exited 0 on the earlier local Playwright. `map-exit-audit.mjs` was run again on Playwright 1.66, the headless shell the workflow installs, and exited 0. That script now focuses the map before Enter, and focuses the name field before confirming a character. On that Chrome build, focus can otherwise stay on the travel bar or the portrait, and the key never opens the street.

The workflow checks the pull request after merging it with `main`. QA26 on `main` opens Room Tone when a character starts or continues. Map keys do nothing while that dialog is open, so the street canvas stays hidden. The four workflow scripts close Room Tone with Back to map before they use the city. On a coarse pointer, QA26 hides the side-view Walk buttons and dragging the map walks instead, so the Sava crossing check drags when those buttons are hidden. Against that merge, on Playwright 1.66 with `CI=true`: `map-exit-audit.mjs` exited 0, `urban-audit.mjs` 31 passed, `audio-audit.mjs` 31 passed, and `climate-audit.mjs` 5 passed.

## Not done

No merge. No force-push of `main`. No edits on `chatgpt/*` branches. No production publish.
