# Love Tunis et Love Belgrade · Préparer les voix

Les répliques restent lisibles à l’écran. Les prises pourront être ajoutées une par une. Le jeu charge seulement les fichiers associés à une réplique dans `shared/audio/voices.js`, quand les effets sonores sont activés.

## Distribution à compléter

| Love Tunis | Love Belgrade |
| --- | --- |
| Zoufri, Zoufreya | Nika, Vuk |
| Emine, le voisin, le conducteur | Ana, Baka Zora, Neda, Luka, Marko |
| Hamma, le policier, RAMBO, BORHEN | Mila, Dragan, Petar, Miki, l’organisateur |
| Nour, la mariée, le potier, le pêcheur | La personne qui dirige le tournage |

Les voix de foule pourront être prises à part. Les scènes branchées en priorité sont les échanges de rue de Tunis, la boutique de Nour, la commande de mariage et les dialogues principaux de Belgrade, dont les répliques du studio. Les autres rôles gardent leur emplacement en attendant leur scène enregistrée.

## Ranger les prises

- Enregistrer une prise par réplique, avec le nom du personnage et la scène. Le texte affiché peut servir de référence. Pour les phrases où le joueur peut modifier le nom, enregistrer la phrase fixe ou laisser la variante personnalisée à l’écran.
- Conserver les originaux en WAV mono. Pour les fichiers joués dans le navigateur, exporter en MP3. Utiliser des noms courts comme `emine-gammarth-arrivee-01.mp3`.
- Placer les fichiers dans `assets/audio/voices/tunis/` ou `assets/audio/voices/belgrade/` lors de l’intégration. Dans le manifeste, associer le texte exact de la réplique au chemin relatif à `shared/audio/voices.js`.
- Fournir les voix seules. Les musiques, ambiances et effets seront inventoriés séparément pour faciliter le mixage.

Exemple de chemin à renseigner après réception d’une prise.

```js
emine: {
  'Na77i chwaya mel bass, bech nti7ou el plafond!':
    '../../assets/audio/voices/tunis/emine-gammarth-arrivee-01.mp3'
}
```
