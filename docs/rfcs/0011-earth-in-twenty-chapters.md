---
rfc: 0011
title: Earth in twenty chapters
status: Implemented
author: Cosmos contributors
created: 2026-11-29
updated: 2026-11-30
supersedes: none (extends RFC 0010 for the Earth story only)
specs: docs/specs/stories.spec.md
---

# Earth in twenty chapters

The Earth story grows from eight chapters to twenty and becomes one immersive, cohesive account of the planet: what it looks like from outside, how its air and water move, what the ground and the interior are doing, what the planet was like in earlier epochs under conditions very different from today's, and how life and people change it. It ends on Voyager 1's Pale Blue Dot, to leave the reader with how small and fragile the whole of it is against the size of everything else. Eight chapters carry interactive diagrams that let the reader work a phenomenon out rather than read about it: four for today's planet and one for each deep-time epoch.

> Both stages shipped. The [Earth reader](../../stories/earth.html) contains all twenty chapters and the eight quantitative figures proposed here. [RFC 0012](0012-chapter-diagrams.md) also made the four existing comparisons interactive. The [observation ledger](../editorial/observations.md#earth-in-twenty-chapters) records the final image choices. The chapter table and rollout below preserve the original proposal.

## Goals

- A single thread from orbit, inward to the core, back through deep time, and out to the Pale Blue Dot, so each chapter hands something to the next.
- A wider range of Earth than today's water and carbon cycle: seasons, the magnetic field, tides, plates, the interior, ice, people, and four past epochs whose conditions differ sharply from today's.
- Eight interactive diagrams (seasons, tides, seismic waves, heat balance, and one per deep-time chapter: the deep-time clock, oxygen through time, the ice-albedo runaway and carbon dioxide against temperature), each computed from a stated model or a cited reconstruction, like the Mercury cold-trap figure (`STORY-010`).
- Every chapter keeps the series rules: its own photograph, at least 2,000 px on the long side, unique by dHash (`STORY-009`); NASA, ESA or ESO sources with credit and licence; linked evidence for every claim.

## Non-goals

- Changing the other nine stories. They stay at eight chapters.
- New libraries or a build step. Plain HTML, CSS and ES modules, as today.

## Anti-goals (a failure even if it technically works)

- A diagram that animates without teaching: every control must change a number the reader can read and the copy explains.
- A number on screen that is not computed from the stated model or cited from a source.
- A story that only works with scripting: every chapter, diagrams included, must read fully without JavaScript.
- Navigation that makes twenty chapters harder to move through than eight were.

## The twenty chapters

New chapters are marked ✱; interactive diagrams ⚙. Existing chapter copy stays unless a transition needs a sentence.

| # | Chapter | Act | What the reader learns | Photograph (candidate; builder verifies size and uniqueness) |
| --- | --- | --- | --- | --- |
| 1 | The blue in the picture | Seen from outside | Opening question: what keeps a world habitable | DSCOVR EPIC Pacific view (PR #29) |
| 2 | A narrow horizon | Seen from outside | The atmosphere is a thin shell | ISS023-E-57948 sunset limb (PR #29) |
| 3 | ✱⚙ Why seasons happen | Seen from outside | Tilt, not distance, sets the seasons | A solstice EPIC view showing a sunlit pole |
| 4 | ✱ An invisible shield | Seen from outside | The magnetic field turns the solar wind aside; aurora shows where it leaks in | ISS aurora photograph |
| 5 | Moving water uphill | Air and water | The water cycle | ISS020-E-047807 thunderstorms (PR #29) |
| 6 | The ocean remembers | Air and water | The ocean stores heat on long clocks | iss072e029445 Hurricane Milton (PR #29) |
| 7 | ✱⚙ The pull of the Moon | Air and water | Tides, spring and neap | Tidal flats from orbit (e.g. Bay of Fundy or Mont-Saint-Michel) |
| 8 | ✱ A surface in pieces | The ground | Plates, rifts and mountain belts | Himalaya or East African Rift from the ISS |
| 9 | ✱⚙ Listening to the inside | The ground | Seismic shadow zones reveal a liquid outer core | San Andreas Fault (Carrizo Plain) or an erupting volcano from orbit |
| 10 | A river carries a mountain | The ground | Erosion and the slow carbon cycle | STS072-738-019 Paraíba do Sul delta (PR #29) |
| 11 | ✱ Ice that keeps records | The ground | Ice sheets and the air trapped in ice cores | AS17-148-22727 Apollo 17 Earth with the Antarctic ice cap (moved from chapter 8) or a Greenland ice-sheet photograph |
| 12 | ✱⚙ A young, violent world | Deep time | The Hadean, about 4.4 billion years ago: a molten surface after the Moon-forming impact, then the first crust and water, recorded in the oldest mineral grains | Present-day evidence photographed from orbit, captioned as such (for example, an ancient craton or a lava field) |
| 13 | ✱⚙ The air fills with oxygen | Deep time | The Great Oxidation Event, about 2.4 billion years ago: microbes change the air, and iron rusts out of the oceans into banded iron formations | Banded iron country from orbit (for example, the Hamersley Range, Western Australia) |
| 14 | ✱⚙ Snowball Earth | Deep time | The Cryogenian, roughly 720 to 635 million years ago: ice reaches the tropics, and volcanic carbon dioxide eventually ends it | Present-day glacial deposits or a modern ice field from orbit, captioned as an analogue |
| 15 | ✱⚙ A hothouse planet | Deep time | The Cretaceous, around 100 million years ago: no permanent polar ice, high seas, warm poles, chalk laid down in shallow seas | Chalk coast or Cretaceous sea-floor rock from orbit (for example, the White Cliffs region) |
| 16 | Life joins the exchange | Life and change | Photosynthesis and the carbon cycle | iss074e0492148 Ucayali River (PR #29) |
| 17 | ✱ Lights at night | Life and change | People as a planetary force | ISS night photograph of a city region |
| 18 | ✱⚙ Balancing the heat | Life and change | Reflectivity and the greenhouse effect set surface temperature; links back to the snowball and the hothouse | Bright cloud and dark ocean in one frame, from the ISS |
| 19 | The neighbouring experiment | Life and change | Venus as the contrast | PIA00257 Venus 0° globe (PR #29) |
| 20 | ✱ A pale blue dot | Closing | Fragility and vastness; replaces *A world in transit*, whose "read the first image again" idea becomes a last look at Earth as one pixel | PIA23645 *Pale Blue Dot Revisited* (Voyager 1, 1990; 2020 reprocessing, 5230 × 5175). The original 1990 release, PIA00452, is 453 × 614 and fails the floor |

## The eight interactive diagrams

Each follows the cold-trap pattern: a pure ES module per diagram in `stories/` that exports its model functions (unit-tested with node:test) and wires a labelled native range input; the page ships the drawing and a readout sentence for a default state, and the control stays `hidden` until the script runs. Every figure states its model in one line under the drawing.

| Diagram | Controls | Model (stated on the figure) | Readout |
| --- | --- | --- | --- |
| Seasons | Day of the year; latitude | Solar declination δ = 23.44° × sin(360° × (day − 80) / 365). Noon Sun elevation = 90° − \|latitude − δ\|. Day length from the sunset hour angle, cos H = −tan(latitude) tan(δ), clamped to polar day or night. Orbit treated as a circle, so distance plays no part | Noon Sun height and hours of daylight, with polar day and night named |
| Tides | Moon's angle from the Sun–Earth line (phase) | Equilibrium tide: the solar tide is about 0.46 of the lunar tide; the combined range is √(1 + s² + 2s cos 2θ) relative to the Moon alone, s = 0.46 | Relative tidal range, with spring and neap named at 0°/180° and 90° |
| Seismic waves | Epicentre position around the globe | P waves reach every point to about 104° from the epicentre, are absent from about 104° to 140°, and reappear beyond 140°; S waves stop at about 104° because they do not cross the liquid outer core. Rays drawn schematically, not ray-traced | Which arcs receive P and S waves, and what that implies about the core |
| Heat balance | Planetary albedo; greenhouse strength | Single-layer energy balance: T = [S(1 − α) / (4σ(1 − ε/2))]^¼ with S = 1361 W/m² and σ the Stefan–Boltzmann constant; defaults α = 0.30, ε = 0.78 give about 288 K (15 °C) | Surface temperature in °C, with "no greenhouse" (ε = 0) about −19 °C (254.6 K) named |
| Deep-time clock (chapter 12) | A point in Earth's history, from 4.6 billion years ago to today | Earth's 4.6 billion years scaled onto one 24-hour day: clock time = 24 h × (4.6 − age in billions of years) / 4.6. Event ages cited (for example oldest zircons about 4.4, Great Oxidation about 2.4, Snowball about 0.7, Cretaceous about 0.1, our species about 0.0003) | The clock time of the chosen moment and the nearest named event; the young world fills the first hour |
| Oxygen through time (chapter 13) | A point in time from 4 billion years ago to today | A published reconstruction of atmospheric oxygen as a fraction of today's level, drawn as a band because the estimates are ranges (for example Lyons, Reinhard and Planavsky 2014, *Nature* 506, 307), with the banded-iron-formation window marked. No model: plotted, cited values only | The oxygen range at that time, on a log scale, and whether banded iron was forming |
| Ice-albedo runaway (chapter 14) | Latitude of the ice edge, from the poles to the equator | The heat-balance model with today's greenhouse strength, and planetary albedo mixed by area: the share of the surface poleward of latitude φ is 1 − sin φ, with ice albedo 0.6 and ice-free albedo 0.3 (builder cites values) | Surface temperature as the ice spreads, and the point past which more ice makes it colder still |
| Carbon dioxide and temperature (chapter 15) | Carbon dioxide from 280 ppm (pre-industrial) to about 2,000 ppm | Equilibrium warming ΔT = S × log₂(C / 280), with S = 3 °C per doubling and the likely range 2.5 to 4 °C (IPCC AR6), added to a cited pre-industrial global mean | Warming and global mean temperature, with the range; a marker for a cited mid-Cretaceous carbon dioxide estimate |

Builder verifies each constant against a NASA, NOAA or USGS source and cites it on the figure or in the chapter's evidence.

The heat-balance defaults describe today. Its copy points the reader at the two deep-time extremes: raise the reflectivity toward a frozen surface (chapter 14) or the greenhouse strength toward a high-carbon-dioxide air (chapter 15) and watch the temperature run away in either direction. That is a qualitative link; the single-layer model is not a simulation of either epoch, and the figure says so. The ice-albedo figure in chapter 14 shares the same energy-balance module.

The deep-time figures carry the same honesty rule: the clock is an exact rescaling of cited ages; the oxygen band is a cited reconstruction shown with its uncertainty; the ice-albedo and carbon dioxide figures are stated simple models and say they are not simulations of the Cryogenian or the Cretaceous.

## The deep-time chapters

Nobody photographed these epochs, so their photographs show present-day places where the rock record of each epoch is exposed, or modern analogues, and each caption says which. Every date is given as approximate and cited (USGS, NASA or a peer-reviewed source). The four chapters run in time order and sit between *Ice that keeps records*, whose ice cores reach back hundreds of thousands of years, and *Life joins the exchange*, so the reader steps from the recent past into deep time and comes back to today's living planet.

## Approaches considered

- **A. One large PR** with everything. Rejected: a single review for twenty chapters, twelve new photographs, navigation and eight diagrams; a problem in one part holds up the rest.
- **B. Staged (chosen).** Stage 1: the twenty-chapter story with copy, sources, photographs, the Pale Blue Dot ending, navigation that fits sixteen, and a static drawing for each of the eight diagrams so every chapter reads complete. Stage 2: eight small PRs, one per diagram, each turning its static drawing into the interactive figure. The two energy-balance figures (heat balance, ice-albedo) share one module, built with whichever lands first. The live story is never half-built.
- **C. Diagrams first.** Rejected: the interactives would have no chapters to live in until the story lands.

## Navigation for twenty chapters

Today the chapter rail is a grid of eight equal columns (`.outline ol { grid-template-columns: repeat(8, …) }`); twenty will not fit that way. The builder chooses the layout within these constraints:

- No sideways page scroll at 320 px (`STORY-003`), and every chapter reachable in one tap from the rail or the chapter chooser.
- The current chapter is always visible and marked in the rail.
- Present mode, keyboard navigation and the print companion handle twenty chapters.
- The five act names (Seen from outside, Air and water, The ground, Deep time, Life and change) may label groups in the rail; with twenty chapters this is recommended.

## Spec changes

- `STORY-001`: each destination has eight chapters, except Earth, which has twenty. The functional test counts chapters per world.
- `STORY-011` (stage 2, one row per diagram or one row covering all eight): the Earth diagrams' controls, readouts and no-script behaviour, in the form of `STORY-010`.
- Budgets in `STORY-005` are re-measured for Earth after stage 1 and documented if raised.

## Calls made in writing this up (open to change)

- Twenty chapters: the sixteen agreed plus four deep-time chapters; the Pale Blue Dot replaces *A world in transit* rather than following it.
- Apollo 17's whole-Earth photograph moves from the old chapter 8 to *Ice that keeps records*, because it was the first Apollo view to show the south polar ice cap.
- The story's opening question widens from water alone to the whole planet. Proposed title and question: *A Planet That Keeps Changing* stays; the question becomes "What makes this one world a home, and how long has it been one?"
- Only Earth leaves the eight-chapter rule; the spec names it as the exception.
- The deep-time epochs chosen are the Hadean, the Great Oxidation Event, Snowball Earth and the Cretaceous hothouse: fire, oxygen, ice and heat. The last glacial maximum is left to *Ice that keeps records*.

## Left to the builder

- Exact chapter copy (70 to 100 words each, in the existing voice), the evidence lists, and the transitions between acts.
- The final photograph for each new chapter, within the series rules; candidates above are starting points.
- The rail layout, within the navigation constraints.
- Drawing style of the eight diagrams, consistent with the cold-trap figure.
