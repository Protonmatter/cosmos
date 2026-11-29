/**
 * Validation: the ice-albedo figure in the Earth story (STORY-011).
 * The heat balance of chapter 18 with today's greenhouse strength (0.78); planetary albedo
 * mixed by area: ice poleward of latitude φ covers 1 − sin φ of the globe and reflects 0.6,
 * the rest reflects 0.3.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { iceShare, planetAlbedo, iceCelsius, FREEZING_EDGE, iceSentence, iceShapes } from '../../stories/ice-albedo.js';

const near = (a, b, eps) => assert.ok(Math.abs(a - b) < eps, `${a} is not within ${eps} of ${b}`);

test('ice covers 1 − sin φ of the globe @REQ STORY-011', () => {
  near(iceShare(90), 0, 1e-12);
  near(iceShare(30), 0.5, 1e-12);
  near(iceShare(0), 1, 1e-12);
});

test('reflectivity and temperature match the chapter’s list @REQ STORY-011', () => {
  assert.deepEqual([90, 60, 30, 0].map(p => planetAlbedo(p).toFixed(2)), ['0.30', '0.34', '0.45', '0.60']);
  assert.deepEqual([90, 60, 30, 0].map(p => Math.round(iceCelsius(p))), [15, 11, -2, -23]);
});

test('more ice is always colder, and the average crosses freezing near 34° @REQ STORY-011', () => {
  for (let p = 90; p > 0; p--) assert.ok(iceCelsius(p - 1) < iceCelsius(p));
  near(iceCelsius(FREEZING_EDGE), 0, 1e-6);
  assert.ok(FREEZING_EDGE > 33 && FREEZING_EDGE < 34, String(FREEZING_EDGE));
});

test('the readout gives ice share, reflectivity and temperature @REQ STORY-011', () => {
  assert.equal(iceSentence(90), 'With no ice, Earth reflects 30% of sunlight and the surface averages about 15 °C.');
  assert.equal(iceSentence(60), 'With ice reaching 60° latitude, 13% of the surface is ice, Earth reflects 34% of sunlight and the surface averages about 11 °C.');
  assert.equal(iceSentence(30), 'With ice reaching 30° latitude, 50% of the surface is ice, Earth reflects 45% of sunlight and the surface averages about −2 °C, below freezing.');
  assert.equal(iceSentence(0), 'With ice reaching the equator, all of the surface is ice, Earth reflects 60% of sunlight and the surface averages about −23 °C, below freezing.');
});

test('the drawing follows the ice edge and stays in frame @REQ STORY-011', () => {
  const warm = iceShapes(90), cold = iceShapes(0);
  assert.ok(cold.dot.x > warm.dot.x && cold.dot.y > warm.dot.y);
  assert.equal(warm.capHeight, 0);
  for (const p of [90, 45, 0]) {
    const s = iceShapes(p);
    assert.ok(s.dot.y >= 20 && s.dot.y <= 150 && s.dot.x >= 150 && s.dot.x <= 388);
    assert.ok(!JSON.stringify(s).includes('NaN'));
  }
});
