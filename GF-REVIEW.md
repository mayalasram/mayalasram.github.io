# Girvinia’s Arcades · V0.9 QA candidate 1

Private development review, 12 December 2026. No release approval.

## Launch

Extract the ZIP. From this directory run `py Preview.py` on Windows with Python 3 or `python3 Preview.py` on macOS/Linux. It serves only on loopback. Open http://127.0.0.1:8765/gf-core-preview/ and keep the terminal open. Stop with Ctrl+C. Use the same browser profile and URL to restore local progress. Use a dedicated browser profile for testing.

1. Identity → consent → Guest or Create local. Restore local retrieves the one local identity on this origin.
2. Studio → save your appearance and select a family. Back in Identity, optionally change the assigned color once. The seed stays fixed. Color can change once total. Family can change once after locking. Appearance stays editable.
3. Worlds → slot A or B → city → Sound off/on → Play. Move between portraits with arrows. Space or Enter selects, then confirm the display name. Use a fictional nickname.
4. Return with Worlds. Use Continue for existing campaigns. Music & Safe → Inspect game collections shows saved progress. Guest data lasts in page memory only.
5. Passport exports a validated local profile, including campaign data and any nicknames. Treat the unencrypted file as private. Import only your own backup into a clean browser profile. Keep the original. Standalone city URLs use their existing storage. No legacy data is copied, deleted or migrated by GF Core.

## Change record

Based on 50844db after inspecting 661e766 (keyboard), cea257c (Journal) and 50844db (launcher). Recovered Maja Work archive 1PutoIbgLFf9cpVbpK7UdIYyJ5_efeZCZ. The lab README is the original staging history.

- 4fea270 connects the original engines to the hub in a single removable frame. Profile artwork and the narrative actor have distinct roles. Global guide uses the creator renderer. The earlier isolated launcher remains in canonical-launcher.html.
- Both serializers resolve storage through a shared adapter. Only integrated entry uses the profile, character, world, campaign and selected slot. Guest writes stay in memory. Stale revision checks and a warning protect against failed writes. Belgrade asks before starting over from an occupied integrated slot.
- The Passport preserves Belgrade quantity objects, Tunis IDs, quest flags, locations and Echo state. Campaign snapshots are restricted to 200,000 characters each and the Passport to 1 MB. Snapshot extensions require this build for recovery. Do not import them into the original simulator.
- The Journal gains optional synthesized ambience, a volume slider and shutdown when its arcade starts or the page hides. World entry stops hub sound. No new commercial endpoints or sign-in. Culture records and simulated TRACE retain their own scope.
- QA candidate 1 adds a read-only collection view, derived per-game records and engine bridge tests. B34 and T15 keep separate collected items and rewards. BL-FREQ owns E-DIMM-01. BL-SHOP, BL-ESCAPE, T01 and T08 expose completion. The campaign is the atomic save unit. These games share their original story dependencies and have no independent rewind or separate slot picker inside a campaign. No transfer to another game.

## Continuity evidence

- shared/characters/cast.js defines Nika and Vuk, Zoufreya and Zoufri. Radio and camera remain assigned in that order in each world. The creator never substitutes for a player character.
- arcades/data/games.json identifies Baka Zora for BL-SHOP and Marko for BL-FREQ. arcades/src/main.js grants the DIMM Echo. No additional guide inferred for BL-ESCAPE or the Echo.
- tunis/core/data.js and chase-routes.js identify Emine for T01, Driver for T08 and RAMBO & BORHEN for the GLT district encounter. No inference that these are the featured cast of T15. E01 and E08 are proposed. Original city dialogue remains authoritative. Reserved and undocumented roles remain open.

## Evidence and limits

Run from the extracted root using Node 22.18+ and Python 3.

```sh
node --test $(find gf-core-preview arcades/src shared tunis -name '*.test.mjs') gf-core-preview/lab/test.mjs
python3 gf-core-preview/qa/links.py
```

The recorded Node run passed 28 tests. See gf-core-preview/qa/node-results.txt. Includes game logic, inventory and Passport round trip, simulated DOM events and guest bridge checks. The static scan resolved 120 literal local dependencies. The loopback server returned HTTP 200. Dynamic media, external links and the full portfolio are outside this scan.

Browser QA blocked before page execution in Playwright because the Chromium executable was absent. The separate browser could not access the workspace server. No browser pass, manual playthrough, listening assessment or screenshots. On a machine with Python Playwright and its Chromium installed, start Preview.py and run `python gf-core-preview/qa/browser.py` from a second terminal. It targets guest entry, both casts, keyboard, mouse, emulated touch and screenshots in qa-screens. This script itself needs a successful browser run.

Still verify actual mobile scrolling, focus and keyboard defaults, screen readers, all paths through the mini-games, audio overlap across tabs, physical touch, Passport file UI, error recovery and visual fidelity. The shared avatar is a profile portrait. The companion and creator pose studies remain in Studio/Lab. No new in-world follower. The Safe reads game collections and supports demo records only. No real artist catalogue, payments, ads or external account activation. One local profile per origin. No atomic cross-tab locks. Independent mini-game checkpoints and replay are approved and pending. Use only test data.

## QA2 · Web identity update

The primary web entry is https://mayalasram.github.io/gf-core-preview/lab/ . The local server is optional. Existing unused color changes remain available after locking. Earlier profiles get one post-lock family change without a write on restore. Export a fresh Passport after editing to preserve both counters. Limits apply to each profile snapshot and are not server-enforced.

## QA5 · Playable profile update

Open Journal → Play Tunis or Play Belgrade → Start. Choose guest or local profile. Edit beneath the pinned preview and use Save & choose a city. Radio or Camera sets the initial story path. Existing slots keep their tool. Pick a city, sound preference and Play. Integrated games use the saved appearance for the playable actor and skip the second cast choice. Use My character to edit your look. Changes only commit on Save. NPCs and standalone character selection retain their original sprites. The original cast and internal story IDs still drive dialogue, tools and quest continuity. The companion marker is a cosmetic preview, not an autonomous follower.
