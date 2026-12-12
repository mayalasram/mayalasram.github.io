# Feature inventory

Counts below are from source. A test or a browser run is named when one happened. “Untested” means the code exists and was not exercised in this pass.

## Pages

| Entry | Class | Evidence |
| --- | --- | --- |
| `journal.html` | Implemented, browser-verified | Chromium 1440×900, 320×800, French switch, sound toggle. Screenshot `screenshots/journal-1440x900.png` |
| `arcades/index.html` | Implemented, critical path verified | Boot, keyboard select Vuk, confirm. Page errors: none in that run |
| `tunis/index.html` | Implemented, critical path verified | Boot, keyboard select Zoufri |
| `gf-core-preview/lab/index.html` | Implemented, partially verified | Home, Profile, guest click. Guest does not proceed without the storage checkbox. Screenshot `screenshots/studio-guest-1280x800.png` |
| `shared/walk/index.html` | Implemented, partially verified | Djerba island view and Belgrade Trg opened. Other stops covered by `shared/walk/atlas.test.mjs` connectivity, not by a visit |
| `shared/walk/gallery.html` | Implemented, untested in the browser | Linked from the Journal as “157 locations” |
| `shared/places/index.html` | Implemented, untested in the browser | Directory module has tests in `shared/places/cards.test.mjs` |
| `journal/story/index.html` | Implemented, untested in the browser | Spoiler reader. Separate from playable Room Tone |
| `journal/story/play.html` | Implemented, chapter 1 verified | Nika, 390×844, hint and first control present |
| Portfolio pages `index.html`, `demarche.html`, `recherche.html`, `works.html`, `shop.html`, `map.html`, `parcours.html` | Left untouched | Not part of the game audit. Not modified |
| `tunis/demo/`, `arcades/demo/`, `arcades/docs/recovery/playable-core/` | Prototype / preserved | Recovery core has `test.mjs`. Not opened in the browser |
| `tunis/guests/index.html` | Implemented, logic tested | `tunis/guests/duet.test.mjs`, `tunis/zou/logic.test.mjs`. Page not opened in the browser |

## Worlds and maps

| Surface | Class | Notes |
| --- | --- | --- |
| Tunis atlas, 87 stops, 12 lines | Implemented. Connectivity verified by test. Two views opened | Mainland lines 01–08 plus island lines 09–12. Distances are compressed. The UI says so |
| Djerba, 13 stops | Implemented. Island diagram opened | airport, mellita, houmt, erriadh, bourgo, midoun, sidi-mahrez, temlel, tezdaine, aghir, guellala, ajim, kantara. Night, courtyards, fishing and every quest were not each played |
| Belgrade atlas, 70 stops, 8 lines | Implemented. Connectivity verified. Trg walk opened | Includes Danube, Zemun, Grocka, Smederevo, Sremski Karlovci, Novi Sad |
| Belgrade `world.json` | Separate campaign list | 21 rooms, 7 `playable`. Not the atlas |
| City / neighbourhood / street / interior | Implemented in `shared/walk` and campaign maps | Neighbourhood and street were not each clicked for every district |
| Open lock vs win tick | Implemented and unit-tested | `badge()` in `shared/walk/atlas.test.mjs` |

## Story

| Piece | Class | Notes |
| --- | --- | --- |
| 20 mandatory chapters | Implemented as Room Tone rounds | Solver wins all 20 for both cities and all 3 studio calls |
| 20 Echo texts | Implemented as chapter copy | Unique strings in `book.mjs`. Campaign file `arcades/data/echoes.json` has one echo, `E-DIMM-01` |
| 4 acts | Implemented | The Unfinished, Parallel Lives, The Unexplained, Leave the room running |
| 4 perspectives | Implemented and separated | Nika/Zoufreya radio, Vuk/Zoufri camera. Tested in `continuity.test.mjs` |
| 3 studio choices | Implemented | Finish the take, leave a coffee note, give them space. Chapter 12 fold and chapter 20 callback change. Tested |
| 3 endings | Implemented | Let them go, ask for one more morning, walk as friends |
| 36 combinations | Automated | 36 unique `ending()` texts. Not hand-played |
| Optional sides | 39 index rows in `sides.mjs` | An index row is not proof the encounter is in the running game. `story/README.md` says this |
| Final written answer | Implemented as unsaved | Empty answer becomes “I left room.” Text is not stored |
| Story Room reader | Separate spoiler view | Not the playable route |

`status.mjs` “In the build” often means a related object exists while the puzzle is still described as proposed. Examples: Belgrade 17 and 18 are walkable routes whose reflection and exhibition puzzles are proposed. Tunis 1 says the tea glass exists and the reflection puzzle is proposed. Room Tone still offers its own short round for every chapter. Those rounds are not the legacy challenges.

## Characters

| Who | Class |
| --- | --- |
| Nika, Vuk, Zoufreya, Zoufri | Rendered on the chooser and in Room Tone. Keyboard path verified for Vuk and Zoufri |
| GF creator on the Journal bench and maze aside | Rendered. Recorder, seated. Not redrawn |
| Hamma, Psypo, Gigi, El Padre, Ryder, Lil' Jack, Cxstello, Miki, officer, maze runner | Palettes exist in `shared/characters/sprites.js` and are referenced from guest, chase, street, or maze modules. Not each opened in the browser |
| DNA families Lily, Circuit, Numerical, Bloom | Lab identity. Family lock is enforced in `identity.mjs` and `identity.test.mjs`. The lab screen was not used to spend the one family change |

## Mini-games

| Game | Class |
| --- | --- |
| Midnight Maze | Running. Chromium reached `data-state=playing` after the goal brief. Screenshot shows dots, cops, a pink heart, 1 life, 0/97, throw and pause. Stun timing is unit-tested for 15 seconds in `journal/night.test.mjs`. A full clear, tomato hit, and restart were not played |
| Room Tone rounds (align, sum, eq, run, maze, stairs, dial, rings, pairs, drums, choice, fold, carry, loop, memory, groove, mirror, route, splice, dawn) | Solver-verified for both cities and 3 calls. Chapter 1 align was opened in the browser |
| Belgrade BL-SHOP, BL-FREQ, BL-ESCAPE | Marked implemented in `arcades/data/games.json`. Not played this pass. Seventeen other slots are reserved, not loaded |
| Tunis Frequency Control, Relais Run, Harbour Hopper, tower, cistern, bouquet, terrace, pottery | Present in campaign and demo modules. Logic tests cover hopper, tower, bouquet, terrace, EQ inverse, Gigi placement, El Padre fade, Eddisco one-cut reward. Not played in the browser |
| Eddisco Secret Vibes, Emine, Djerba night | Landed in the baseline commit. Logic tests exist. Not played through |
| Legacy `arcades/docs/legacy/games.json` | Documented only. `games.json` says it is not loaded |

## Systems

| System | Class |
| --- | --- |
| Saves: `girvinia.belgrade.v1`, Tunis save, `gf.roomtone.1`, GF Core `gf:save:v1` | Separate. Tested by their own files. See `10_SAVE_AND_RECOVERY.md` |
| Guest | Ephemeral. Studio requires a checked storage agreement. Story guest is memory-only. Existing tests say guest writes do not hit local storage |
| Portable Passport | Local locked identity. Room Tone progress is not in the export. Flagged, not changed |
| Sound | Web Audio plus travel-bar proxy. Journal toggle verified twice. Maze has its own Sound off as well |
| English and French | `shared/locale/fr.json` and `lang.mjs`. Journal primary button switched to French in Chromium. Not every generated line was compared |
| Community forms | Visible on Journal and walks. No payment, no new tracker added |
| Coté Bamboo | Contact fields empty in `shared/places/directory.js`. Card test expects that |

## Dependency sketch

```text
Journal
  ├─ Studio (gf-core-preview/lab) ─ guest | local profile ─ world iframe
  ├─ Room Tone play.html ─ book/score/round ─ local story key or memory
  ├─ Story Room index ─ read only, no save
  ├─ Walk atlas ─ no player save
  ├─ Love Tunis / Love Belgrade standalone ─ their own save keys
  └─ Midnight Maze ─ gf:maze:v1
```

Campaign progress, story progress, and GF Core profiles are different keys. Winning a side quest does not complete a Room Tone chapter.
