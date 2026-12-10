# Changelog

## Side-view coast — 2026-12-10

- The world map is a street. Walk to a pink door. Space enters it. The district buttons still jump straight in.
- Back to Journal sits above the page, same place as Love Belgrade.
- The left edge of a district, marked MAP, returns to that street. So does the City map button under the picture.

## Pixel plates and weather — 2026-12-10

- Each district has its own cached plate: coast, blue doors, mosaic, harbour, or medina.
- Dawn through night, plus clear, cloud, rain, heavy rain, wind, and fog. Rain does not block the street.
- Weather noise sits on the ambience bus already used by the coastal recordings.

## Urban encounters — 2026-12-10

- Hamma Guediri walks La Marsa, Gammarth, Carthage, and La Goulette. A blue exclamation mark is optional.
- The arcade permit check, the cafe-card chase, and six side quests stay in the Tunis save.
- Pedestrians, a cyclist, a vendor, a musician, and a looping bus keep moving when you stand still.
- Miki is not in this world.

## Grok audio and map lot — 2026-12-10

- Sound on and sound off share one context. Mute keeps the bed alive. Pause ducks it. Harbour Hopper uses the same context.
- District entry no longer dies on a six-argument `ellipse`, which had been skipping the coastal recording.
- Illustrated coast map, district backdrops, and a readable player sprite in Harbour Hopper.
- Mission complete can return to the map or play the arcade again.
- Browser audit: `tools/audio-audit.mjs`. Not deployed.

## Lot 01C — 2026-12-10

- Harbour Hopper at La Goulette. Save field `platform.T15`. Side quest T-SQ03.

## 0.1.2 — 2026-12-10

Demo Standard from the supplied archive: catalog, T01 and T08 standalone pages, shared theme, and canonical modules.

Integrated on top of that archive, without replacing `theme.css` or `core/visual.js`:

- Journal embed and demo links, above the existing Journal game.
- World map, seven districts, camera and radio, inventory, revisit, and the same save key.
- Coastal ambience derivatives and three volume buses.
- Frequency Control: the original three filters, plus a meter and two extra steps.
- Relais Run: cars and cones. The module still has no audio.
- Browser pass recorded in each demo’s `tests/QA.md`. Not a final label.

## 0.1.1

Pink pixel hearts, neon, grain, shared theme, and canvas helpers. Save key unchanged. That pass had syntax checks only.

## 0.1.0

First foundation: two districts, EQ, driving, dialogue, items, local progress. No browser pass.
