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
- The repository browser suite includes coverage of single-click navigation, direct entry, history, modal focus, no-script reading and the JunoCam explorer. The pull request's checks record the result against the project lockfile.

## Open editorial checks

An independent science edit, confirmation of individual legacy image records and reuse terms, physical-device and assistive-technology testing, and observation of first-time visitors remain outstanding. These browser measurements use CSS pixels on an emulated display. They do not establish field loading times or readability from a particular projector distance.
