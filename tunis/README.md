# Girvinia’s Arcades — Tunis

Prototype **0.1.2**. Not a final release. Creator approval is still open.

Creator: Maja Lasram. Developer alias: Girvinia_Floow.

Serve this folder over HTTP (`python3 -m http.server`), not as a `file://` page. On the portfolio it is embedded from `journal.html` and can also be opened at `tunis/`.

The startup melody is shared with Love Belgrade and documented in `docs/WELCOME_SOUND.md`. The old spoken welcome is kept and is not played.

## What is playable

- World map, Zoufri (camera) or Zoufreya (radio), seven districts.
- Gammarth and Relais → Carrefour have arcades: Frequency Control and Relais Run.
- La Marsa, Sidi Bou Said, Carthage, Le Kram, and La Goulette can be walked. Their arcade doors are not open.
- Story progress stays in `localStorage` under `girvinia.tunis.v1`.
- Interface color comes from `../assets/girvinia-tokens.css`. The coast and the island stay their own colors.
- Space, Enter, and K act on whatever is nearby. L uses the camera or the radio. Arrows, WASD, and ZQSD walk. Sound starts only after Start with sound.
- Standalone demos live in `demo/` and do not read or write that save.

Echoes are not implemented. Love Belgrade is not in this folder.

## Audio

Coastal ambience uses six 80 kb/s excerpts of A Walk in La Marsa. See `audio/ambience/README.md` and `docs/ART_AND_AUDIO.md`. The 320 kb/s preview already on the portfolio was not replaced. Frequency Control uses generated tones only. Relais Run is silent.

## Docs

`docs/DEMO_STANDARD.md` is the rule for every future arcade. `docs/MASTER.md` separates proposed, approved, implemented, and tested work.
