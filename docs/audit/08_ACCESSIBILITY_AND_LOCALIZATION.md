# Accessibility and localization

WCAG 2.2 AA was used as a reference, not as a conformance claim. There was no screen-reader pass, no 200% zoom pass, and no contrast measurement with a meter.

## What is in good shape

- Character cards expose name, title, and “Select this character.” Focus uses a 3px `#00FF68` outline.
- After AUD-1, arrows move the portraits even if focus starts on the canvas. Enter on Confirm is not stolen.
- Room Tone status text uses `role="status"`. Hints are disclosures.
- The maze canvas names itself and points at `#maze-help`. Throw and directions have visible buttons.
- `prefers-reduced-motion` is read by the boot, the character idle loop, and Room Tone’s skyline. One Journal load was shot with the media feature emulated. Frame timing was not taken.
- French: `shared/locale/fr.json` plus pattern rules in `lang.mjs`. In Chromium the Journal’s main action became “Entrer dans la salle d’arcade”. The travel bar has `data-en` / `data-fr`.
- Tunisian and Serbian greetings are left as greetings (`Ahla bik` in the Coté Bamboo line). They were not stripped.

## Limits

- At 320×568 the intro is visible under the two-row travel bar. Confirm is below the fold (AUD-4).
- Language control during character select is now inside the panel. It was visible in the Chromium run. A full keyboard tour of every travel-bar button was not done.
- Color carries a lot of the maze (pink walls, pink heart). Shape still differs: dot, cop, heart, player. That was not tested with a color-blind simulation.
- Missing French strings fall back to English when `translate()` cannot match. A full key diff was not produced. Mixed language inside a round is possible and was not hunted line by line.
- Focus order on the Journal includes the portfolio menu inside a `details`. It works, and it is a lot of controls before the game.
- Flashing: no strobe was seen in the opened screens. None was instrumented.

## Sound-independent play

Room Tone solver wins with buttons alone. The maze has a Throw button and arrows. Audio-only puzzles were not found in the Room Tone set. Legacy EQ games state a visual meter in `games.json`. That meter was not opened.
