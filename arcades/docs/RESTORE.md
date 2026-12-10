# Restore

1. Unzip `Love_Belgrade_Master_v2.3.zip` with a normal unzip tool. Check `SHA256SUMS.txt` from inside the archive with `sha256sum -c SHA256SUMS.txt`.
2. Serve the unzipped folder with any static file server. Open `arcades/index.html`. Modules and JSON do not load reliably from a `file://` address.
3. Story data lives in the browser under `girvinia.belgrade.v1`. Removing that key starts a fresh story. The Tunis key `girvinia.tunis.v1` is a different game. The supplement key `girvinia.belgrade.core.v1` is read only when the story key is missing.
4. The original v2.1 zip is at `arcades/docs/recovery/Girvinia_Master_v2.1_original.zip`. Leave it unmodified. Its SHA-256 is `48aa849c0c6ffc1156924d50c61de0a1c9a9200348c2a004ba9e36b5abf4a364`.
5. This archive is not a Google Drive upload. The Drive folders named in the recovery brief were not written by this environment.

To put the game back into this website, keep `arcades/` at the repository root and keep the Journal links pointed at `arcades/index.html` and `arcades/demo/`. Do not merge that change to `main` until the creator has played the preview.
