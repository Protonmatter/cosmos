# Reviewing the world stories

From the home page, click an off-centre portrait. It should open that world's own first chapter immediately. Open the chapter list and follow a named chapter. Reload the page, move forward and use browser Back. Inspect an image with the keyboard and press Escape. The same chapter should stay in view and focus should return to its image control.

## Preview frames

| Mars reader, 1440 × 900 | Mercury reader, 390 × 844 | Saturn presentation, 1600 × 900 |
| --- | --- | --- |
| [Desktop capture](previews/desktop.jpg) | [Full phone capture](previews/mobile.jpg) | [Daphnis at the gap edge](previews/present.jpg) |

## Checks run during implementation

- Static validation and requirement traceability ran against the working tree.
- A separate Chromium 151 direct-file check exercised all ten home-page portrait links, all 80 chapters and their active images, each return-to-world link, browser history and refresh, plus keyboard focus in the story image dialog.
- The check measured horizontal document overflow in all 80 chapters at 320 × 568, 360 × 800, 390 × 844, 844 × 390, 768 × 1024, 1024 × 1366, 1440 × 900 and 3840 × 2160. All 640 measurements fit the viewport.
- A second pass used Chromium 151 and Playwright WebKit 26.5 on Windows at 320 × 568, DPR 2, doubled root text size and reduced motion. All 80 chapters fit in both engines after the evidence lists and chapter navigation were adjusted. Blocking the Mars opening image in each engine preserved its description, caption, narrative and next-chapter link. Safari on Apple devices and Firefox were not exercised.
- The repository browser suite includes coverage of single-click navigation, direct entry, history, modal focus, no-script reading and the JunoCam explorer. The pull request's checks record the result against the project lockfile.

## Cold entry and image cost

Each story links one low-priority, print-only stylesheet containing compact copies of its own photographs. Before HTTP compression, stylesheet sizes range from about 15 KiB (Neptune, whose chapters do not yet have their own photographs) to 261 KiB (Earth's twenty chapters); the other stories are 67 to 123 KiB (measured 30 November 2026). This is an additional stylesheet transfer on browsers that fetch print styles during screen reading. The full plates retain their normal lazy loading. “Print story” waits for their decoding. A native print dialog can take its snapshot immediately and uses the compact photograph wherever a plate is still loading. Regenerate these styles with `python tools/story-print-previews.py` after updating a story's photographs.

Each measurement used a fresh Chromium 151 context with a cold cache. The local file-backed HTTP response handler introduced no network throttling and blocked external fonts. Only the active chapter requested a raster in each case. The estimated decoded footprint is width × height × four bytes and excludes browser overhead. The regression suite repeats these entries against the repository HTTP server, with a budget of about 135% of each measured size. The Sun entry was re-measured when its chapters received their own photographs: more bytes than the 1425-pixel image it replaced, and a smaller decoded footprint. The Uranus entry was re-measured for the same reason: the 2,000-pixel Voyager pair replaces the 1920-pixel portrait, and the 1440-pixel derivative it selects costs more bytes and a larger decoded footprint.

| Entry | CSS viewport and pixel ratio | Selected image | Raster bytes | Estimated decoded size |
| --- | --- | --- | ---: | ---: |
| Mars opening | 1440 × 900, DPR 1 | Kodiak, 720 × 960 | 105,640 | 2.64 MiB |
| Uranus opening | 390 × 844, DPR 2 | Voyager 2 true- and false-colour pair, 1440 × 720 | 40,750 | 3.96 MiB |
| Sun, “The loops at the limb” | 390 × 844, DPR 3 | AIA loops at the limb, 10 February 2026, 1440 × 1152 | 145,764 | 6.33 MiB |

The Mars native-pixel inspection can request the 2560 × 3412 derivative, 839,982 bytes on disk and roughly 33.3 MiB decoded. Opening the story at desktop DPR 1 requested only the 720-pixel derivative. Native and enlarged views display the same recorded image detail. Time-to-display and interaction latency will depend on delivery, network and device.

Proposed 75th-percentile field goals are LCP ≤ 2.5 s, INP ≤ 200 ms and CLS ≤ 0.1. No field sample or throttled timing study is available for this branch. [Web Vitals thresholds](https://web.dev/articles/vitals)

## Open editorial checks

An independent science edit, confirmation of individual legacy image records and reuse terms, physical-device and assistive-technology testing, and observation of first-time visitors remain outstanding. These browser measurements use CSS pixels on an emulated display. They do not establish field loading times or readability from a particular projector distance.
