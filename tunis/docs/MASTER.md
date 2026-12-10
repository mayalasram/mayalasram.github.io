# Master — Tunis

Creator: Maja Lasram. Developer alias: Girvinia_Floow. Love Belgrade is a separate project and is not edited here.

## Characters, 10 December 2026

After Play, both people are on screen with a portrait, an introduction, traits, and a tool. A display name can be typed, reset, and changed later in Sound settings. The save still stores `Zoufri` or `Zoufreya`. See `docs/CHARACTERS.md`.

## GSB-01, 10 December 2026

The spoken welcome is retired. Both games play Parallel Hearts, the 24 second GSB-01 v0.4 loop in `shared/audio/gsb01/`. It fades out when Play is pressed. See `docs/WELCOME_SOUND.md`.

## Controls, 10 December 2026

Space, Enter, and K talk, take, or open what is nearby. In platform games, Space jumps. L uses the camera or the radio. M returns to the map. Escape pauses. Movement is arrows, WASD, and ZQSD. A focused menu button no longer swallows Space. Nour’s first line is “Ennawar ybi3 fennawar?”

## Neon Concrete, 10 December 2026

Interface colors come from `assets/girvinia-tokens.css`. Districts keep their own sand, sea, and walls. See `assets/VISUAL_REFERENCE.md`.

## Approved

- An independent Tunis project on the free static site.
- Loop: map, district, ally, item, door, arcade, map. Revisits allowed.
- Zoufri carries a camera. Zoufreya carries a radio.
- Twenty arcades and twenty Echoes are the long plan. The ending is not fixed.
- Named future allies from the 2026-12-10 foundation: Emine (EQ), Briki (synthesis), Ryder (scratch), Lil Jack (mixing), Guediri (bicycle), Pecha and Ghassen (sound system). Café games: chkobba, rami, belote.
- A Walk in La Marsa, original recording by Maja Lasram, is the northern-coast ambience. The master is not published.
- Soft Pixel Brutalism / Concrete Vinyl. Tokens in `theme.css`.
- Demo Standard, 2026-12-10: every arcade gets a standalone, documented demo that reuses the canonical module and does not write the story save.
- Local save key `girvinia.tunis.v1`.

## Proposed

- Echoes E01 and E08, and the rest of the narrative.
- Arcades not built yet: platformer, maze, cycling, synthesis, vinyl scratching, DJ mixing, chkobba, rami, belote.
- Districts named in the foundation and not built as places yet: Saf-Saf, Carrefour as its own map, Aouina, Lafayette, centre-ville, Bourguiba, Medina, Bab Souika, Djebel Jelloud, Rades, Hammam Lif, Borj Cedria, Hammamet.
- A music piece on the music bus. The bus exists. No piece is loaded.
- Final art sprites. Current drawing is geometric.

## Implemented in 0.1.2

- T01 Frequency Control and T08 Relais Run, in the world and as `demo/T01-frequency-control/` and `demo/T08-relais-run/`.
- Walkable districts with closed arcades: La Marsa, Sidi Bou Said, Carthage, Le Kram, La Goulette.
- Camera and radio actions, pink hearts, neon door, grain from `theme.css`.
- Ambience, music, and effects buses. Music is silent. Effects are short oscillators. Coastal clips are the six files in `audio/ambience/`.
- Journal page embed. Existing Journal game left below it.

## Tested on this branch, 10 December 2026

Headless Chrome on a local server:

- Skip, meet both characters, open Djerba, talk to Nour, finish one bouquet, ride the lower lane, keep the spare flower.
- The save kept echo `kept`, DJ02 done, the terrace flag, the bouquet items, and order count 1.
- The radio stayed closed until Interact on the Gammarth mint note. Play then loaded the official player with `auto_play=false`. A title appeared only after the widget reported one.
- The terrace bar was completed on its clock. DJ03 was saved as done.
- Visit in real life uses the supplied Maps URL, `target=_blank`, and `rel=noopener noreferrer`.
- Journal cards stack on a 390px width without sideways overflow. Belgrade dialogue stayed inside the stage.
- No page errors on those runs.

## Tested

See `demo/T01-frequency-control/tests/QA.md` and `demo/T08-relais-run/tests/QA.md`.

Headless Chrome, local server, 10 December 2026. Both arcades were completed. Saves from the 0.1.0 shape still load. Standalone demos did not change a pre-set story save. This is not creator approval and not a final release.

## Real-world references, 10 December 2026

Branch work, not merged. See `data/references.json`, `worlds/djerba/README.md`, and `docs/MUSIC_PASSPORT.md`.

- Emine’s public SoundCloud profile is read from `data/references.json`. Another artist entry with the same fields can be added there. The player loads after Play, and a title is shown only if the official widget reports one.
- Hands and Plants is a public florist at Bourgo Mall. The in-game florist is named Nour and is fictional. The name Sarra is not used.
- Djerba quests DJ01, DJ02, DJ03, and the optional Erriadh notes live on `state.djerba`. They are not mainland arcade completions.
- The welcome line is the supplied recording. It plays only after Start.

## Not claimed

The live site `https://mayalasram.github.io/` does not show this branch until it is merged. Echoes are not playable. Relais Run has no soundtrack.

## Lot 01C — Harbour Hopper

T15 is playable from the La Goulette door. The district id stays GLT. Completion is `platform.T15` on `girvinia.tunis.v1`, not a new entry in `state.done`. Five pieces of gear return to the fisherman. The optional letter T-SQ03 is granted once. Radio and camera both mark the next piece. The shared history is not told here.
