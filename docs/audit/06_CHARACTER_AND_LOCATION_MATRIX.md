# Characters and locations

## Perspectives

| Id | Name | Tool | World | Chooser |
| --- | --- | --- | --- | --- |
| nika | Nika | Portable radio | Belgrade | Keyboard-verified |
| vuk | Vuk | Camera | Belgrade | Keyboard-verified |
| Zoufreya | Zoufreya | Portable radio | Tunis | Cast rendered. Not the one selected in the browser run |
| Zoufri | Zoufri | Camera | Tunis | Keyboard-verified |

A custom display name does not replace the id (`names.test.js`). The story role uses the id, not the display name.

The lab DNA families are Lily, Circuit, Numerical, Bloom. `identity.mjs` allows one family change after lock, and only with confirmation. A second change throws. That was not clicked in the browser. The preview canvas is on the studio page. This pass did not drag appearance controls.

Guest copy on the profile screen: a guest lasts until reload. Local saves in this browser. The guest button does nothing until the storage box is checked. Screenshot `screenshots/studio-guest-1280x800.png`.

## Creator

Journal rooftop and the maze aside show Girvinia seated on a bench with a recorder and headphones. She was not redrawn and was not turned into a DJ. The green of the title is Ghost Circuit, not a full-screen filter. The maze interior stays pink.

## Other cast

Defined in `shared/characters/sprites.js` and referenced from gameplay modules: Ryder, Lil' Jack, Hamma, Gigi, El Padre, Psypo, Zou (the NPC), Cxstello, maze runner, officer, Miki, organizer. Anonymous walkers are generated. This pass did not open each encounter, so “rendered in a scene” is not claimed for each of them. Miki remains described as provisional in `sides.mjs`.

## Locations

| Set | Count | How counted |
| --- | --- | --- |
| Tunis atlas, including Djerba | 87 | `cities.tunis.places.size` |
| of which island | 13 | `place.island` |
| Belgrade atlas | 70 | `cities.belgrade.places.size` |
| Total atlas | 157 | Sum. Journal link text matches |
| Belgrade campaign `world.json` | 21, 7 playable | Separate file |

Djerba stops, all present on the 1280×800 island screenshot: Houmt Souk (current), Mellita, Erriadh, Bourgo Mall, Midoun, Sidi Mahrez, Tezdayin, Temlel, Aghir, Ajim, Guellala, El Kantara, plus the airport node labelled on the rim. The caption says distances are condensed and the mode does not save.

Belgrade corridors locked by `atlas.test.mjs`: Grocka→Smederevo, and Zemun→Sremski Karlovci→Novi Sad, in that order along their lines. Tunis: Radès, Hammam Lif, Borj Cédria, Hammamet; Béja, Bou Salem, Jendouba. These are order checks, not visits.

Geographic compression is stated in `routes.js`, the walk README, and the scouting footer. The maps are not directions.

## Reachability

`atlas.test.mjs` walks from the first stop of line 0 and requires every place to be reached, with no repeated stop on a line, and no two dots closer than 24px on the 960×560 diagram. That passed. It does not prove collision, door return, or interaction distance in a running canvas. Those were not measured stop by stop.

Campaign entrances on the atlas match Tunis districts and Belgrade playable rooms. Locked Belgrade campaign rooms are still places on the atlas, so they remain on the walk even when the campaign marks them locked.
