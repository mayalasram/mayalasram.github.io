# Master gameplay flow

## Navigation

```mermaid
flowchart TD
  journal[Journal]
  studio[Studio lab]
  tone[Room Tone play]
  reader[Story Room reader]
  walk[Walk atlas]
  tunis[Love Tunis]
  belgrade[Love Belgrade]
  maze[Midnight Maze]
  journal --> studio
  journal --> tone
  journal --> reader
  journal --> walk
  journal --> tunis
  journal --> belgrade
  journal --> maze
  studio --> tunis
  studio --> belgrade
  tunis --> walk
  belgrade --> walk
  tunis --> tone
  belgrade --> tone
```

The Story Room reader does not write a save. The walk atlas does not write a campaign save. Studio guest play is not a local profile. Standalone Tunis and Belgrade keep their own keys. Room Tone keeps `gf.roomtone.1`.

## Room Tone, one sitting

1. Pick a city and a perspective. Optional: “Save this story on this device.”
2. Read the scene. Open Hint only if needed.
3. Do the round. Retry stays on the same chapter.
4. On a win, the object is stored and Echo can be opened. It is not required.
5. Next chapter unlocks. Earlier chapters can be replayed.
6. Chapter 11 picks a call. Chapter 12’s fold uses it. Endings stay open.
7. Chapter 20 asks for the 00:17 strip, then the last question. The typed line is not saved. The three ending buttons are.
8. Leave with the Journal control. Guest copy says the session is temporary.

## What blocks what

| Gate | Unlocks | Does not unlock |
| --- | --- | --- |
| Previous Room Tone chapter | The next round | A shop, a side quest, the other city |
| Chapter 11 call | The words in chapter 12 and 20 | An ending. All three remain |
| Side reward | An extra Tunis echo line at 1, 14, or 16 | The ending text, the next chapter |
| Campaign flag | That campaign’s own quest | Room Tone `done` |
| Business visit | Nothing required | The story |

## 20 echoes

One echo string per chapter, shared by both cities, in `book.mjs` column 4. Belgrade chapter 3 also keeps the DIMM sentence in the player. Tunis adds up to three item lines. The campaign file has only `E-DIMM-01`.

## 39 side rows

Listed in `journal/story/sides.mjs`. Each names a world, a return chapter, a title, and a payoff sentence. They are optional. Completing the list was not part of this audit.

## 36 endings

4 perspectives × 3 calls × 3 endings. Automated uniqueness and “the other person’s name appears” are in `journal/night.test.mjs`, `journal/story/continuity.test.mjs`, and `journal/story/play.test.mjs`. No browser play of all 36. Optional collectibles do not change `ending()`.

## Commands

See `14_CHANGELOG.md`.
