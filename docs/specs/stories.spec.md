# World stories

[RFC 0010](../rfcs/0010-world-stories.md) introduced the reader, [RFC 0011](../rfcs/0011-earth-in-twenty-chapters.md) expanded Earth to twenty chapters, and [RFC 0012](../rfcs/0012-chapter-diagrams.md) added interactive evidence figures. The [Moon investigations](moon-investigations.spec.md) specify the orbit, polar illumination and core scan controls.

| ID | Level | Requirement |
| --- | --- | --- |
| `STORY-001` | MUST | Each of the ten named destinations contains a distinct opening question, eight substantive addressable chapters (twenty for Earth, RFC 0011), explanatory visuals, linked evidence and a related destination. |
| `STORY-002` | MUST | With scripting enabled, semantic chapter links survive reload and Back/Forward. Presentation and image inspection preserve the current chapter. |
| `STORY-003` | MUST | With scripting disabled each story and its chapter links remain readable. Reader pages fit a 320 CSS-pixel viewport and a landscape phone without horizontal scrolling. |
| `STORY-004` | MUST | Image inspection offers fit, native pixels and stepped zoom, describes magnification above recorded detail, keeps keyboard focus within the dialog and returns focus to the opener on close. The dialog displays the current photograph’s credit and any licence stated in the chapter. |
| `STORY-005` | MUST | Chapter media resolves to local files, each raster has text alternatives and source attribution, and reader navigation does not fetch the full collection of other worlds. |
| `STORY-006` | MUST | Every story uses the landing page's ground, ink, gold and type tokens, and loads no deck theme. |
| `STORY-007` | MUST | No story photograph shows the edge of its frame: each meets the edge of the window or fades to black before its own edge, at 1440 and 390 CSS pixels wide. |
| `STORY-008` | MUST | Every story photograph is drawn in the proportions it was recorded in, at every layout: desktop, upright tablet, landscape and upright phone. |
| `STORY-009` | MUST | In all ten world stories, each chapter shows a photograph at least 2,000 px on its long side that is not the same picture as any other chapter's, in any story, or as the world's portrait. |
| `STORY-010` | MUST | The Mercury story's cold-trap figure lets the reader set a crater's latitude with a labelled, keyboard-operable control. The drawing and readout show the noon Sun's elevation, the fraction of the cross-section's width in shadow at noon, and whether the centre stays dark all day in the stated model. Without scripting the figure shows the same drawing and readout for 85° north and no control. |
| `STORY-011` | MUST | Each interactive diagram in the Earth story (RFC 0011) lets the reader set its inputs with labelled, keyboard-operable controls. The drawing and a text readout follow the model stated on the figure. Without scripting the figure shows its default drawing and readout and no controls. |
| `STORY-012` | MUST | Every Sun, Mercury and Venus chapter ends with a topic-specific interactive diagram. Every existing Earth evidence figure is interactive. A keyboard action changes the drawing and a text explanation. |
| `STORY-013` | MUST | Without scripting these figures show their default drawing and explanation, with inactive controls hidden. Figures and labels fit a phone viewport. |
| `STORY-014` | MUST | The Moon story lets readers reveal the Vavilov and Hertzsprung rim traces by keyboard. Each trace stays registered to the same terrain in the reading view and while zooming the photograph. |
