# Art direction

Reference: the Journal welcome. Concrete, a dusk sky, a bench, a seated figure with a recorder. Greens are Ghost Circuit `#32C96A` and Ghost Circuit Neon `#00FF68` on type and actions. The city is not dipped in a green filter. The maze keeps a pink interior. That split is visible in `screenshots/journal-1440x900.png` and `screenshots/maze-1024x768.png`.

## What holds

- Nika’s mint coat, Vuk’s steel blue, Zoufreya’s stone coat and Zoufri’s brown are different on the chooser. Tools read as radio or camera in the copy.
- Djerba’s island diagram uses sand, water, and a green current stop. It does not look like the Belgrade concrete plate.
- The creator figure on the bench matches the approved pose: seated, headphones, recorder. The maze aside uses the same figure rather than a new DJ.

## What was not judged frame by frame

Most atlas streets were not screenshotted. `atlas.test.mjs` only checks that each street’s draw commands are finite and that the hash differs. Repeated motifs are acknowledged in `shared/walk/README.md`. Unique pixels in those motifs are not a separate art direction.

Unopened interiors (shops, cafés, the studio rooms, Guellala) were not restyled. No generic asset pack was introduced.

## Small-screen chooser

At 320×568 the portrait, name, and tool line are readable, and Help sits above the card. The card is taller than the viewport, so Confirm is below the fold (AUD-4). That is layout, not a palette change.
