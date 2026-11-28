---
rfc: 0010
title: Ten illustrated world stories
status: Draft
author: Cosmos contributors
created: 2026-11-28
updated: 2026-11-28
supersedes: LAND-010 and LAND-011 from RFC 0009
specs: landing.spec.md, stories.spec.md
---

# Ten illustrated world stories

A reader choosing Mercury now opens *Firelight and Permanent Shadow*. Eight chapters follow the polar-ice question from sunlight geometry to Arecibo radar and MESSENGER neutron measurements. The same navigation serves ten individually authored investigations. The Sun and Moon each have a place alongside the eight planets.

## Visitor journeys

| Entry | Destination | Continue |
| --- | --- | --- |
| Portrait, named world link or Sun call to action | The opening chapter of one world | Chapters, next, evidence, related story |
| Solar System Atlas | Comparative plates and physical properties | The specific world story or the moons collection |
| Jupiter story | Weather, gravity and interior inference | JunoCam instrument story or processed-image explorer |
| Chapter link | Named scene with a source and visual explanation | Inspect an image, return to the same chapter, follow browser history |
| Present | The same authored scene in a 16:9 composition on a wide display | Arrow keys, chapter chooser, print companion, exit to reading |

## Editorial and rendering decisions

Each story is a standalone HTML file. Chapter IDs identify an idea and should survive title or order changes. The shared script adds paging, presentation and image inspection. Without scripting, native fragment links and all eight chapters remain usable. Keeping one copy of each scene makes its caption, sources, printed text and projected text agree.

Each opening poses a question. The next six chapters build the explanation through observations, mechanisms and alternatives. The conclusion revisits the opening evidence or follows it to a new measurement. Two examples of the intended visual reading are the rippled gap edge in Cassini’s Daphnis observation and the bright cloud patches and rings in Webb’s infrared Neptune observation.

The reader alternates whole-image plates, comparison tables and diagrams with equivalent text. Controls and credits sit outside the image. Source width descriptors follow the committed raster dimensions. Fit shows the whole image. Native pixels uses one device pixel per derivative pixel at the current display density. Enlarge the page to increase text size. The source link opens the archive or identifies a legacy project asset.

## In the landing page's design

The stories are the next step of the walk that [RFC 0009](0009-the-landing-page.md) opens, so they are drawn the same way. The first version imported `classical.css`, the decks' paper theme, and overrode it piece by piece. It drew a light mat round every photograph and let the edges of wide frames show against a slate ground.

- **One set of tokens.** `stories/reader.css` declares the landing page's ground, ink, gold, rules and type, copied from `index.html` rather than shared, so that the landing page stays one file. `STORY-006` holds the two equal.
- **The opening is the portrait the reader chose.** Each story opens on the same drawing from `site/worlds/`, with the same label, name and size line as on the landing row. Below it, the question and the first photograph.
- **Photographs are never framed.** Each sits beside its copy, never under it, runs to the edge of the window and fades to black on its other sides. Colours inside the frame are left as published, and the inspector still shows the whole image. `STORY-007` checks the rendered edges at 1440 and 390 CSS pixels, and `STORY-008` that no layout stretches or squeezes a photograph: on phones and upright tablets each is bounded on both axes and fades on every side.
- **Diagrams lose their card.** A gold label, the diagram on black and hairline rows.
- **Navigation is the landing's.** The chapters are a hairline rail with a gold mark, segments on a phone. Back is a round arrow, Next chapter the gold pill. The end of a story hands on to its related world with that world's portrait, as the route's "then" joins one leg to the next.

A cross-document view transition that carried the portrait from the landing row into the story was built and taken out. With it, Chromium lays the page out before `reader.js` hides the other chapters, and their photographs load, which `STORY-005` forbids.

## Review

The [original slide audit](../editorial/slide-audit.md) covers all 42 existing plates. The [observation ledger](../editorial/observations.md) records the input used for each new image and credits. The [requirements](../specs/stories.spec.md) cover the new journeys. Source checking and automated tests do not substitute for a planetary-science editor, rights review for a particular venue, assistive-technology testing and evaluation with visitors.

[Commission and audit](https://chatgpt.com/share/6b0acdcf-3f8c-83ea-bac5-2abcee8777c7)
