# File ownership

Ownership is a warning, not a lock. Read the other side's last commit before editing the same file.

| Area | Recent editor | Notes |
| --- | --- | --- |
| `feature/chatgpt-visual-fluidity` | ChatGPT | Do not commit on this branch. |
| `cursor/grok-audio-visual-4c4d` | Grok | Audio session, maps, this audit. |
| `tunis/core/audio.js`, `arcades/src/audio.js`, `shared/audio/resume.js` | Grok | Master mute and one context. |
| `shared/audio/gsb01/startup-audio.js`, `assets/gsb-boot.js` | Grok, on top of the v0.4 welcome | Context is handed over. The wav is unchanged. |
| `shared/gameplay/platform.js` | ChatGPT | Physics, game feel, runner, and checkpoint drawing. Grok does not edit this file in the urban-encounter lot. |
| `tunis/core/explore.js` | Shared | ChatGPT owns cellar, dialogue blocking, and district collision. Grok's hook calls `tunis/core/street-life.js`. |
| `tunis/core/street-life.js`, `arcades/src/street-life.js`, `shared/encounters/` | Grok | Hamma Guediri and provisional Miki. |
| `shared/shell/community.js`, `shared/community/` | ChatGPT, then Grok | The form came from pull request 40. Validation and the empty receiver came from Grok. Online submission stays off until the Apps Script is deployed. |
| `arcades/src/main.js`, `arcades/src/world.js` | Grok | Sound button, city map, street paint. |
| `shared/shell/pause.js` | Grok | Hide the grid when Play is pressed. |
| `shared/render/`, `tunis/core/scenery.js`, `shared/render/belgrade-art.js` | Grok | Cached plates, climate, weather bed. |
| `arcades/src/save.js` | ChatGPT | Room whitelist and studio save. Not edited in the pixel-climate lot. |
| `docs/coordination/` | Grok | This folder. |
