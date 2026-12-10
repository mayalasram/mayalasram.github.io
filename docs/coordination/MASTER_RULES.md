# Master rules

- Preserve the Girvinia Neon Concrete identity: electric green `#39FF14`, acid green `#B6FF00`, signal green `#00C853`, deep green `#102416`, phosphor black `#080E09`, light concrete `#D0D2CC`, dark concrete `#777D77`, narrative pink `#FF69B4`, side-quest blue `#42A5FF`.
- Do not put a green filter over the whole picture. Green marks interaction. Pink marks the main quest. Blue marks an optional quest.
- Keep Parallel Hearts, `shared/audio/gsb01/parallel-hearts-v04.wav`, and the hidden `48101` / `I LOVE YOU ANAS` texture. Do not play the retired spoken welcome.
- Keep audio stereo. One `AudioContext` per world. No audible playback before SOUND ON or Play.
- Keep WASD, ZQSD, and the arrow keys. Map is M and the MAP button, and it is also in the pause menu.
- Keep the portfolio pages and the dinosaur game on the journal.
- Keep saves. Tunis key `girvinia.tunis.v1`. Belgrade story save stays in its existing module.
- Demos stay isolated from story progress.
- No paid APIs, no required backend, no copyrighted third-party sprites.
- Weather and time of day are local. They never close a door, a quest, or a save. Reduced motion keeps the picture and drops the sway.
- Do not replace an approved game concept without writing the proposal in `CHANGELOG.md`.

- Every side quest must be a playable gameplay sequence with a clear objective, player-controlled mechanics, interactions, and a possible success/failure outcome. Dialogue may introduce or conclude it, but cannot replace the gameplay.
- Both city games share the same onboarding structure: explicit SOUND ON / SOUND OFF choice, matching welcome layout, character selection, display-name confirmation, and mouse + keyboard support. Do not allow the sound choice to be skipped implicitly.
- All menus and dialogs must accept mouse and keyboard input. While a modal is open, clicks and controls outside it must not move or operate the game. Keep sound toggles and audio settings available during play.
- Keep Love Tunis and Love Belgrade development in parallel. Share interaction, onboarding, accessibility, and input fixes without flattening each city's distinct art, palette, soundscape, or narrative identity.
