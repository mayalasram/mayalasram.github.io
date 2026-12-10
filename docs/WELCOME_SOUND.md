# WELCOME SOUND

## Version 0.4 — Parallel Hearts

This is the startup the games play. The file is `shared/audio/gsb01/parallel-hearts-v04.wav`: 24 seconds, stereo, 44100 Hz. `startup-audio.js` loops it after SOUND ON. Play fades it out over 800 milliseconds and releases that audio context. The screen sequence is `assets/gsb-boot.js`.

The loop keeps the numbers `48101` and the letter positions of `I LOVE YOU ANAS`. The words sit inside the music as a quiet texture. The generator is `shared/audio/gsb01/source/generate.py`.

## Version 0 — archived speech

This version is no longer played. The words were intelligible.

```sh
espeak -v en-us -s 125 -p 30 -w WELCOME_SOUND.wav "Welcome to Girvinia's world. I love you Anas."
```

The files remain at `tunis/audio/WELCOME_SOUND.wav`, `arcades/assets/audio/WELCOME_SOUND.wav`, `docs/recovery/WELCOME_SOUND.wav`, `tunis/audio/generate-welcome.sh`, and `tunis/core/welcome-sound.js`.
