# Room tone · working continuity 1

The Journal Story Room is an independent branching script reader. It has no storage, analytics, authentication, campaign gates or save effects. Order is editorial. No new game IDs replace legacy IDs. Edit book.mjs for both chapter routes and their shared Echo and consequence. Edit sides.mjs for optional actions, payoffs and return chapters. Reader labels every proposed branch as a draft.

## Source boundaries

- Belgrade sources include arcades/data/games.json, echoes.json, dialogues.json, scenes.json and the studio outcomes in arcades/src/main.js. BL-SHOP stays a side quest. BL-FREQ retains E-DIMM-01. BL-ESCAPE, the tower, underpass and studio are existing mechanics. The seventeen seconds, the reveal, new scenes, transitions and endings are proposed.
- Tunis sources include tunis/core/data.js, street-life.js, shared/gameplay/levels.js, lots-01c.js and tunis/worlds/djerba/play.js. T01, T08 and T15 keep their live identifiers regardless of chapter number. Nour remains fictional. The delivery opens DJ03. The flower choice only changes a detail. No city needs the other save.
- The optional index includes the quests from shared/encounters/model.js and island activities. An index entry is not proof of an implemented encounter. Miki stays provisional. The jewellery artist is confined to Tunis and its island. No link is required to progress.
- At the end either perspective can give space, invite another conversation or choose friendship. An empty text answer is valid. The final question has no grading, persistence or external processing. The 36 perspective, studio and ending combinations are variations of three conclusions.

## QA19 · playable route

Open play.html from the Journal or Main story on either campaign map. The reader remains a separate spoiler view. score.mjs adapts the original book into required scenes without making artists or businesses mandatory. round.mjs contains short interactive adaptations, independent of the legacy free-roam challenges. The 20 chapters share mechanics across cities. Chapter 11 changes the fold in 12 and the callback in 20. Every confirmed win adds one story token. Chapter 20 asks for the original strip. Echoes are optional text and synthesized motifs, with three additional Tunis lines if the active map inventory contains the associated side rewards.

Local progress uses versioned gf.roomtone.1 keys, separate from old saves. The direct local route shares its perspective with the direct map. Integrated profiles use their own campaign slot. Guest progress lives only in the current document. The final typed line is never saved. The story is not part of passport export. Run node --test journal/story/play.test.mjs to exercise the round handlers and story transitions. Hédi’s SoundCloud player is external and opt-in. No audio is copied.

## QA25 · Room Tone

The Journal opens the standalone story. The two campaigns open it after character setup, except direct island arrivals and test builds. Return to the map to explore optional encounters. Demo files remain available by URL and are not private.

The 20 scenes use takes.mjs for bilingual lines and film.mjs for animated staging. The locations, speaker, clue and character intent guide each shot. Chapter 11 preserves the branching decision. Chapters 12 and 20 recall it. The final answer stays in memory. Action and calm share the existing chapter checkpoint, item list and endings. Changing mode restarts only the current take.

Use arrows, Space, X or the on-screen controls. P pauses. Input and visibility listeners are released on exit. Run node --test journal/story/*.test.mjs to exercise progression, motion and choices. Simulations do not establish device compatibility or subjective difficulty.

## QA26 · First arrival

Each new story perspective opens on a fictional lost bag incident. Belt geometry and checkpoints live in belt.mjs, the Canvas renderer in terminal.mjs and input in arrival.mjs. Drag from the left half or use the slider, then tap the right half or the jump button. A quick upward stroke also jumps. Keyboard uses left/right and Space. Gold tags are an optional run score. Reaching the green case plays the reunion. Confirming or skipping writes only a separate gf.arrival.1 marker per save. Guests keep that marker in memory. Existing chapter progress bypasses first arrival. Replay from Chapters & objects. Reset by returning to the map before confirming. No changes to earlier save formats.

Rollback baseline ff7e04c92a7cd055070000e664ff27a6823a4ced. Restore its code on a new branch. Old clients ignore the new marker.
