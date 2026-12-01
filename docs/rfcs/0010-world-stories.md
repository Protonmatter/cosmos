---
rfc: 0010
title: Ten illustrated world stories
status: Implemented
author: Cosmos contributors
created: 2026-11-28
updated: 2026-11-30
supersedes: LAND-010 and LAND-011 from RFC 0009
specs: docs/specs/landing.spec.md, docs/specs/stories.spec.md
---

# Ten illustrated world stories

> The original rollout had eight chapters per world. [RFC 0011](0011-earth-in-twenty-chapters.md) expanded Earth to twenty. All 92 chapters now meet the [chapter photograph requirement](../specs/stories.spec.md).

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

## A photograph for every chapter

Before this change, 38 of the 80 chapters showed a photograph and the other 42 a diagram alone. Those 38 photographs were only 23 different pictures, and 18 were under 2,000 pixels on their long side. Each chapter now gets a photograph of its own, one world per pull request, in the landing page’s order, starting with the Sun.

- **Diagrams stay.** A chapter that had only a diagram keeps it and gains a photograph: the photograph beside the copy, as in a photograph chapter, and the diagram beneath both.
- **Unique, and large enough.** `STORY-009` checks every chapter of each finished world. It must have a photograph at least 2,000 pixels on its long side, and that photograph must not be the same picture as any other chapter’s, in any story, or as the world’s portrait. “The same picture” is judged by a 256-bit difference hash, not by file name. The same photograph at another size scores 0 to 2. Distinct photographs, even two plain solar discs from different instruments, score above 70. The test fails at 24 or below.
- **Sources.** NASA, ESA and ESO imagery, with each product’s own credit, and the licence where the product carries one. Each photograph is recorded in the [observation ledger](../editorial/observations.md).
- **An even edge.** Photographs fade to black in a thin, even band on all four sides, instead of fading deeply from the copy’s side. With a photograph in every chapter, the evidence can sit anywhere in a frame. The deep fade dimmed the 2012 filament eruption, which leaves the Sun at the left of its frame.
- **Colour.** `tools/image-variants.py` now converts an embedded colour profile to sRGB before writing WebP, which carries no profile. An Adobe RGB photograph no longer looks duller on the site than it was published.

### Which rim came first?

The Artemis II photograph of Vavilov gives readers a way to determine the order of two impacts. Readers first inspect the unmarked terrain, then reveal a trace of Vavilov and the estimated course of Hertzsprung’s outer rim. The caption identifies the distinction. `STORY-014` covers the keyboard reveal and the alignment of both traces with the photo through zoom. The reader keeps the original chapter address.

## A diagram the reader can move

Chapter 3 of the Mercury story draws a cold trap. A latitude control lets the reader move the crater toward the pole and redraws the Sun, its rays, the shadow and a one-sentence readout (`STORY-010`). The drawing is a model, and the figure says so: a round bowl one fifth as deep as it is wide, on flat ground, with the Sun as a point and Mercury's 0.034° tilt taken as zero. At local noon the Sun stands 90° minus the latitude above the horizon. The percentage refers to the width in shadow along the noon cross-section. The shadow rotates as the Sun changes direction. Only at the bowl’s centre is the rim equally high in every direction, so if the noon Sun misses the centre, it stays dark throughout the day. The geometry lives in `stories/cold-trap.js`, which only the Mercury story loads, and is unit-tested in `tests/validation/cold-trap.test.js`. The page ships the figure drawn for 85° north, so without scripting the reader sees the same drawing and sentence and no control.

## Review

The [original slide audit](../editorial/slide-audit.md) covers all 42 existing plates. The [observation ledger](../editorial/observations.md) records the input used for each new image and credits. The [requirements](../specs/stories.spec.md) cover the new journeys. Source checking and automated tests do not substitute for a planetary-science editor, rights review for a particular venue, assistive-technology testing and evaluation with visitors.

[Commission and audit](https://chatgpt.com/share/6b0acdcf-3f8c-83ea-bac5-2abcee8777c7)
