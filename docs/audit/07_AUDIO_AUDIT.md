# Audio audit

## What the code does

`shared/audio/output.mjs` keeps one gain per `AudioContext` and a master gate. `shared/shell/travel.mjs` puts a Sound control on the travel bar and moves that bar into the topmost dialog, so Room Tone, the maze brief, and the exit confirm can reach it. Room Tone pings use that gate and stay silent when the control is off. A visual state remains.

Journal ambient is `gf-core-preview/lab/journal.mjs`: a composed loop, not a field recording. The button reads “Journal ambient”. The walk README says scouting audio adds generated harbour and orchard textures, and that music puzzles use synthesized material. Eddisco’s virtual pressing points at an external interview. This pass did not download or play that external audio.

## Bug that was fixed

AUD-2. The travel control called `click()` on `#gf-ambient`, whose `aria-pressed` updates only after `AudioContext.resume()`. The old code read the attribute immediately, decided the click had failed, and sent `gf:journal-play`, which sets ambient off. In Chromium the control now goes false → true → false across two clicks, without a reload.

## What was heard

Nothing was listened to on speakers or headphones. The check is the button state and the absence of a page error. Clipping, loop clicks, Bluetooth, background-tab resume, and mono fold-down were not measured.

Maze music uses its own `AudioContext` in `journal-arcade.js`. The maze also shows a local “Sound off”. This pass did not prove the travel bar silences that context. See AUD-6.

## Puzzles that need ears

EQ, drum, and rhythm rounds draw the target. Chapter 3 prints “Receipt · 2 / 6 / 4”. Chapter 10 shows the symbol line. The solver wins them with the buttons, without audio. That is the visual equivalent for those rounds. Educational accuracy of the EQ curve was not re-derived. Targets are exact integers in the data. They were not rewritten.

## Labels

Do not call Journal ambient or the walk’s generated beds field recordings. The portfolio sound library is a different page and was not retitled.
