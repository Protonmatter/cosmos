/**
 * Validation: the model behind the Earth story's tides figure (STORY-011).
 * Equilibrium tide: the solar tide is 0.46 of the lunar one, and the combined range is
 * sqrt(1 + s^2 + 2 s cos 2θ) times the Moon's tide alone, θ the Moon's angle from the Sun.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { moonAngle, tidalRange, phaseName, tideKind, tidesSentence, SYNODIC } from '../../stories/tides.js';

const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} is not ${b}`);

test('the Moon goes once round in a synodic month of 29.53 days @REQ STORY-011', () => {
  near(SYNODIC, 29.53);
  near(moonAngle(0), 0);
  near(moonAngle(SYNODIC / 2), 180);
  near(moonAngle(SYNODIC / 4), 90);
});

test('the range is 1.46 at new and full Moon and 0.54 at the quarters @REQ STORY-011', () => {
  near(tidalRange(0), 1.46);
  near(tidalRange(180), 1.46);
  near(tidalRange(90), 0.54);
  near(tidalRange(270), 0.54);
  near(tidalRange(45), Math.sqrt(1 + 0.46 ** 2));
});

test('phases and tide kinds are named from the same angle @REQ STORY-011', () => {
  assert.equal(phaseName(0), 'new Moon');
  assert.equal(phaseName(7.4), 'first quarter');
  assert.equal(phaseName(14.8), 'full Moon');
  assert.equal(phaseName(22.1), 'last quarter');
  assert.equal(phaseName(29), 'new Moon');
  assert.equal(phaseName(3.7), 'waxing crescent');
  assert.equal(tideKind(1.46), 'a spring tide');
  assert.equal(tideKind(0.54), 'a neap tide');
  assert.equal(tideKind(1.1), 'between spring and neap');
});

test('the readout reads from the day after new Moon @REQ STORY-011', () => {
  assert.equal(tidesSentence(0), 'Day 0 after new Moon (new Moon): the tidal range is 1.46 times the Moon’s tide alone, a spring tide.');
  assert.match(tidesSentence(7), /^Day 7 after new Moon \(first quarter\): the tidal range is 0\.5\d times the Moon’s tide alone, a neap tide\.$/);
  assert.match(tidesSentence(15), /full Moon.*a spring tide/);
});

test('seen from above the North Pole the Moon goes counterclockwise: first quarter below Earth @REQ STORY-011', async () => {
  const { tidesShapes } = await import('../../stories/tides.js');
  const at = d => tidesShapes(d).moon;
  assert.ok(at(0).x < 150, 'new Moon sits toward the Sun, on the left');
  assert.ok(at(SYNODIC / 4).y > 86, 'first quarter is below Earth on screen');
  assert.ok(at(SYNODIC / 2).x > 150, 'full Moon is opposite the Sun');
  assert.ok(at(3 * SYNODIC / 4).y < 86, 'last quarter is above Earth on screen');
});
