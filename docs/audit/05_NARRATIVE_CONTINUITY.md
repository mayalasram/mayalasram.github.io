# Narrative continuity

Source of the playable route: `journal/story/book.mjs`, `score.mjs`, `round.mjs`, `player.mjs`, `sides.mjs`, `status.mjs`.

## Shape in source

| Claim | In source |
| --- | --- |
| 20 chapters | `chapters.length === 20` |
| 20 Echo lines | 20 unique echo strings |
| 4 acts | The Unfinished, Parallel Lives, The Unexplained, Leave the room running. Five chapters each |
| 2 worlds | Belgrade and Tunis addresses in `score.mjs` |
| 4 perspectives | Nika, Vuk, Zoufreya, Zoufri |
| 3 studio choices | Finish the take, Leave a coffee note, Give them space |
| 3 endings | Let them go, Ask for one more morning, Walk as friends |
| No morality score | Endings are scenes. Nothing increments a moral stat |

The mystery stays: a cut of seventeen seconds, two chair scrapes, listening, and making room. Chapter 19 says the missing answer was seventeen seconds the two of you spent listening. Chapter 20 asks what you do with the other chair. Becoming better does not rewrite the tape. The clean take, if chosen, is left intact.

## Chapter sheet

Stop ids are the walk-atlas ids. “Solver” means the automated round win. “Opened” means a browser. Campaign column is `status.mjs`, shortened.

| Ch | Belgrade stop | Tunis stop | Mechanic | Echo role | Campaign note |
| --- | --- | --- | --- | --- | --- |
| 1 | trg | marsa | align | 00:17 backwards, a till | Belgrade proposed. Tunis: glass exists, puzzle proposed. **Opened** as Nika |
| 2 | trg | hafsia | sum 2+3+5 | Second payment is a day early | Belgrade errand in game. Tunis proposed |
| 3 | dimm | gam | eq 2/6/4 | Note survives mute | Both in game. Keeps E-DIMM-01 on Belgrade |
| 4 | drugstore | lake | run | A person who did not enter | Escape and Relais exist |
| 5 | gardos | goulette | maze | Token fits the tape box | Underpass and cistern exist. Stop id is the atlas stop, not a claim that the round loads that room |
| 6 | zemun | sbs | stairs 1–5 | SIDE B in the shadow | Tower and hopper exist |
| 7 | dorcol | car | dial to 6 | Six clicks, two tenses | Belgrade proposed. Tunis fuse exists, tuning proposed |
| 8 | brankov | kram | rings, largest first | Route number that no longer runs | Both proposed as the puzzle |
| 9 | cukarica | barca | pairs | Return ticket has no destination | Both proposed as the second train |
| 10 | studio | theatre | drums | A take never scheduled | Belgrade battery exists. Tunis drums exist |
| 11 | trg | marsa | choice | TAKE 2, no TAKE 1 | Belgrade studio call exists. Tunis proposed |
| 12 | skadarlija | marsa | fold from the call | Unnamed table | Belgrade proposed. Tunis bouquet exists |
| 13 | cetinjska | marine | carry | Signature matches four bars | Belgrade proposed. Tunis delivery exists |
| 14 | blocks | swiqa | loop, last beat empty | Seventeen seconds at half speed | Belgrade proposed. Tunis terrace exists |
| 15 | cukarica | kasbah | memory | Door, branch, heart | Belgrade proposed. Tunis murals exist |
| 16 | smed | ham | groove | Waveform of an empty room | Service room and kiln exist |
| 17 | noviSad | jend | mirror 5/5/5 | “What I wanted for you.” | Routes walkable. Puzzles proposed |
| 18 | studio | marsa | route order | Same scratch under “if” | Routes walkable. Puzzles proposed |
| 19 | trg | marsa | splice at 17 | The second scrape was you making room | Proposed |
| 20 | trg | marsa | pick 00:17, then dawn | Leave the other chair | Story Room / Room Tone only |

Addresses are scenery. `score.mjs` says they are not proof of a shop visit. Every stop id exists in the atlas. That is tested.

## 36 endings

Automated in `journal/night.test.mjs` and `journal/story/continuity.test.mjs`: 4 perspectives × 3 calls × 3 endings, with an empty line and with “a private line”. 36 unique texts. The private line is in the paragraph and is not a grade. Whitespace becomes “I left room.”

`play.test.mjs` wins all 20 rounds for each city and each call, then checks that each role and each finish names the other person.

None of the 36 were clicked through in the browser.

With the optional ids `zou-windscreen`, `manar-vinyl`, `bamboo-swatch`: echo lines are added only on Tunis chapters 1, 14 and 16. `ending()` does not take those ids. The saved story item list stays the 20 chapter objects.

## What must not leak early

Chapter 1 states the question and the seventeen seconds. It does not say the answer is shared listening. That lands at 19. Chapter 11 does not close the relationship. The spare flower and the kiosk choice are written as details, not as a required reunion. No ending requires a business.

## Contradictions left as written

- Room Tone stop for Belgrade chapter 5 is `gardos`, while the prose is the Trg grate. The round does not load the grate. The prose and the backdrop can disagree. Left for the creator.
- Several “In the build” lines still say the puzzle is proposed. The playable round exists anyway. Players can finish a chapter without doing the legacy challenge. That is the current design, and it is easy to misread.
