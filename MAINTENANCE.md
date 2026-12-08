# Maintenance

This file explains how to update the creative portfolio. It is not linked from the website menu.

The public site on GitHub Pages is built from the `main` branch only. Edit on a development branch. Do not merge into `main` until the changes have been reviewed.

The pages are plain HTML, CSS, and JavaScript. There is no build step. After you edit a file, commit it and, when you are ready to preview a branch, push that branch. Opening the HTML files directly in a browser will not load `data/sounds.json` or `data/featured.json`, because `fetch` needs a local server. From the project folder:

```bash
python3 -m http.server 8765
```

Then open `http://localhost:8765/`.

## Language

English is written in the HTML. French (and the English labels again) live in `js/translations.js`, under `en` and `fr`.

When you change a sentence:

1. Change the English text in the HTML element.
2. Change the same key in both `en` and `fr` inside `js/translations.js`.

The key is the value of `data-i18n`, `data-i18n-html`, `data-i18n-alt`, or `data-i18n-aria`. Use `data-i18n-html` only when the sentence needs a tag such as `<em>`. Do not paste untrusted HTML there.

The visitor's choice is stored in the browser under `maja-lang`. The Journal game itself stays in English. Do not translate Play, Restart, or the game-over text.

Adding a page means copying the navigation from `index.html` onto that page, adding the new link to every page's menu, adding the page to `sitemap.xml`, and adding any new sentences to both languages.

## Featured sound

The player on the homepage and on the 2025 project uses `assets/audio/featured.mp3`. Keep that file name.

1. Export a compressed MP3 preview. Do not upload a WAV master unless that has been explicitly approved.
2. Replace `assets/audio/featured.mp3`.
3. Edit `data/featured.json`: title, location, date, description, preview format, duration, copyright. Leave `originalFormat` as `null` until the master specification is verified. Do not describe an MP3 as a 24-bit WAV.
4. Copy the same English sentences into the featured block in `index.html` and `works.html`, so the page is still correct with JavaScript off.
5. If `A_Walk_in_La_Marsa_compressed.mp3` is still the same recording, replace it too or leave a note. Do not delete it just to tidy the folder.

The date currently stored in the file tag is `2025-02-1`. Keep it written that way until the calendar date is confirmed.

## Sound Library

Published recordings are listed in `data/sounds.json`. `js/sound-library.js` draws the cards on `shop.html` and the location list on `map.html`.

### Add a recording

1. Put the MP3 preview in `assets/audio/`. Use a clear file name. Do not commit a WAV master without approval.
2. Copy an object in `data/sounds.json`. Follow `SOUND_METADATA_TEMPLATE.md`.
3. Fill only the facts you know. Unknown values stay `null` or `""`. The page hides empty facts.
4. `preview` must be a relative path such as `assets/audio/your-file.mp3`. Do not use a full web address.
5. `availability` stays `"preview-only"` until a download is explicitly approved. The page does not render a download button.
6. Update the `<noscript>` block in `shop.html` if this recording should also be playable with JavaScript off. The English noscript block is a fallback, not the main list.
7. Do not invent a date, a microphone, a place, or a format.

### Add a collection

Set the recording's `collection` in both English and French. Recordings with the same collection name are grouped. Do not add an empty collection. A future collection is mentioned in the text of `shop.html` only. Remove a name from that sentence when the collection is no longer only a plan, and add real recordings instead of an empty card.

### Update metadata

Edit the object in `data/sounds.json`. If the same clip is the homepage feature, also edit `data/featured.json` and the English fallback in the HTML.

### Licensing

The library asks people to write to lasram.maja@gmail.com. There is no checkout and no Gumroad link. Do not add a payment button without approval.

## Sound Map

`map.html` lists recordings from `data/sounds.json` that have a `location` and a `preview`. It does not place pins on a geographic map, because exact coordinates are not verified.

To show a recording on the list, set `location`, and optionally `country`, `recordingDate`, `description`, and `relatedResearch`.

Do not invent latitude or longitude. Do not add a map tile library until the coordinates are real and the tile provider's attribution rules are followed.

Do not add an upload form. Proposals are emails. The page says they are read manually.

## Research

`recherche.html` holds the texts. Translated paragraphs use keys in `js/translations.js`. Bibliography titles stay in the HTML in their original language and are not sent through the translation file.

### Add a publication or a reference

Add a new `<li>` in the right list: selected readings, articles, sound maps, glossaries, or sound archives. Keep the author's title untranslated. Include the year only when you have checked it. Include a link only when you have opened it. Use a descriptive link label with `data-i18n`, and add that label in both languages. Do not invent a DOI.

### Reading extract

The 13-page extract is not on the site. When an authorized PDF is approved, put it in a place you are willing to make public and follow the note you will add at that time. Do not post the full memoir unless that is explicitly approved. Until then, the page only offers email.

## Projects

`works.html` is organized by discipline. Inside each group, newer work is first.

### Add a project

1. Copy `PROJECT_TEMPLATE.md` and fill it in your notes.
2. Add a `<li>` in the matching section of `works.html`.
3. Write the English description in the HTML and the French text under a new key in `js/translations.js`.
4. Keep the original title of the work. Do not invent credits.
5. Do not add an empty card for a project that has no text, image, or sound yet.
6. Interactive audio demonstrations stay in the learning paragraph until a real demo exists: video, screenshots, your role, tools, what you implemented, what failed, and what you would change.

### Add a photograph

Put the image in `assets/projects/` (or next to the existing La Marsa stills in `assets/` if it belongs to that series). In the HTML:

```html
<img src="assets/projects/your-file.jpg" alt="What a person sees in the picture" data-i18n-alt="alt-your-key" loading="lazy">
```

Add `alt-your-key` in both languages. Describe the picture. Do not leave the alt empty.

### Add a video demonstration

Prefer a link or an embed you are allowed to use. Do not upload a huge file if a short preview is enough. Give it a title and a text alternative. Do not autoplay.

## Skills and certifications

Skills are on `parcours.html`. Each group has a status: professional experience, project experience, currently learning, or planned learning.

To add a skill, add it to the sentence for the right status in the HTML and in both languages in `js/translations.js`.

To change a status, move the skill from one sentence to the other. Do not add percentages or bars.

To add a certification, add a `cv-item` only when you can name the institution and the year you were given. Do not invent a certificate number.

## Contact

The public address is lasram.maja@gmail.com. It appears in the footer and on the contact section of `index.html`. Change it in every HTML file if it changes. Do not add a phone number.

The footer link to the AI automation portfolio is:

https://mayalasram.github.io/ai-automation-portfolio/

The English label is “AI Automation & Workflow Portfolio”. The French label is “Portfolio IA et automatisation”.

## Girvinia's Arcades

The playable prototype remains `journal.html` and `journal-arcade.js`. Do not replace those files until a new game is approved.

`arcades/` is a separate folder for the future game. Its CSS and JavaScript are not the portfolio's `style.css`. The menu still says Journal. Change that label to Girvinia's Arcades only when `arcades/index.html` is a real page you want visitors to open, then point the menu at it and add it to `sitemap.xml`.

A frozen copy of the prototype, as it was on `main` before this branch, is in `arcades/archive/`. It is not linked from the menu.

Do not put private story notes in this public repository.

## Audio behaviour

- No `autoplay`.
- One library recording pauses when another starts (`js/audio.js`).
- `controlslist="nodownload"` hides the download icon in some browsers. It does not stop someone who knows the file address. GitHub Pages publishes every file in the repository. Do not commit a file you do not want to be reachable.
- There is no download button. Do not add `download` on a link unless that file is explicitly approved for download.

## Search metadata

Each page has its own `<title>`, description, canonical URL, and Open Graph tags in the `<head>`. If you rename a page's purpose, update those lines and `sitemap.xml`. French text is applied in the browser. There is no separate French URL.
