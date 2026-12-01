# Specification — Visual appearance

**Area:** `VIS` · **Introduced by:** [RFC 0002](../rfcs/0002-quality-gates-and-cicd.md) ·
**Status:** Active

The key words MUST, MUST NOT, SHOULD, SHOULD NOT, and MAY are to be interpreted as
described in [RFC 2119](https://www.rfc-editor.org/rfc/rfc2119) and
[RFC 8174](https://www.rfc-editor.org/rfc/rfc8174), and only when they appear in
uppercase.

## Context

The decks are a visual medium. Most of what could go wrong with them — a slide
that overflows, a colour that stops contrasting, an image that loads at the wrong
aspect ratio — is invisible to structural assertions and obvious in a picture.

Visual comparison is also the least stable technique in the suite, so it is scoped
deliberately: four representative views rather than every page, and one pinned
renderer rather than whatever the contributor happens to run.

Each visual requirement is SHOULD. When a comparison runs, a mismatch fails the visual job and CI uploads the diff for review. An intentional change goes through baseline review.

## Requirements

| ID | Level | Requirement |
| --- | --- | --- |
| `VIS-001` | SHOULD | The landing page renders unchanged against its approved baseline |
| `VIS-002` | SHOULD | The beta preview renders unchanged against its approved baseline |
| `VIS-003` | SHOULD | The opening slide of a deck renders unchanged against its approved baseline |
| `VIS-004` | SHOULD | The explorer grid renders unchanged against its approved baseline |

## Baseline management

The [screenshot tests](../../tests/visual/appearance.spec.js) look in `tests/visual/appearance.spec.js-snapshots/`. The repository currently has no baselines, so all four tests skip. The same guard applies to `--update-snapshots`, which prevents the workflow from creating the first set. A successful visual job can therefore contain zero image comparisons.

Because fonts are stubbed, the baselines show fallback typography rather than
Cormorant Garamond and Lora. That is intentional: the purpose is to detect *change*,
and a baseline that depends on a third-party font file is a baseline that changes
for reasons unrelated to this repository.

Once the first baselines are in place, the [Update visual baselines workflow](../../.github/workflows/visual-baselines.yml) refreshes them on `ubuntu-24.04` and opens a pull request for review.
