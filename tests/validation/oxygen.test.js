/**
 * Validation: the oxygen-through-time figure in the Earth story (STORY-011).
 * No model: cited ranges only. Archean less than 0.001% of today's level; Proterozoic about
 * 0.1% to 10%; the last 540 million years near today's (Lyons et al. 2014; Laakso and
 * Schrag 2017). Banded iron formations 3.8 to 1.8 and 0.8 to 0.6 billion years ago (Klein 2005).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { oxygenBand, bandedIron, oxygenSentence, xOf } from '../../stories/oxygen.js';

test('the cited oxygen bands, with the Great Oxidation at 2.4 and the Phanerozoic at 0.54 @REQ STORY-011', () => {
  assert.equal(oxygenBand(3.0).id, 'archean');
  assert.equal(oxygenBand(2.41).id, 'archean');
  assert.equal(oxygenBand(2.4).id, 'proterozoic');
  assert.equal(oxygenBand(0.55).id, 'proterozoic');
  assert.equal(oxygenBand(0.54).id, 'phanerozoic');
  assert.equal(oxygenBand(0).id, 'phanerozoic');
});

test('banded iron formed 3.8 to 1.8 and 0.8 to 0.6 billion years ago @REQ STORY-011', () => {
  assert.equal(bandedIron(3.9), false);
  assert.equal(bandedIron(3.8), true);
  assert.equal(bandedIron(2.0), true);
  assert.equal(bandedIron(1.8), true);
  assert.equal(bandedIron(1.5), false);
  assert.equal(bandedIron(0.81), false);
  assert.equal(bandedIron(0.8), true);
  assert.equal(bandedIron(0.7), true);
  assert.equal(bandedIron(0.6), true);
  assert.equal(bandedIron(0.59), false);
  assert.equal(bandedIron(0.3), false);
});

test('the readout states the cited range and banded iron @REQ STORY-011', () => {
  assert.equal(oxygenSentence(3),
    '3 billion years ago, oxygen in the air was less than 0.001% of today’s level. Banded iron deposits date to this interval.');
  assert.equal(oxygenSentence(2),
    '2 billion years ago, oxygen in the air was between about 0.1% and 10% of today’s level. Estimates are still debated. Banded iron deposits date to this interval.');
  assert.equal(oxygenSentence(1.2),
    '1.2 billion years ago, oxygen in the air was between about 0.1% and 10% of today’s level. Estimates are still debated. This time falls outside the two marked iron intervals.');
  assert.equal(oxygenSentence(0.3),
    '300 million years ago, oxygen in the air varied during an interval when it reached modern levels. This time falls outside the two marked iron intervals.');
  assert.equal(oxygenSentence(0), 'Today oxygen makes up 21% of the air. This time falls outside the two marked iron intervals.');
});

test('the cursor moves uniformly from the oldest plotted age to today @REQ STORY-011', () => {
  assert.equal(xOf(4), 56);
  assert.equal(xOf(2), 218);
  assert.equal(xOf(0), 380);
  for (let step = 1; step <= 400; step++) {
    const age = (400 - step) / 100;
    assert.ok(xOf(age) > xOf(age + 0.01), 'each slider step advances the cursor');
  }
});
