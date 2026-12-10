# Coordination changelog

## 10 December 2026 — side-view city maps

Love Tunis and Love Belgrade city maps are walkable side streets. Arrows, WASD, and ZQSD move the player. Space or Enter opens the door in front of them, and the place buttons still travel immediately. A player who has not moved still enters the current place. Love Tunis puts Back to Journal above the page, in the same spot as Love Belgrade. A district can be left from the left edge, the City map button under the picture, or M. Love Belgrade’s touch pad has the same City map button, including from a shop, a puzzle, or a conversation. Headless Chromium: 49 map-exit checks passed, and Space at the left edge of Gammarth stayed on the world map.

## 10 December 2026 — shared onboarding and modal input safety

Both Love Tunis and Love Belgrade now use the same full-screen character selector with explicit character selection followed by display-name confirmation. Arrow keys move between characters; Space/Enter selects the focused card; mouse clicks select cards; the name is entered and separately confirmed. The welcome screen always requires an explicit SOUND ON or SOUND OFF choice; the old Skip button no longer silently selected sound on. The shared boot adds the same full-screen welcome class to both games so their intro layout is consistent. A shared modal pointer guard blocks clicks outside the active welcome, character selector, dialogue, pause, settings, or menu panel. Both game entry points install and clean up the guard. Browser audit scripts were updated to exercise keyboard and mouse selection and outside-click shielding. The first browser run found that the modal guard needed window-capture interception and a Tunis test needed to target the primary canvas rather than the portrait canvas; both have been corrected. Automated browser execution is pending; do not treat these source changes as browser-verified until the new audit run passes.

## 10 December 2026 — map exit

Love Belgrade drew the city map in the panel under the still-visible street. Opening the map now hides the street canvas and listens for Space and Enter on the window, so the selected place opens even when the game canvas had focus. Standing in a doorway uses the door before a nearby conversation. Headless Chromium: Space at the Trg city-map door showed only the schematic, Enter returned to Trg Republike, Enter opened Ana’s line, and Space continued it. In Love Tunis, Space entered Gammarth, Space opened a conversation, and M returned to the world map with a single canvas. `shared/gameplay/platform.js` and `arcades/src/save.js` were not edited.

## 10 December 2026 — pixel plates and local weather

Cached district plates for Tunis and Belgrade, with dawn, morning, afternoon, sunset, and night baked in. Rain, fog, wind, and a short crossfade are drawn on top. Weather noise uses the existing ambience bus. Save files and `shared/gameplay/platform.js` were not edited. Headless Chromium kept a 16.5 ms frame on La Marsa and reported no page errors.

## 10 December 2026 — urban encounters

Fetched `main` at `d905ed8` (pull request 44, the Hamma registry). Pull requests 40–43 were already in that history: the contribution form, the platform runner, enemy silhouettes, and checkpoint flags. `tunis/core/explore.js` had no conflict markers. The new street module is called from the existing district loop so the cellar and the ally dialogue stay in place. `shared/gameplay/platform.js` was left to ChatGPT.

## 10 December 2026 — Grok audio and map lot

Inspected `main` at `8d50799` (merge of ChatGPT visual fluidity, including the coast map and the ambience restart). No open pull requests. ChatGPT's branch pointed at the same parent as that merge.

Corrected:

- Sound off stopped the bed and sound on often started the next graph after the click, or not at all.
- Entering a Tunis district threw `ellipse` with six arguments, so the coastal clip never started.
- Harbour Hopper and Tower Climb opened a second `AudioContext`.
- The welcome context and the game context overlapped, and a pointer-down listener created a game context even after SOUND OFF.
- Pause used `display:grid` inline, so the `hidden` attribute did not dismiss the menu.
- Escape in a Tunis district both left for the map and opened pause.

Implemented:

- One context per world. Master mute is bus gain. The bed remains until the scene changes.
- Illustrated maps, district paint, and the active character drawn in the platform games.
- Play again next to Return to map on Tunis completions.

Tested in headless Chromium. Merged with `origin/main` through `f18f6fe` (ChatGPT lots through pull request 42, including the community form and the platform runner). The schematic Belgrade map, hidden rooms, differentiated enemies, and the runner stayed. District paint, the shared audio graph, named platform actors, and the character clothing marks stayed from this branch. The same 25 headless checks passed on that tree. No Google Drive upload was possible from this session.
