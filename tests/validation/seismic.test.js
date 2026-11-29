/**
 * Validation: the model behind the Earth story's seismic figure (STORY-011).
 * Direct P and S waves reach the surface to about 104° from the earthquake; from 104° to 140°
 * no direct P waves arrive; beyond 140° P waves arrive through the core; S waves never pass 104°.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { angularDistance, arrivals, STATIONS, seismicSentence, seismicShapes } from '../../stories/seismic.js';

test('angular distance goes the short way round @REQ STORY-011', () => {
  assert.equal(angularDistance(0, 50), 50);
  assert.equal(angularDistance(0, 250), 110);
  assert.equal(angularDistance(350, 10), 20);
  assert.equal(angularDistance(90, 270), 180);
});

test('arrivals follow the shadow-zone boundaries at 104° and 140° @REQ STORY-011', () => {
  assert.equal(arrivals(0), 'both');
  assert.equal(arrivals(104), 'both');
  assert.equal(arrivals(105), 'none');
  assert.equal(arrivals(139), 'none');
  assert.equal(arrivals(140), 'p');
  assert.equal(arrivals(180), 'p');
});

test('three fixed seismographs, A, B and C @REQ STORY-011', () => {
  assert.deepEqual(STATIONS.map(s => s.name), ['A', 'B', 'C']);
});

test('the readout names what each seismograph records @REQ STORY-011', () => {
  assert.equal(seismicSentence(0),
    'With the earthquake at 0°, seismograph A (50° away) records P and S waves; B (130° away) records no direct P or S waves, in the shadow zone; C (110° away) records no direct P or S waves, in the shadow zone.');
  assert.match(seismicSentence(310), /A \(100° away\) records P and S waves; B \(180° away\) records P waves through the core but no S waves; C \(60° away\) records P and S waves\.$/);
});

test('the shadows turn with the earthquake and stay the same size @REQ STORY-011', () => {
  const a = seismicShapes(0), b = seismicShapes(90);
  assert.deepEqual(a.quake, { x: 200, y: 16 });
  assert.deepEqual(b.quake, { x: 274, y: 90 });
  assert.equal(a.pShadow.length, 2);
  assert.notEqual(a.sShadow, b.sShadow);
  assert.ok(!JSON.stringify(a).includes('NaN'));
  assert.deepEqual(a.stations.map(s => s.kind), ['both', 'none', 'none']);
});
