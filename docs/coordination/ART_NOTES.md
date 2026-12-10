# Art notes

Original pixel plates drawn in this repository. Metal Slug, Streets of Rage, Street Fighter III, Eastward, The Last Night, Sea of Stars, Hyper Light Drifter, and Pokémon are technique references for density, lighting, and readable silhouettes. No sprites, backgrounds, or audio from those games are included.

Tunis plates are coast, plaster, blue doors, mosaic, palms, and harbour cranes. Belgrade plates are concrete frames, tram rails, river, and club basements. They do not share a background with a tint swapped.

Time of day is baked into a cached plate. Rain, fog, wind lines, and the crossfade are drawn every frame from a fixed drop list. Plates are not rebuilt while the district and time of day stay the same.

Weather audio is filtered noise on the existing ambience bus. It does not open a second audio context and it stays silent when sound is off.
