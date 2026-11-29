/**
 * Validation: the oxygen-through-time figure in the Earth story (STORY-011).
 * No model: cited ranges only. Archean less than 0.001% of today's level; Proterozoic about
 * 0.1% to 10%; the last 540 million years near today's (Lyons et al. 2014; Laakso and
 * Schrag 2017). Banded iron formations 3.8 to 1.8 and 0.8 to 0.6 billion years ago (Klein 2005).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { oxygenBand, bandedIron, oxygenSentence, oxygenShapes } from '../../stories/oxygen.js';

test('the cited oxygen bands, with the Great Oxidation at 2.4 and the Phanerozoic at 0.54 @REQ STORY-011', () => {
  assert.equal(oxygenBand(3.0).id, 'archean');
  assert.equal(oxygenBand(2.41).id, 'archean');
  assert.equal(oxygenBand(2.4).id, 'proterozoic');
  assert.equal(oxygenBand(0.55).id, 'proterozoic');
  assert.equal(oxygenBand(0.54).id, 'phanerozoic');
  assert.equal(oxygenBand(0).id, 'phanerozoic');
  assert.deepEqual([oxygenBand(1).low, oxygenBand(1).high], [1e-3, 1e-1]);
  assert.equal(oxygenBand(3).high, 1e-5);
});

test('banded iron formed 3.8 to 1.8 and 0.8 to 0.6 billion years ago @REQ STORY-011', () => {
  assert.equal(bandedIron(3.9), false);
  assert.equal(bandedIron(3.8), true);
  assert.equal(bandedIron(2.0), true);
  assert.equal(bandedIron(1.8), true);
  assert.equal(bandedIron(1.5), false);
  assert.equal(bandedIron(0.7), true);
  assert.equal(bandedIron(0.3), false);
});

test('the readout states the cited range and banded iron @REQ STORY-011', () => {
  assert.equal(oxygenSentence(3),
    '3 billion years ago, oxygen in the air was less than 0.001% of today’s level. Banded iron formations were being laid down.');
  assert.equal(oxygenSentence(2),
    '2 billion years ago, oxygen in the air was between about 0.1% and 10% of today’s level; estimates are still debated. Banded iron formations were being laid down.');
  assert.equal(oxygenSentence(1.2),
    '1.2 billion years ago, oxygen in the air was between about 0.1% and 10% of today’s level; estimates are still debated. No banded iron formations were being laid down.');
  assert.equal(oxygenSentence(0.3),
    '300 million years ago, oxygen in the air was near today’s level. No banded iron formations were being laid down.');
  assert.equal(oxygenSentence(0), 'Today oxygen makes up 21% of the air. No banded iron formations are being laid down.');
});

test('the marker follows time and the bands sit on a log scale @REQ STORY-011', () => {
  const a = oxygenShapes(3), b = oxygenShapes(0);
  assert.ok(b.marker > a.marker);
  assert.ok(oxygenShapes(1).dot.y < a.dot.y, 'Proterozoic sits higher than Archean');
  assert.ok(b.dot.y < oxygenShapes(1).dot.y, 'today sits higher still');
  for (const age of [4, 2.4, 0.54, 0]) {
    const s = oxygenShapes(age);
    assert.ok(s.marker >= 60 && s.marker <= 388);
    assert.ok(s.dot.y >= 20 && s.dot.y <= 150);
    assert.ok(!JSON.stringify(s).includes('NaN'));
  }
});
