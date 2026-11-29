/**
 * Validation: the model behind the Earth story's seasons figure (STORY-011).
 * Declination 23.44° × sin(360° × (day − 80) / 365); noon Sun 90° − |latitude − declination|;
 * day length from the sunset hour angle, cos H = −tan(latitude) tan(declination).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { declination, noonElevation, daylightHours, dateLabel, seasonsSentence, seasonsShapes, daylightCurve } from '../../stories/seasons.js';

const near = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) < eps, `${a} is not ${b}`);

test('the Sun stands over 23.44° N on 21 June and 23.44° S on 21 December @REQ STORY-011', () => {
  near(declination(172), 23.44 * Math.sin(2 * Math.PI * 92 / 365));
  assert.ok(declination(172) > 23.4);
  assert.ok(declination(355) < -23.4);
  near(declination(80), 0);
});

test('noon Sun height at 45° N is about 68° in June and 22° in December @REQ STORY-011', () => {
  assert.equal(Math.round(noonElevation(45, 172)), 68);
  assert.equal(Math.round(noonElevation(45, 355)), 22);
  assert.ok(noonElevation(-45, 172) < noonElevation(-45, 355));
});

test('daylight at 45° N runs from about 8 h 35 min to 15 h 26 min @REQ STORY-011', () => {
  const june = daylightHours(45, 172), december = daylightHours(45, 355);
  assert.equal(Math.round(june * 60), 15 * 60 + 26);
  assert.equal(Math.round(december * 60), 8 * 60 + 35);
  near(daylightHours(0, 172), 12, 0.01);
});

test('the poles get polar day and polar night, never NaN @REQ STORY-011', () => {
  assert.equal(daylightHours(90, 172), 24);
  assert.equal(daylightHours(90, 355), 0);
  assert.equal(daylightHours(-90, 172), 0);
  assert.equal(daylightHours(70, 172), 24);
  assert.ok(Number.isFinite(daylightHours(89.9, 80)));
});

test('day numbers read as calendar dates @REQ STORY-011', () => {
  assert.equal(dateLabel(1), '1 January');
  assert.equal(dateLabel(172), '21 June');
  assert.equal(dateLabel(355), '21 December');
  assert.equal(dateLabel(365), '31 December');
});

test('the meridian flips at the subsolar latitude and handles the exact polar equinox @REQ STORY-011', () => {
  assert.ok(seasonsShapes(-45, 172).sun.x < 200);
  assert.ok(seasonsShapes(45, 172).sun.x > 200);
  assert.ok(seasonsShapes(10, 172).sun.x < 200);
  assert.ok(seasonsShapes(10, 355).sun.x > 200);
  assert.equal(seasonsShapes(90, 80).hours, null);
  assert.equal(seasonsShapes(-90, 80).year.y, null);
  assert.match(seasonsSentence(90, 80), /circles the horizon/);
  assert.doesNotMatch(daylightCurve(90), /NaN|null/);
});

test('the readout names polar day and polar night @REQ STORY-011', () => {
  assert.match(seasonsSentence(45, 172), /^On 21 June at 45° N the noon Sun stands 68° high, with 15 h 26 min of daylight\.$/);
  assert.match(seasonsSentence(80, 355), /polar night: the Sun does not rise/);
  assert.match(seasonsSentence(80, 172), /polar day: the Sun does not set/);
  assert.match(seasonsSentence(-30, 355), /30° S/);
  assert.match(seasonsSentence(0, 80), /at the equator/);
});
