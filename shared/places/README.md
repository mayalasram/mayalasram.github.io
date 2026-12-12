# Field guide · QA9 · 12 December 2026

The Journal guide reads both walking routes and Djerba locations. It works without a player profile. Use the select menu and copy the resulting URL. The same contact cards appear on walks and at linked campaign stops.

## Adding a place

1. Add the playable stop in shared/walk/routes.js and check its walking connections in network.js, or use tunis/worlds/djerba/locations.json for island stops. Keep existing IDs stable.
2. Add the matching city and ID in directory.js. A missing record yields a welcome and area search. For fictional stops set fiction true. Supply a nearby query only when appropriate.
3. Use site for a verified official HTTPS page, source for a contact or listing URL, listed for third-party information, instagram for the handle, placeId for a confirmed Google ID, and query for exact map wording. Use only public business phone numbers with country code. Include a phoneLabel for a parent organization. Omit disputed details. Summarize the welcome in your own words. Recheck dates in card.js before publishing edits.
4. Keep artwork in art.js. Use original drawings and authorized references. Never infer an employee or an endorsement from a game character. Use the Google listing for current reviews. No automatic requests for external business information.
5. Run node --test shared/places/cards.test.mjs and check the guide and game on a small screen.

## Changes and limits

Added the shared guide, contact links, review links and three interpretive interiors. Retained the existing Djerba shop character, quests and saves. The florist uses a public listing and has no confirmed storefront image. Streets, districts and many regional stops use area searches. The guide does not verify business changes automatically.

## QA10 · Djerba shops

Coté Bamboo shares Tezdayin’s town marker. Its showroom is fictional. Keep the existing tezdaine save key. Add verified details in the cote-bamboo record and remove pending when ready to enable external searches. The Hands & Plants profile was confirmed from a supplied screenshot. Its palette, plant varieties and wrapping inform the illustration. No screenshot or follower information is published.
