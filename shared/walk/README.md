# City walks · QA7

Open shared/walk/index.html from the Journal for save-free scouting. The optional Journal loop stays off until requested. Campaign maps use the same module inside a native dialog with the existing game audio and character. Entry to a campaign district calls its original visit handler. The atlas writes no player data and adds no quest state.

- routes.js holds each city's eight ordered walks. Reuse a key in another line to add an interchange. Only add a game ID for a verified entrance.
- network.js stores the diagram in 960 × 560 coordinates. Every dot is selectable. Routes and junctions are simplified for play. They are unsuitable for route guidance or calculating distances.
- scenery.js builds the landscape from the Journal primitives. accents.js adds details per address. Café rooms are imagined. Some art motifs repeat. Both regions use the same movement and drawing architecture.
- atlas.js handles walking, navigation, animation and teardown. Horizontal edges continue the active line. Arrow keys and touch controls move the character across a promenade. No static map images or commercial tiles are embedded.
- Run node --test shared/walk/atlas.test.mjs for connectivity, coordinates, ordered corridors, rendering and game-ID checks. These checks do not assess visual quality.

Reference notes include Cities Alliance Femmedina mapping of Hafsia, Tunis Medina walking guides, suburban and main-line station sequences, Belgrade pedestrian guides and Serbian routes 100 and 153. Selected stop order is an artistic interpretation. The routes do not imply public access, confirmed café layouts or a survey of every alley.

Future work includes more street-specific silhouettes, alley collision geometry, dedicated Echo environments after narrative approval, individual soundscapes and real-device acceptance.

## QA20 · Djerba

The Tunis network now has 86 stops including 13 island stops on four additional routes. Belgrade has 70. The Journal links to ./?city=tunis&stop=houmt&view=island and gallery.html#djerba filters the contact sheet. The Hammamet to El Kantara connection skips the intervening coast for gameplay. Neither map represents travel distances.

Edit the quest catalogue in tunis/worlds/djerba/locations.json, the diagram in island-chart.js, the inset and routes in island.js and the illustrated scenes in island-art.js. Street details and neighbourhood previews also apply to the mainland. These are interpretations, not verified shop floor plans. Run node --test shared/walk/atlas.test.mjs from the repository root.

## QA21 · Secret Vibes

87 Tunis stops, 70 Belgrade. Route 04 places Eddisco schematically between Lafayette and Liberté. Use the supplied Maps pin for directions. Scouting is temporary. Winning in Love Tunis grants ryder-vinyl once. The virtual pressing references the Brique Beats session linked in the Como las Grecas interview. Music puzzles use synthesized material only. The characters, dialogue, bike hunt, sleeves and store art are fictional interpretations.

Switch night lighting on all island streets. Courtyards open in Houmt Souk, Midoun, Erriadh, Mellita, Temlel and Guellala. Scouting audio adds generated harbour and orchard textures.
