# Gameplay audit

## How a round was judged

A mechanic is “solver-verified” when `journal/story/play.test.mjs` drives the same button handlers as the page and gets one win. It is “opened” when Chromium showed it. It is not “played to the end” unless a person or the solver finished that specific game. The solver does not look at the picture.

## Room Tone

Both cities, all 20 chapters, all 3 studio calls: the solver wins. A wrong first move is rejected on chapter 1 (slider 1 does not win; 7 does). Chapter 20 only accepts the first object, the 00:17 strip.

Instructions are short. Chapter 1 in the browser shows “Line up the reflection” and a hint disclosure. The detailed echo stays closed until opened. That matches progressive disclosure.

Failure is a status line and another try. There is no heart loss inside Room Tone. Rewards are the chapter object plus a token count (`done`). Optional businesses are not required. The board says “Only the story is sequential. All streets, artists and shops are optional.”

## Chapter 11

The three buttons are Finish the take, Leave a coffee note, Give them space. The hint says all three endings stay open.

Consequences that the tests check:

- Chapter 12 fold target is a different 5-bit row for each call.
- Chapter 20’s first paragraph mentions the clean take, the coffee note, or the door left ajar, matching the call.

The three endings remain available after any call.

## Midnight Maze

`journal/night.test.mjs` checks: three difficulties with 2, 3 and 4 cops; a cop is safe for just under 15 seconds and hits at 15; a heart adds a life once; the last dot wins.

Chromium: Play opens “Your goal”, OK starts the round, state is `playing`. The frame shows a pink maze, dots, three cops on Normal, one pink heart, lives 1, score 0/97, Throw tomato, Pause, and on-screen arrows. A clear, a tomato hit, a restart, and an exit were not performed. Random heart placement was not sampled.

## Legacy and island games

Not opened in the browser this pass. Existing tests that still pass:

- Harbour Hopper and Tower Climb can be finished (`lots-01c.test.mjs`).
- Bouquet, terrace beat, Gigi aisle, El Padre fade, Eddisco single reward, Zou EQ inverse, Djerba logic.

`arcades/data/games.json` implements three Belgrade games and says the legacy 100-game file is not loaded.

## Sides and collectibles

39 rows in `sides.mjs`. They point at a return chapter. They are not gates. After a full 20-chapter clear, the story inventory does not contain `zou-windscreen`. Tunis echo bonuses appear only for chapters 1, 14 and 16 when those item ids are passed in, and never for Belgrade.

## Softlocks looked for

The dial can overshoot and still reach 6 because 2 and 3 generate every residue mod 10. The sum uses 2+3+5. Grids reject a non-adjacent step and keep going. None of those dead-end in the solver. A player can still get lost. That is not the same as an impossible state.

## Profiles

| Profile | What was exercised |
| --- | --- |
| First visit | Journal and both boots |
| Guest | Studio click without the checkbox does not continue. Room Tone without “Save this story” says “Guest · memory only” |
| Keyboard | Vuk and Zoufri selected with arrows and Enter |
| Sound off | Boot used SOUND OFF. Travel bar then toggled |
| Mandatory story | Solver, plus chapter 1 on screen |
| Reduced motion | Media feature emulated for one Journal load. Not measured |

Returning player, passport import, touch-only, old save, storage unavailable, and “leave mid-game” were not run in the browser. Their modules have unit tests listed in `10_SAVE_AND_RECOVERY.md`.
