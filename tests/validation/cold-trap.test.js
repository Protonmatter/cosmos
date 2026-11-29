/**
 * Validation: the geometry behind the Mercury story's cold-trap figure (STORY-010).
 * The figure only shows numbers these functions compute, so the numbers are tested here.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { noonElevation, shadowEdge, shadedFraction, deepestPointDark } from '../../stories/cold-trap.js';

const near = (actual, expected, eps = 1e-9) => assert.ok(Math.abs(actual - expected) < eps, `${actual} is not ${expected}`);
const tan = (deg) => Math.tan(deg * Math.PI / 180);

test('the noon Sun stands at 90 degrees minus the latitude @REQ STORY-010', () => {
  near(noonElevation(85), 5);
  near(noonElevation(60), 30);
  near(noonElevation(90), 0);
});

test('a Sun on the horizon leaves the whole bowl dark @REQ STORY-010', () => {
  near(shadowEdge(0), 1);
  near(shadedFraction(0), 1);
});

test('the shadow follows the rim-crest line onto a bowl one fifth as deep as wide @REQ STORY-010', () => {
  // x_s / R = 1 - tan(e) * R / d, with R / d = 2.5
  near(shadowEdge(5), 1 - 2.5 * tan(5));
  near(shadedFraction(5), 1 - 1.25 * tan(5));
});

test('a high Sun lights the whole bowl and the shadow is clamped, not negative @REQ STORY-010', () => {
  near(shadowEdge(45), -1);
  near(shadedFraction(45), 0);
  near(shadedFraction(80), 0);
});

test('the deepest point stays dark below 21.8 degrees of Sun @REQ STORY-010', () => {
  assert.equal(deepestPointDark(21.7), true);
  assert.equal(deepestPointDark(21.9), false);
  assert.equal(deepestPointDark(0), true);
});

test('a shallower bowl needs a lower Sun to keep its floor dark @REQ STORY-010', () => {
  assert.ok(shadedFraction(10, 0.05) < shadedFraction(10, 0.2));
  assert.equal(deepestPointDark(10, 0.05), false);
});
