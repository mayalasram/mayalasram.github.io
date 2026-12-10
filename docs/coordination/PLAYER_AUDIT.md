# Player audit — Love Tunis and Love Belgrade

Review of the tree that starts at `28b6de20` (PR 86, which includes PR 84). This is not the public site.

| | |
|---|---|
| Public site | https://mayalasram.github.io/ and https://mayalasram.github.io/tunis/ and https://mayalasram.github.io/arcades/ |
| Public commit | `19f34e5` on `main` ("Start original district ambience automatically on entry", PR 82) |
| Tree under test | `b34f2ab` on `cursor/player-audit-4c4d`, parent `28b6de20` (PR 86, which includes PR 84) |
| Browser | Chromium headless, Playwright 1.49.1 |
| Touch device | Emulated 390×640, `hasTouch`, `isMobile`, Android Chrome user agent (Pixel-like). Taps, and pointer down/up for a held direction |
| Keyboard device | Desktop 1280×800. Belgrade quest flow also uses a 768×1024 page |
| Not used | A physical phone or tablet, Firefox, Safari, or a real virtual keyboard |

The public Pages build does not contain PR 84 or PR 86. The character-selection bug below was reproduced on `28b6de20`, not on `19f34e5`.

## Selection that blocked startup

Repro on 390×640, touch, before the fix: SOUND ON, tap Zoufreya, then tap the same screen point 120 ms later. The first tap focused the name field, the browser scrolled the card list, and the second tap landed on Zoufri. The loaded name was Zoufri.

Fix in `shared/characters/select.js`: a finger selection does not focus the field, a different card is ignored for 450 ms after a tap, a second tap on the same card starts the game, and the Start button stays at the bottom of the list as "Start as {name}". Keyboard Space or Enter on a card still selects and focuses the name.

Retest, same browser and emulated phone: double tap loads "Playing as Zoufreya". SOUND OFF, Zoufri, custom name Sami, the Start button sits inside the 640 px viewport (top 527, height 64), the map says "Playing as Sami", and a reload offers "Continue as Sami". An old save `{character:Zoufreya, introSeen:true, names:{Zoufreya:Leila}, items:['tea-glass']}` continues as Leila with the tea glass.

A real on-screen keyboard was not opened. Headless Chromium does not present a phone IME, so the overlap of a real keyboard with the Start button is still unchecked. The field uses `enterkeyhint=go` and the dock listens to `visualViewport`.

## Places entered and left

Touch, 390×640, old-save page. Each Tunis district was opened with its button and left with M. The heading returned to WORLD MAP every time.

| Button | Arrived | Back with M |
|---|---|---|
| Gammarth | Gammarth | WORLD MAP |
| La Marsa | La Marsa | WORLD MAP |
| Sidi B. Said | Sidi Bou Said | WORLD MAP |
| Carthage | Carthage | WORLD MAP |
| Le Kram | Le Kram | WORLD MAP |
| Petite Sicile | La Goulette — Petite Sicile | WORLD MAP |
| Relais | Relais → Carrefour | WORLD MAP |
| Djerba island | Djerba | Mainland map returns to WORLD MAP |
| Explore the city on foot | Free roam | Escape opens pause; Play closes it |

The district button is "Petite Sicile", not "Goulette".

Keyboard, 1280×800, Belgrade. M opens the schematic map and hides the street stage. Entering a place shows the stage; M hides it again. The saved room is unchanged by the round trip.

| Button | Result |
|---|---|
| Zemun | Arrived: Zemun. Room `zemun` |
| DIMM | Arrived: DIMM. Room `dimm` |
| Drugstore | Arrived: Drugstore. Room `drugstore` |
| Studio | Arrived: Studio reception. Room `studio-reception` |
| Čukarica | Arrived: Čukarica. Room `cukarica` |
| Gardoš | Tower Climb starts. The saved street room stays the previous street (`cukarica` in this run) |
| Trg Republike | Arrived: Trg Republike. Room `trg` |

Locked Belgrade labels stay disabled and say "under development". Novi Beograd is one of them on this tree. The playable Novi room from PR 83 is not included.

## Controls

Free roam: Q moves left and D moves right (42 → 22 → 44). Holding the on-screen → button, then releasing it, moves further right (to 70). The command dock sits under the picture (picture bottom 372, dock top 431) and inside the 640 px viewport. Escape pauses.

While a Tunis dialogue is open, the dock stops sticking, so its Interact button no longer covers the dialogue choices. The same rule applies in Belgrade while the talk box, a panel, or a modal is open. With nothing open, the dock stays at the bottom of the screen.

District hints now clear when you walk away, and they name arrows, WASD, ZQSD, the direction buttons, and M. Djerba accepts A and D on keydown as well as ZQSD.

## Items and quests

| Check | Touch or pointer | Keyboard | Result |
|---|---|---|---|
| Tea glass inspect | Tap the inventory card |  | Text says it is a keepsake and still in the bag, ×1. The save still contains `tea-glass` |
| Potion | Tap "Potion" with 2 hearts and quantity 1 |  | "One heart restored." Hearts 3, quantity 0. Reload keeps hearts 3 and quantity 0 |
| Hamma chase, then bicycle | Buttons Left / Pedal | Hold Right to finish the chase; lane buttons on retry | Two bumps leave `urban.quests.bike` open. The retry saves `done`. A failed ride does not complete the quest |
| Miki's record |  | Arrows. Timeout via the test clock | A timeout leaves `urban.quests.record` open. The retry saves `done` |
| Leave your trace |  |  | An empty proposal is rejected. Export stays on the device and does not claim publication |

Miki's dialogue still says the character is provisional.

## Still to play on a real phone, or in another browser

- The phone IME over the name field and the Start button.
- Firefox and Safari.
- Every dialogue choice, every in-scene door in both directions, and every visible prop. This pass entered and left each playable place; it did not exhaust the interiors.
- The Petite Sicile drum escort (RAMBO and BORHEN). It uses the same hold-Right chase as Hamma. This pass did not win or fail that chase.
- The Gardoš tower beyond the opening line, the studio call, the district arcade cabinets, and the Djerba bouquet sequence.
- Listening. Nothing here is a claim that the music or ambience was heard.

Automated coverage lives in `tools/player-audit.mjs` (selection, places, potion, free-roam movement) and `tools/urban-audit.mjs` (Hamma, bicycle fail/retry, record fail/retry). Both are in the browser audit workflow.
