# Device test matrix

Engine: Playwright Chromium 131, headless, on this Linux agent. **Emulation only. Physical devices: none.** Rotation, pinch-zoom, a real virtual keyboard, Bluetooth, headphones, and a real touchscreen were not used.

## Journal horizontal overflow

`documentElement.scrollWidth` versus `clientWidth`, threshold 2px. No overflow at these emulated sizes. The heights are the ones in `browser-results.json`, not every phone height from the brief.

| Viewport | Height used | Overflow | Kind |
| --- | --- | --- | --- |
| 320 | 800 | no | emulation |
| 360 | 800 | no | emulation |
| 375 | 800 | no | emulation |
| 390 | 800 | no | emulation |
| 412 | 800 | no | emulation |
| 768 | 900 | no | emulation |
| 1024 | 768 | no | emulation |
| 1280 | 900 | no | emulation |
| 1366 | 900 | no | emulation |
| 1440 | 900 | no | emulation |
| 1920 | 900 | no | emulation |
| 2560 | 900 | no | emulation |

Requested sizes that were **not** measured at the exact height: 320×568 (used for the character card instead), 375×667, 390×844 (used for Room Tone and a Belgrade walk, not the overflow probe), 412×915, 768×1024 (used for the reduced-motion Journal shot), 1280×720 (used for Belgrade select), 1366×768, 1920×1080, 2560×1440.

## Flows that were opened

| Flow | Viewport | Result |
| --- | --- | --- |
| Journal, English | 1440×900 | Loaded. 157 locations link present |
| Journal, French | 1440×900 | Primary action read “Entrer dans la salle d’arcade” |
| Journal sound, twice | 1440×900 | false → true → false |
| Room Tone, Nika, chapter 1 | 390×844 | Heading, hint, first instruction |
| Belgrade keyboard select | 1280×720 and 320×568 | Vuk, no extra space |
| Tunis keyboard select | 390×844 | Zoufri |
| Djerba island | 1280×800 | 13 labels visible, Houmt Souk current |
| Belgrade walk | 1280×800 and 390×844 | Trg present |
| Studio home and profile | 1280×800 | Guest blocked until the agreement is checked |
| Maze | 1024×768 | `playing` after OK on the goal |
| Reduced motion | 768×1024, media feature emulated | Screenshot only. Motion was not timed |

## Not run

Offline, slow network, slow CPU, background tab while a maze round is live, fullscreen enter/exit, safe-area insets, high-DPI measurement, mouse-only versus touch-only on hardware, zoom at 200%, and rotation. Do not read the overflow table as “phones are fine.”
