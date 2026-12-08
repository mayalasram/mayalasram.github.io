# Sound metadata template

Add a real recording to `data/sounds.json` by copying the object below. Delete this explanation from the JSON file. Do not publish an empty example as a card. This file is not a page on the website.

Leave unknown facts as `null` or as an empty string. The library hides those lines.

`preview` is the public MP3. It is not the master. Put verified master facts in `originalFormat`, `sampleRate`, `bitDepth`, and `channels`. If you only know the MP3's numbers, write them in `previewFormat` and leave the master fields null.

`availability` must stay `"preview-only"` until a download is explicitly approved. The page does not show a download button.

`recordingDate` is a confirmed calendar date, or the date tag copied from the file if that is all you have. Say which one it is in the description if there is any doubt.

Do not invent a coordinate. The Sound Map uses `location` and `country` only.

```json
{
  "id": "recording-001",
  "title": {
    "en": "",
    "fr": ""
  },
  "collection": {
    "en": "",
    "fr": ""
  },
  "location": "",
  "country": "",
  "recordingDate": null,
  "equipment": null,
  "microphone": null,
  "originalFormat": null,
  "sampleRate": null,
  "bitDepth": null,
  "channels": null,
  "previewFormat": null,
  "durationSeconds": null,
  "description": {
    "en": "",
    "fr": ""
  },
  "tags": [],
  "preview": "",
  "image": "",
  "copyright": "Maja Lasram",
  "availability": "preview-only",
  "relatedResearch": ""
}
```

The object above is a blank form. It is not a recording.
