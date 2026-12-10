# Audio provenance and implementation

`games/drive.js` does not create an `AudioContext`, an oscillator, a buffer, or an `<audio>` element. There is no signal flow. There is no music, no effect, and no field recording inside the run.

A Walk in La Marsa by Maja Lasram is not assigned to Relais.

In the world game, before you enter the arcade, Zoufreya’s radio can play a separate chirp from `core/audio.js`: a sine sweep from 420 Hz to 1400 Hz over 0.28 seconds at gain 0.04, into the effects bus. That chirp is not part of this module. Choosing a character can also play a 660 Hz square blip, 0.04 seconds, gain 0.02. Those sounds stop being relevant once this module is on screen: the module does not continue them, and it does not start its own.

No third-party audio is used.
