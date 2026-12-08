# Audio drops

- **Featured preview (home and Projects):** keep the stable path `featured.mp3`. Edit `data/featured.json` when the clip changes, and mirror the visible English sentences in `index.html` and `works.html` so the page still makes sense if JavaScript is off.
- **What the file actually is:** `featured.mp3` is an MP3 preview, 48 kHz, stereo, 320 kbps, about 4:12. It is the same file as `A_Walk_in_La_Marsa_compressed.mp3`. Do not label it as a 24-bit WAV. The master format is not published here.
- **Date tag:** the preview file stores `2025-02-1`. Copy that tag as written until Maja confirms a calendar date.
- **Do not re-encode, normalize, or replace a master** without Maja's approval. Do not upload WAV masters to this public repository unless she explicitly asks.
- Every `<audio>` element stays without `autoplay`, with `controls` and `controlslist="nodownload"`. The site does not offer a download button. A direct address can still fetch a public file; hiding the browser's download icon is not protection.
