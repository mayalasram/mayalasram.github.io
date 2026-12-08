# Creative learning roadmap

This is a private working plan stored in a public repository. It is not linked from the website. Nothing in this file is a finished project. Do not add these exercises to `works.html` until they have been made and documented.

Girvinia's Arcades is a separate browser project. It does not use Wwise, FMOD, or Unreal Engine.

## How to record a finished exercise

When an exercise is actually done, add a project with `PROJECT_TEMPLATE.md` and include:

- a short video
- screenshots
- your contribution
- tools used
- what you implemented in the audio
- technical problems
- what you tested
- original sounds, if you can share them
- limits and what you would change next

Until that exists, the website should keep calling this work “currently learning”.

## Project 01 — Wwise audio implementation

Status: not started as a public demonstration.

Learning objectives:

- audio events
- switches
- states
- RTPCs
- sound variations
- environmental transitions

Exercise: a small scene where the sound changes with movement, the surface underfoot, or the weather or room. Use your own recordings or simple test tones. Do not present tutorial assets as a finished artistic work.

## Project 02 — FMOD adaptive soundscape

Status: not started as a public demonstration.

Learning objectives:

- events
- parameters
- audio layers
- transitions
- adaptive ambience
- adaptive music

Exercise: one soundscape that moves between two or three environmental or emotional states. Document the parameter values you actually used.

## Project 03 — Unreal Engine interactive audio

Status: not started as a public demonstration.

Learning objectives:

- Blueprint audio triggers
- MetaSounds
- environmental sound
- audio attenuation
- interactive sound design
- gameplay-driven audio

Exercise: a small space with sound that responds to what the player does. Keep the scope to one room or one short path.

## Interactive audio, alongside the three projects

Study these while doing the exercises. They are objectives, not completed skills:

- audio middleware
- interactive sound events
- adaptive music
- states, switches, parameters
- RTPCs in Wwise and parameters in FMOD
- transitions
- environmental audio, attenuation, and spatial audio concepts
- implementation, profiling, optimization, and debugging
- Blueprint and MetaSounds

## Creative coding

Already on the site, as project experience rather than as a claim of software mastery:

- the portfolio itself: HTML, CSS, JavaScript, GitHub, GitHub Pages
- the Journal prototype: Canvas, pixel graphics, procedural tones through the Web Audio API

Next useful exercises, only if you want them, and still not public projects until they exist:

- a one-page listening sketch that uses the Web Audio API on a recording you made, with a clear start control and no autoplay
- a documentation page for one field recording that reads from `data/sounds.json`
- a tiny interactive story in the browser that does not require an account or a paid service

## Practical habits

- Keep previews as MP3. Keep masters out of this repository until you decide they can be public.
- Write down the sample rate and bit depth only after you have read them from the session or the file.
- Stereo only, unless a later project explicitly needs another format.
- No paid APIs and no paid hosting for these exercises.
- No autoplay.
