import { test } from 'node:test';
import assert from 'node:assert/strict';
import { orbitState, craterPath } from '../../stories/moon-orbit.js';

test('synchronous spin keeps the crater pointed at Earth through a continuous orbit @REQ STORY-015', () => {
  for (let angle = 0; angle <= 360; angle += .5) {
    const { x, y, spin, longitude } = orbitState(angle, 'synchronous');
    const heading = spin * Math.PI / 180;
    assert.ok(Math.hypot(x - 70 * Math.cos(heading), y + 70 * Math.sin(heading)) < .001);
    assert.equal(longitude, 0);
  }
  assert.deepEqual(orbitState(180, 'synchronous'), { x: -70, y: 0, spin: 180, longitude: 0 });
  assert.equal(orbitState(360, 'synchronous').spin, 360);
});

test('a Moon without spin presents its opposite face halfway around and returns to its first face @REQ STORY-015', () => {
  const start = orbitState(0, 'fixed');
  const quarter = orbitState(90, 'fixed');
  const half = orbitState(180, 'fixed');
  const lastQuarter = orbitState(270, 'fixed');
  const full = orbitState(360, 'fixed');
  assert.equal(quarter.longitude, -90);
  assert.equal(lastQuarter.longitude, 90);
  assert.equal(half.spin, 0);
  assert.equal(Math.abs(half.longitude), 180);
  assert.equal(craterPath(half.longitude, 11), '');
  assert.equal(full.longitude, start.longitude);
  assert.equal(full.spin, start.spin);
  assert.equal(full.x, start.x);
  assert.ok(Math.abs(full.y - start.y) < .001);
});

test('the crater foreshortens, crosses either limb, and disappears only once the whole rim is behind it @REQ STORY-015', () => {
  function xBounds(longitude) {
    const path = craterPath(longitude, 11);
    const points = path.slice(1, -1).split('L').map(pair => pair.split(',').map(Number));
    for (const [x, y] of points) assert.ok(Math.hypot(x, y) <= 72.001);
    const xs = points.map(([x]) => x);
    return [Math.min(...xs), Math.max(...xs)];
  }
  const width = longitude => { const [left, right] = xBounds(longitude); return right - left; };
  assert.ok(width(60) < width(0));
  for (const sign of [-1, 1]) {
    assert.ok(width(sign * 90) < width(sign * 80));
    assert.ok(width(sign * 100) > 0 && width(sign * 100) < width(sign * 90));
    assert.equal(craterPath(sign * 101, 11), '');
    assert.equal(craterPath(sign * 96, 2.5), '');
    const [left, right] = xBounds(sign * 90);
    assert.ok(sign > 0 ? left > 70 && right === 72 : left === -72 && right < -70);
  }
});
