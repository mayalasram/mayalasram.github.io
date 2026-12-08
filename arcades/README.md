# Girvinia's Arcades

This folder is the future home of Girvinia's Arcades. It is not linked from the portfolio menu. `index.html` only says that the project is not ready.

The playable page on the site is still `journal.html`, with `journal-arcade.js`. Do not replace that prototype until a game specification is approved.

`archive/` is a copy of that prototype as it was on `main` before the creative-portfolio work. The live Journal page has since gained the shared menu and language switch. The game code is unchanged.

## Confirmed direction

These points are a working brief, not a finished story and not a public game page:

- Creator and developer alias: Girvinia_Floow.
- 20 interconnected mini-games and 20 Echoes are planned. The narrative, characters' scenes, and endings are not specified here.
- Main characters named so far: Nika and Vuk.
- Belgrade-inspired, brutalist, pixel art. Light grey concrete, darker grey outlines, mint green accents.
- Magical realism, metaphorical storytelling, single player, short sessions.
- Gameplay in English, with occasional Serbian greetings in Latin script.
- Save data stays in the browser.
- Original sounds, stereo only, lightweight, no autoplay.

Do not invent the rest of the story in this repository. Do not put private notes or personal inspirations here.

## Limits

- No paid APIs and no paid game engine for the browser version.
- No account and no server.
- No copyrighted audio without permission.
- No heavy download.
- Do not change existing save data without a migration plan.
- Keep `arcade.css` and `arcade.js` separate from the portfolio's `style.css`.

## When the game is ready

1. Build it in this folder.
2. Point the menu item that still says Journal at `arcades/index.html`, or keep `journal.html` as a redirect if old links must survive.
3. Add the page to `sitemap.xml`.
4. Remove `Disallow: /arcades/` from `robots.txt` if the page should be indexed.
5. Leave the portfolio's colours and type alone. The game has its own look.
