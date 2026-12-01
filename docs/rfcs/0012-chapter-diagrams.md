---
rfc: 0012
title: Interactive evidence at the foot of world-story chapters
status: Implemented
author: Codex
created: 2026-11-29
updated: 2026-11-30
supersedes: "-"
superseded-by: "-"
specs: docs/specs/stories.spec.md, docs/specs/moon-investigations.spec.md
---

# Interactive evidence at the foot of world-story chapters

## Summary

Every chapter about the Sun, Mercury and Venus ends with a diagram that lets a reader investigate the chapter's central question. Each existing Earth evidence diagram also becomes interactive. The Moon story adds investigations of synchronous rotation, sunlight around Shackleton and the interior of an Apollo 17 sample. Chapter photographs, image credits and the image inspector retain their place in the story.

The [chapter diagram tests](../../tests/functional/chapter-diagrams.spec.js) cover all eight chapters in each of the Sun, Mercury and Venus stories and all twelve Earth evidence figures. The [Moon investigations](../specs/moon-investigations.spec.md) have separate coverage for the orbit model, polar comparison and CT scan.

## Motivation

A reader looking at radar-bright ground on Mercury needs to distinguish what the antenna observed from what researchers infer about the deposit. In Earth's climate chapter, the question is how changing a physical quantity changes an outcome. These investigations call for different controls and different drawings.

## Design

Use labelled choices for comparing observations or stepping through a mechanism. Use a native range input for a continuously variable quantity with a defensible model. Cite the evidence close to the drawing. Identify idealizations and use physical units wherever a scale carries numerical meaning.

The page contains the initial geometry and its accompanying explanation in HTML. The shared chapter module reveals the comparison controls once it can pair each choice with a drawing and an explanation. A quantitative figure can bind its own native input. In both cases, the reader can inspect the initial state when scripting is disabled or the module fails to load. The figure follows the photograph and its caption in reading and presentation modes.

## Normative requirements

| ID | Level | Requirement | Specification |
| --- | --- | --- | --- |
| `STORY-012` | MUST | Each Sun, Mercury and Venus chapter ends with an interactive diagram relevant to its subject. Each existing Earth evidence figure is interactive. Keyboard input changes the visual state and its explanation. | [World stories](../specs/stories.spec.md) |
| `STORY-013` | MUST | The initial drawing and its explanation are readable without JavaScript, with inactive controls hidden. Figures and their labels fit a phone viewport. | [World stories](../specs/stories.spec.md) |
| `STORY-015` | MUST | The Moon story pairs an orbit model with a view from Earth, compares polar terrain with measured illumination, and lets readers examine an authentic scan of Apollo 17 sample 73002. Each investigation has a keyboard-operable control, a readable first view without scripting, and locally available visual evidence. | [Moon investigations](../specs/moon-investigations.spec.md) |

## Tradeoffs and rollout

Inline SVG increases the size of the story HTML. It preserves a common scale across a comparison, works offline, prints in place and keeps scientific marks inspectable. Reusing the same comparison control avoids separate navigation conventions across the stories. The Earth and Mercury numerical models keep their dedicated modules and validation cases.

## Moon investigations

The Moon story adds three investigations under the chapter photographs. An orbit control links the orientation of one surface landmark to its appearance from Earth. Readers can repeat an orbit with rotation switched off. A polar comparison places Shackleton in a regional mosaic and shows the fraction of 1,700 observations over six months in which each location was sunlit. The final chapter uses an X-ray scan of core 73002 to explain what preserving depth and the positions of individual grains allows researchers to study. Scientific images ship with the page and link to their records. The [Moon investigation requirement](../specs/moon-investigations.spec.md) covers these interactions and their static views.
