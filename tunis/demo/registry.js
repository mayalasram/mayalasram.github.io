/**
 * Catalog source for standalone demos.
 * A future arcade is added here and as demo/<folder>/ with the files in
 * docs/DEMO_STANDARD.md. demo.js may only import the canonical module.
 * Do not copy gameplay into the demo folder. Do not write the story save.
 */
export const demos = [
  {
    id: 'T01',
    slug: 'T01-frequency-control',
    href: 'T01-frequency-control/',
    title: 'T01 — Frequency Control',
    introduction: 'Emine asks you to shape a generated tone in the Gammarth arcade: one low shelf, one peaking filter, and one high shelf, then two combined settings.',
    created: '2026-12-10',
    version: '0.1.2',
    creator: 'Maja Lasram',
    developer: 'Girvinia_Floow',
    gameplay: 'Five exact slider checks. The first three move one band and leave the others at 0 dB. The fourth is Low −6, Mid 0, High +3. The fifth is Low 0, Mid −6, High −3. A wrong check does not advance. Restart returns to step 1. Completing the demo does not write the story save.',
    controls: [
      'Start / stop sound',
      'Low, Mid, and High sliders, from −12 to +12 dB in steps of 1, with a mouse, touch, or keyboard',
      'Check',
      'Restart demo, on the page, which rebuilds the exercise'
    ],
    learning: [
      'A low shelf at 150 Hz changes the bass',
      'A peaking filter at 1000 Hz changes the middle',
      'A high shelf at 4000 Hz changes the top',
      'Later steps ask for more than one band at once'
    ],
    technical: [
      'Native HTML, CSS, and one ES module: games/eq.js',
      'Canvas 2D meter, 320×96',
      'Web Audio API. No audio file is fetched',
      'The standalone page does not read or write localStorage'
    ],
    art: 'Soft Pixel Brutalism / Concrete Vinyl, from theme.css. Concrete meter, dark grey outlines, pink heart for each completed step, mint and pink neon from the shared tokens. Geometric prototype graphics, not final sprites.',
    soundDesign: 'A quiet three-note practice tone. No music, no field recording, and no sound-effect samples.',
    audioImplementation: 'Three OscillatorNodes, type left at the Web Audio default (sine), frequencies 100, 1000, and 6000 Hz, connect to one GainNode at 0.035. That gain connects to a lowshelf BiquadFilter at 150 Hz, then a peaking BiquadFilter at 1000 Hz, then a highshelf BiquadFilter at 4000 Hz. Q is not set, so it stays at the default 1. The last filter connects to an AnalyserNode (fftSize 256, smoothingTimeConstant 0.75) and then to the destination. Sliders write filter.gain. Audio starts on the button and is closed on stop, completion, restart, or leaving the page. If AudioContext fails, the sliders and meter still run.',
    recordingCredit: 'None in this demo. A Walk in La Marsa by Maja Lasram is used only as northern-coast ambience in the world, not as this exercise.',
    synthesis: 'The practice signal is the three oscillators above. The meter reads the analyser when audio is running, and otherwise draws the slider positions. No sample is played.',
    accessibility: 'Sliders and buttons are labelled. The current step is a paragraph with aria-live="polite". Focus uses the mint outline from theme.css. Heart animation follows prefers-reduced-motion. There is no time limit. The meter canvas is hidden from assistive tech because the step text and dB numbers carry the task.',
    testing: 'Prototype. On 10 December 2026, headless Chrome against a local server completed all five steps, restarted to step 1, closed the exercise AudioContext, and left a pre-set story save unchanged. Creator approval has not been given. See tests/QA.md.',
    status: 'prototype'
  },
  {
    id: 'T08',
    slug: 'T08-relais-run',
    href: 'T08-relais-run/',
    title: 'T08 — Relais Run',
    introduction: 'A short top-down drive on a stylized road near Relais, toward Carrefour. Dodge traffic and cones until the distance counter reaches 500.',
    created: '2026-12-10',
    version: '0.1.2',
    creator: 'Maja Lasram',
    developer: 'Girvinia_Floow',
    gameplay: 'The car stays near the bottom and moves across three lanes. About once per second a car or a cone appears in a random lane and scrolls down. A hit stops the run. Start / retry clears the road. The run ends at 25 seconds of simulation time, displayed as distance t×20, goal 500. Completing the demo does not write the story save.',
    controls: [
      'Left and Right arrow keys, or A and D',
      'On-screen ← and → buttons',
      'Start / retry',
      'Restart demo, on the page, which rebuilds the canvas'
    ],
    learning: [],
    technical: [
      'Native HTML, CSS, and one ES module: games/drive.js',
      'Canvas 2D, 320×320, requestAnimationFrame',
      'Lanes at x = 85, 160, and 235',
      'Hazards move at 125 pixels per second',
      'Cars are 26×40. Cones are 16×18 and are about 35% of spawns',
      'No Web Audio calls and no fetched media',
      'The standalone page does not read or write localStorage'
    ],
    art: 'Soft Pixel Brutalism / Concrete Vinyl, from theme.css. Muted road, mint player car, dark grey outlines, one pink pixel heart. Geometric prototype graphics, not final sprites.',
    soundDesign: 'Silent in this version. No engine, no music, and no field recording.',
    audioImplementation: 'games/drive.js does not create an AudioContext, oscillator, or buffer. There is no signal flow.',
    recordingCredit: 'None. A Walk in La Marsa is not assigned to Relais.',
    synthesis: 'None.',
    accessibility: 'Steering buttons have visible text. The canvas has a text label. Distance and the crash line are text, so the result does not depend on sound. Arrow keys are prevented from scrolling the page while steering. Traffic position is drawn, not described live to a screen reader. Focus uses the mint outline from theme.css.',
    testing: 'Prototype. On 10 December 2026, headless Chrome against a local server completed the 500-distance run with the arrow keys on this standalone page, and again from the world map. The module opened no AudioContext. A pre-set story save was unchanged. A 390 CSS pixel width did not overflow sideways. Creator approval has not been given. See tests/QA.md.',
    status: 'prototype'
  }
];
