# Audio provenance and implementation

No original recording. No sample. No third-party instrument.

From `games/eq.js`, after Start / stop sound:

1. Three `OscillatorNode`s. `type` is not set, so it stays the Web Audio default, sine. Frequencies: 100 Hz, 1000 Hz, 6000 Hz.
2. They connect to one `GainNode` with `gain` 0.035.
3. That gain connects to a `BiquadFilter` `lowshelf` at 150 Hz.
4. Then a `BiquadFilter` `peaking` at 1000 Hz. `Q` is not set, so it stays at the default 1.
5. Then a `BiquadFilter` `highshelf` at 4000 Hz.
6. Then an `AnalyserNode` with `fftSize` 256 and `smoothingTimeConstant` 0.75, used only to draw the meter.
7. Then `destination`.

Sliders run from −12 to +12 in steps of 1 and write `filter.gain`. The context is created on the button and closed on stop, on the last correct check, on restart, or when the returned cleanup runs. If construction throws, the page says the visual mode still works and the meter draws the slider positions instead.

A Walk in La Marsa by Maja Lasram is northern-coast ambience in the world map. This demo does not fetch it. Entering the arcade from Gammarth stops that ambience before this graph starts, and this graph uses its own `AudioContext`.
