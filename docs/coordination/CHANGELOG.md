# Coordination changelog

## 10 December 2026 — Grok audio and map lot

Inspected `main` at `8d50799` (merge of ChatGPT visual fluidity, including the coast map and the ambience restart). No open pull requests. ChatGPT's branch pointed at the same parent as that merge.

Corrected:

- Sound off stopped the bed and sound on often started the next graph after the click, or not at all.
- Entering a Tunis district threw `ellipse` with six arguments, so the coastal clip never started.
- Harbour Hopper and Tower Climb opened a second `AudioContext`.
- The welcome context and the game context overlapped, and a pointer-down listener created a game context even after SOUND OFF.
- Pause used `display:grid` inline, so the `hidden` attribute did not dismiss the menu.
- Escape in a Tunis district both left for the map and opened pause.

Implemented:

- One context per world. Master mute is bus gain. The bed remains until the scene changes.
- Illustrated maps, district paint, and the active character drawn in the platform games.
- Play again next to Return to map on Tunis completions.

Tested in headless Chromium. Merged with `origin/main` through `f18f6fe` (ChatGPT lots through pull request 42, including the community form and the platform runner). The schematic Belgrade map, hidden rooms, differentiated enemies, and the runner stayed. District paint, the shared audio graph, named platform actors, and the character clothing marks stayed from this branch. The same 25 headless checks passed on that tree. No Google Drive upload was possible from this session.
