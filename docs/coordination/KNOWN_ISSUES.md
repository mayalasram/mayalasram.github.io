# Known issues

- The SoundCloud widget follows master mute only after the official API has loaded. This lot did not click Play on the live embed.
- Belgrade's illustrated map draws playable names close together around Trg, DIMM, and Gardoš. The buttons underneath remain the reliable list. Locked names stay off the picture and inside the folded "Later districts" control, which already existed.
- Character drawing is still procedural. Faces, clothes, and the walk cycle are clearer. There is no separate cel sheet for every expression.
- La Marsa and the other districts still use the authored rectangular blocks for collision. The backdrop is painted behind them.
- Frequency Control's standalone demo still creates a short-lived context. The story mode does not.
- Leave Your Trace exports a JSON file on the device. `shared/community/receiver.json` has an empty endpoint, so nothing is sent. Google Apps Script deployment needs Girvinia_Floow's account. See `shared/community/README.md`.
- Miki's name, look, and lines are provisional.
- District plates are original and procedural at the game's canvas size. They are denser than the flat fill they replaced. They are not hand-authored sprite sheets, and the collision blocks in Tunis are still the authored rectangles drawn over the plate.
- SoundCloud was not opened in this climate pass.
- No Google Drive client was available, so the recovery archive is only in the repository: `docs/recovery/grok-audio-visual-2026-12-10.zip`.
