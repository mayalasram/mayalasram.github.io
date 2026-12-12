# Performance and privacy

## Performance

No new profiler run. The 10 December coordination note (`docs/coordination/TEST_REGISTER.md`) reported about 16.5 ms average over 30 frames on a district canvas. That number was not reproduced here. Do not treat it as this audit’s measurement.

This pass did not measure time to first interaction, memory, listener leaks, detached nodes, audio-node leaks, or save-serialization cost. Enter/leave was not repeated 20 times. The maze was started once. Room Tone chapter 1 was opened once.

Dependencies stay the existing browser platform. No paid package and no framework was added. Playwright was used only on the agent machine to run the audit. It is not a site dependency.

Target of a stable 60 fps is unmet as a measurement. It is not claimed.

## Privacy

- No analytics snippet and no new tracker was added.
- Community forms already post only with consent checks (`shared/community/validate.test.js` still passes). This pass did not submit a form.
- Guest story state stays in a `Map` when the slot is null. Guest studio appearance is not written (`avatar.test.mjs` still passes).
- The final Room Tone sentence is kept in the page closure and is not part of `JSON.stringify` of the story save. `finish` (which ending you opened) is saved. The words are not.
- Passport export is explicit and local. It does not include Room Tone. See AUD-5.
- Journal ambient and walk beds are generated in the page. No music file was fetched from a label.
- External links (Maps, shop sites, SoundCloud mentioned in the story README) are opt-in navigations. They were not followed.

The browser cannot promise a save across private mode, quota pressure, or a cleared site data store. The exit copy in `travel.mjs` says when a backup fails. That string was not forced in this pass.
