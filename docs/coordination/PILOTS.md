# Artistic pilots — Novi Beograd and La Marsa

These two places are the comparison set for the next design system. Other districts keep their current plates and ChatGPT's district sequencer from PR #79.

## What each pilot is

Novi Beograd was a locked name on the Belgrade map. It is now one walkable room, `novi`, with a map door back to the city. The plate is night rain: long slab blocks, a repeated window grid, a lit gap under the slab, wet asphalt, and a small green interaction lamp. Rain, the pink sign pulse, and a passing headlight are drawn in front of the character as thin strokes. The walkable street stays open.

La Marsa stays district `LMS`. The plate is a fixed golden afternoon: low sun, gulf band, sand, a palm, a plaster cafe, and a mosaic curb. Gameplay blocks, the neighbor, and the arcade door are still drawn on top, so the door and the character stay readable. Laundry and a sea glint move in the front pass. Other Tunis districts are unchanged.

## Audio

Belgrade still uses the existing context and the three buses. In `novi` only, a low triangle drone and a short minor lead play on the music bus, and a looping rain buffer plays on the ambience bus. Footsteps call a short splash on the sfx bus. Leaving the room stops that score and restores the street or club bed. The four-note motif is not started in this room.

Tunis still uses `startMusic` and the profiles from PR #79. La Marsa keeps that sine pattern and adds two held, panned sine tones (the root and a fifth). The existing `la-marsa.mp3` clip remains the ambience. Walking in La Marsa schedules a short step on the sfx bus. Other districts do not get the extra tones.

## Test that was actually run

Headless Chromium, `tools/pilot-check.mjs`, 10 December 2026 (Paris evening). SOUND ON, then Play. No page errors.

Novi Beograd, desktop 1280×800, save room `novi`:

- Plate `novi-beograd`, climate `night:rain`.
- Music on, pre-fader level 0.0083, context `running`. Ambience gain 0.8, rain level 0.0144. A splash was scheduled (`splashAt` about 5.0).
- Average frame 16.1 ms over 30 frames.
- At 390×844 the canvas was 368 px wide.

La Marsa, after Play as Zoufreya:

- Plate `la-marsa`, climate `afternoon:clear`.
- Music profile `LMS`, 2 held voices, level 0.0128. Ambience URL `audio/ambience/la-marsa.mp3`, 2 sources. Three step events, sfx gain 0.8.
- Average frame 16.1 ms.

A second Novi Beograd capture used `prefers-reduced-motion: reduce`. The rain streaks and the headlight are skipped in that mode. This run did not count the pixels to prove the streaks were absent.

These levels show the graph is producing energy. They are not a person listening on speakers. The pictures are `docs/coordination/screenshots/pilot-novi-beograd.png`, `pilot-la-marsa.png`, `pilot-novi-phone.png`, and `pilot-novi-reduced.png`.
