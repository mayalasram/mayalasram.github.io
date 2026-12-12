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
| browser-audit CI | The audit server now serves `.mjs` as JavaScript, so the module graph boots. The travel bar no longer covers the game sound button. A patrol or chase goal is the only modal until OK, then the game dialog opens. Spoken chatter reuses the page AudioContext. The browser scripts follow the current labels, briefs, and Journal quit |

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

The `browser-audit` workflow, after the fixes above, was run locally with the same Playwright Chromium: `map-exit-audit.mjs`, `urban-audit.mjs` (31), `audio-audit.mjs` (31), and `climate-audit.mjs` (5). Each exited 0. The workflow’s Node checks (`model`, `validate`, `names`, `urban-save`, `save`, `studio-reunion`) also exited 0.

## Not done

No merge. No force-push of `main`. No edits on `chatgpt/*` branches. No production publish.
