# GSB-01 v0.4 — Parallel Hearts

The games play `parallel-hearts-v04.wav`. It is a 24 second stereo loop. `startup-audio.js` loads it after SOUND ON and loops it with `AudioBufferSourceNode`. Leaving the startup fades it out over 800 milliseconds and closes that audio context.

`source/generate.py` is the program that builds the loop. It keeps the letter numbers of `I LOVE YOU ANAS` and writes the wav into this folder. The spoken welcome from version 0 is still in the repository and is not played.

`config.js` holds the version, the file, the fade, and the numbers `48101`.
