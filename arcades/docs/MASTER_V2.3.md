# Love Belgrade — Master v2.3

Status of the playable slice on the development branch. This file is not a claim that the twenty-game catalogue is finished, and it is not approval to merge.

## Characters, 10 December 2026

After Play, Nika and Vuk are introduced with portraits, the new introductions, and the biographies already in this register. A display name can be typed, reset, and changed in Settings. Quest ids stay `nika` and `vuk`. See `docs/CHARACTERS.md`.

## GSB-01

10 December 2026. The spoken welcome is retired. Both games play Parallel Hearts, the 24 second GSB-01 v0.4 loop in `shared/audio/gsb01/`. It fades out when Play is pressed. See `docs/WELCOME_SOUND.md`.

## Controls, 10 December 2026

Space, Enter, and K are the contextual action in the street: talk, open, or take. In platform games, Space jumps. L uses the radio or the camera. M opens the map. Escape pauses. Arrows, WASD, and ZQSD move. Buttons are concrete bevels with a fluorescent focus ring. Not a merge approval.

## Neon Concrete

10 December 2026. Buttons, dialogue, and contours use `assets/girvinia-tokens.css`. Trg stays a concrete street. Pink marks a main lead. Blue marks a side lead.

## What this build is

A browser game in `arcades/`: HTML, CSS, modular JavaScript, Canvas 2D, Web Audio, and `localStorage`. No Phaser, Vite, backend, account, or analytics. Created and developed by Girvinia_Floow.

The canvas is 480×256 with 16px tiles. That is a deliberate adaptation of the 480×270 / 32px note, so a square of buildings and a street fit the width. Sprites are 32×48, drawn from `assets/sprites/cast.png` and `assets/sprites/props.png`. Those PNGs are original pixel art made for this slice. They are not tracings of `assets/references/characters.png` or `world.png`. The reference boards stay in the repo as references.

## Provenance

| Piece | Status |
| --- | --- |
| `docs/recovery/Girvinia_Master_v2.1_original.zip` | Preserved original. SHA-256 `48aa849c0c6ffc1156924d50c61de0a1c9a9200348c2a004ba9e36b5abf4a364`. Not executed as the game. |
| `docs/recovery/playable-core/` | The v2.3 playable-core supplement, copied unchanged. New prototype, not historical source. Its own save key is `girvinia.belgrade.core.v1`. |
| `docs/legacy/games.json` and `GAME_DESIGN_BIBLE.md` | The old 100-game catalogue. Reference only. Not loaded. |
| `data/` and `src/` | Written for this slice. Shopping List is a reconstruction: it is not a file in the 100-game catalogue. |
| Concept PNGs | References. Nika's radio and Vuk's camera follow the approved assignment. The concept sheet pairs those objects the other way and is not the production assignment. |

If `girvinia.belgrade.v1` is missing and a valid core save exists, the story loader reads the hero, room, hearts, notes, and bag once. It does not delete the core key. If a story save exists, it wins.

## Playable now

- Both characters are introduced before a new game. Nika carries the radio. Vuk carries the camera. The story under them is the same.
- Trg Republike, DIMM, Drugstore, Zemun, and Čukarica are walkable. Other catalogue names are buttons marked under development.
- Movement is four directions, no diagonal. Arrows, WASD, E, Space, Esc. On-screen buttons. Tab still moves browser focus.
- Ana (main lead), Baka Zora (side list, then she leaves on a bicycle), Neda (cigarette trade), Luka (side clue, then he leaves), Marko the DJ, Mila (key), Dragan, and Petar. Marko the DJ is not the mustard skater from the old notes. Nikola, Lena, and Mira are not in this slice.
- Markers: a tall rose `!` for a main lead, a shorter steel-blue `!` with a bar for a side lead, a small bubble for talk. The shape differs, not only the colour.
- Inventory, five hearts, a rakija cycle of three, one luck token maximum, journal, quests, photos, Music Passport, Echoes, stats, and sound settings.
- Grandma's Shopping List at the kiosk, after Baka Zora has spoken and the three items are in the bag.
- Frequency Control at DIMM. Targets are bass −6, mid −6, treble +6. Then Echo `E-DIMM-01`, "The tone that stays."
- Concrete Escape at Drugstore: one gap, two blocks, a checkpoint. Failing or leaving does not change story hearts. Finishing copies the challenge's remaining hearts into the story. The dust mote is drawn and does not collide.
- One Echo. Music Passport stamps are short checked facts already in `data/music-passport.json`. No SoundCloud embed and no copyrighted track.

## Not done

Seventeen primary games, nineteen Echoes, endings, Keep the Groove, The Last DJ, and deep versions of the locked districts. Most proposed NPCs are absent. Sprite sheets have two walk frames for the heroes and one frame for each NPC, not the longer animation sets in the old bible. The world map is a labelled travel menu plus a dot map, not a continuous street between all twenty names. Concrete Escape has no separate retry screen. These are unfinished on purpose.

## Audio that actually plays

- Music bus: four square notes, A3 C4 E4 G4 (220, 261.63, 329.63, 392 Hz), about 0.42s apart, peak gain 0.02. Original synthesis.
- Ambience bus: looping stereo noise, lowpass 700 Hz on the street and 280 Hz in the clubs.
- SFX bus: blip, glass, chime, and the frequency chain.
- Frequency chain: sines at 100, 1000, and 6000 Hz, each through a gain of 0.035, then a lowshelf at 150 Hz, a peaking filter at 1000 Hz with Q 1, a highshelf at 4000 Hz, and an analyser (`fftSize` 256, smoothing 0.75) into the SFX bus.
- Buses have their own volumes and a mute. Sound starts after a gesture. No samples are shipped in this slice.

## Saves

`girvinia.belgrade.v1`, schema 1. The demo path contains `/demo/` and never calls `writeStory` or `clearStory`. Tunis is untouched and uses `girvinia.tunis.v1`.

## Conflict notes kept on purpose

- v2.1 "do not implement" and the Phaser / IndexedDB plan are historical. This slice was authorized later. Merging to `main` still waits for the creator.
- The 100-game catalogue is not the target. The target named for this recovery is 20 games and 20 Echoes. This slice ships 3 and 1.
- `see_you` is a farewell in the greeting file. Marko's line uses `hello` instead.

## Lot 01C — Tower Climb

B34 is playable from Gardoš on the city map. The location id stays `gardos`. Completion is `platform.B34` in `girvinia.belgrade.v1`. Five photograph fragments assemble at the summit. The Forgotten View is one Memory Collection photograph and is not granted twice. The Tunis save key is not written.
