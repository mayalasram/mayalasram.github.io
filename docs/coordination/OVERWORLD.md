# Walkable coast and audio audit

Branched from `19f34e5` (PR #82). PRs #79–#82 stay in place: the district sequencer, the sound toggle, the La Marsa plate, and ambience that starts on entry. This prototype does not replace those district plates.

## What the coast is

The Tunis world map is no longer only a marker you cycle. A character stands on a coast road. Arrow keys, WASD, AZERTY, a click or touch on the ground, and the four pad buttons all move that character. The sea blocks the west side. Buildings block the inland blocks. The road and sidewalks are open, with one crossing. Two vehicles loop on the asphalt. Two people can be talked to. Space or Enter at a green gate opens that district. The ferry opens Djerba. The district buttons move you to a gate; they do not skip the entrance. Leaving a district, or choosing Mainland map, returns you to the road where you were.

The picture is a compressed coast: gulf, sand, a palm, pines at Gammarth, blue windows toward Sidi Bou Said, a stone mark at Carthage, a shelter toward Le Kram, a crane shape at La Goulette, and a canopy on the Relais spur. It is one screen, not a streaming city.

## Audio that this run actually checked

Headless Chromium, `tools/overworld-audit.mjs`, 10 December 2026 (evening, Paris). SOUND ON, then Play as Zoufreya. No page errors.

| Place | Music | Ambience | Notes |
| --- | --- | --- | --- |
| Coast road | `COAST` on | `tone:sea`, 1 source | Original procedural bed. Steps counted (13) with the effects gain at 0.8 |
| Gammarth | `T01` | `gammarth.mp3`, 2 sources | File present, 360796 bytes |
| La Marsa | `LMS` | `la-marsa.mp3`, 2 sources | Coast music had stopped |
| Sidi Bou Said | `SBS` | `sidi-bou-said.mp3` | |
| Carthage | `CAR` | `carthage.mp3` | |
| Le Kram | `KRM` | `le-kram.mp3` | |
| La Goulette | `GLT` | `la-goulette.mp3` | |
| Relais | `T08` | `tone:road` | No field excerpt exists. The bed is original procedural noise |
| Djerba | `DJB` | `tone:island` | Same: no island recording in the game folder |
| Pause | off | 0 sources | Resume restored `COAST` and `tone:sea` |
| Sound off / on | cleared, then `LMS` again | clip restored | Checked inside La Marsa |

The two sources on a district clip are the existing crossfade of that one excerpt, not a second district score. Sound off reported `musicOn: false` and `sources: 0`. Returning to the road reported `COAST` and `tone:sea`.

All six excerpt files answered HTTP 200. They are the 36-second derivatives described in `tunis/audio/ambience/README.md`. This run did not listen to them, so it does not prove the offsets sound different.

Movement that passed: keyboard 156 → 184, sea wall held the character at x 80, a click walked them back, a pad button walked them again. The canvas was 688 px wide at 768×1024 and 350 px wide at 390×844.

An NPC line, “the blue doors are up the hill,” appeared after Space and was saved into the urban history.

## Not demonstrated

- Frequency Control, the Relais drive, and Harbour Hopper were not opened.
- The radio panel was not opened.
- Belgrade was not part of this run.
- Nobody listened on speakers. Levels and source counts are not a hearing test.
- Touch was emulated. A physical phone or tablet was not used.
- Click-to-walk does not find a path around a building. It walks in a straight line until a wall stops it.
- A vehicle can overlap the character for a moment. The character cannot step through the sea or a building.
- The coast does not scroll, drive, or carry weather.

Screenshots: `docs/coordination/screenshots/overworld-coast.png`, `overworld-tablet.png`, `overworld-phone.png`.
