# Remaining decisions

Current behaviour was left in place. These are for the creator.

1. **One story or two.** Room Tone can be finished without the legacy challenges, and `status.mjs` still calls several of those challenges proposed. Either say that in the chapter board in plainer words, or make a chapter win require the legacy game. Doing the second is a design change, not a bugfix.

2. **Belgrade chapter 5 backdrop.** The prose is the Trg grate. The atlas stop behind the picture is `gardos`. Pick the stop that matches the sentence, or change the sentence.

3. **Passport contents.** Export skips Room Tone, the maze, and the standalone campaign saves. Include them, or keep the split and say it on the passport screen.

4. **Maze loudness.** The maze has its own Sound off and its own audio context. The travel bar now prefers an enabled control, but this pass did not prove it mutes a running maze. Route maze audio through `output.mjs`, or label the two switches so they are obviously different.

5. **320 layout.** Help no longer covers the intro in the 320×568 screenshot. The card is still taller than that viewport, so Confirm is below the fold. Collapse the travel bar to one row, or shorten the card, if you want the choice without scrolling.

6. **Which echoes are canon.** The story has 20 echo lines. `arcades/data/echoes.json` has one, `E-DIMM-01`. Decide whether the other 19 stay text-only.

7. **Miki.** Still marked provisional in the side index. Keep, rename, or cut the late-DJ line.

8. **Listings.** Phones and hours in the directory were not re-checked against the web. Coté Bamboo stays blank until you have a contact you want published.

9. **Final sentence.** It is unsaved and ungraded. `finish` (which ending button was pressed) is saved. If even that should stay private, stop writing `finish`.

10. **Playtest frame.** A guided desktop session is reasonable. A phone release is not, until someone plays the 320 chooser, a walk, and a round on a real device.
