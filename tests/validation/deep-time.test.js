/**
 * Validation: the deep-time clock in the Earth story (STORY-011).
 * Earth's 4.6 billion years scaled onto one day: clock time = 24 h × (4.6 − age) / 4.6.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EVENTS, clockHours, clockLabel, ageLabel, nearestEvent, deepTimeSentence, deepTimeShapes } from '../../stories/deep-time.js';

test('the clock runs from 00:00 when Earth forms to 24:00 today @REQ STORY-011', () => {
  assert.equal(clockHours(4.6), 0);
  assert.equal(clockHours(0), 24);
  assert.equal(clockLabel(4.6), '00:00');
  assert.equal(clockLabel(0), '24:00');
});

test('the marked events read the times in the chapter’s list @REQ STORY-011', () => {
  assert.deepEqual(EVENTS.map(e => clockLabel(e.age, e.age < 0.001)), ['01:02', '11:28', '20:20', '23:28', '23:59:54']);
});

test('the final-minute inset resolves our species and the present @REQ STORY-011', () => {
  assert.equal(deepTimeShapes(0.1).lastMinute, null);
  assert.ok(deepTimeShapes(0.0003).lastMinute > 316);
  assert.equal(deepTimeShapes(0).lastMinute, 374);
  assert.equal(ageLabel(0.0003), '300,000 years ago');
  assert.equal(deepTimeShapes(0.0003).time, '23:59:54');
});

test('ages read in billions, millions or today @REQ STORY-011', () => {
  assert.equal(ageLabel(4.4), '4.4 billion years ago');
  assert.equal(ageLabel(1), '1 billion years ago');
  assert.equal(ageLabel(0.7), '700 million years ago');
  assert.equal(ageLabel(0.05), '50 million years ago');
  assert.equal(ageLabel(0), 'today');
});

test('the nearest marked event is found either way in time @REQ STORY-011', () => {
  assert.equal(nearestEvent(4.6).name, 'the oldest zircons');
  assert.equal(nearestEvent(1.6).name, 'the Great Oxidation');
  assert.equal(nearestEvent(1.4).name, 'Snowball Earth');
  assert.equal(nearestEvent(0).name, 'our species');
});

test('the readout names the clock time and the nearest event @REQ STORY-011', () => {
  assert.equal(deepTimeSentence(4.4),
    '4.4 billion years ago is 01:02 on Earth’s 24-hour day. Nearest marked moment: the oldest zircons, about 4.4 billion years ago, at 01:02.');
  assert.equal(deepTimeSentence(0),
    'Today is 24:00 on Earth’s 24-hour day. Nearest marked moment: our species, about 300,000 years ago, at 23:59:54.');
});

test('the hand and the marker follow the age and stay in frame @REQ STORY-011', () => {
  const young = deepTimeShapes(4.4), now = deepTimeShapes(0);
  assert.ok(now.marker > young.marker);
  for (const age of [4.6, 2.3, 0]) {
    const s = deepTimeShapes(age);
    assert.ok(s.marker >= 150 && s.marker <= 388);
    assert.ok(s.label >= 170 && s.label <= 368);
    assert.ok(!JSON.stringify(s).includes('NaN'));
  }
  assert.equal(deepTimeShapes(4.4).active, 0);
});
