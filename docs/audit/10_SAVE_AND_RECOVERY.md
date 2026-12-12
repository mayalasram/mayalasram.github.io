# Save and recovery

## Keys

| Key | What it holds | Guest |
| --- | --- | --- |
| `girvinia.belgrade.v1` | Love Belgrade campaign | Not written for a GF guest session. `bindCampaign` skips guest recovery |
| Tunis campaign key used by `tunis/core` | Tunis campaign | Same pattern |
| `gf.roomtone.1/[city,role,slot]` | Room Tone done, call, finish, chapter items | Slot null: in-memory `Map` only |
| `gf:save:v1:…` | GF Core world slots | Ephemeral mode keeps memory. `saves.test.mjs` |
| `gf:maze:v1` | Maze round | Recovery module. Not crash-tested |
| `maja-lang` | en/fr | localStorage, ignored if it throws |
| GF identity | One local profile | Guest identity is not stored. A second local start is rejected |

These are separate. A Belgrade campaign win does not advance Room Tone, and Room Tone does not enter the passport.

## Rules that the code already enforces

- Belgrade `validate()` drops a bad schema instead of trusting it, and refuses `__proto__` keys.
- Room Tone `valid()` requires the item list to match the chapter objects in order. A corrupt inventory is rejected and, if storage throws, the page keeps going in memory (`writable=false`).
- `clear()` will not skip a chapter or rewrite an earlier one.
- If `localStorage` changed since this page read it, the write throws rather than overwrite. The UI then says “Storage conflict · progress in memory only”.
- Exit to the Journal asks. Guest copy says leaving clears the session. Save & quit is omitted for guests. Cancel is “Keep playing”.
- Core family lock: one confirmed change, then `family()` throws.

## Not proven here

Reload after a mid-chapter Room Tone win, two tabs racing, quota failure, private browsing, an old schema from before `gf.roomtone.1`, and restoring a passport into a second browser. The unit tests cover several of those for Core and for the campaign validators. They were not repeated against a live browser profile.

## Passport gaps

Export includes the locked local player, core saves under that id, records, and locker. It does not include:

- Room Tone (`gf.roomtone.1`)
- Midnight Maze
- Standalone Belgrade or Tunis campaign blobs
- The unsaved final sentence (by design)

AUD-5. Left for the creator.

## What the browser will not guarantee

A save can vanish if the user clears site data, if the quota is full, or in some private modes. The game already catches storage exceptions. It should keep saying so. This pass did not simulate a full disk.
