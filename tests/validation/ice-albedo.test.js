import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SOLAR, SIGMA } from '../../stories/climate.js';
import {
  iceShare, planetAlbedo, iceCelsius, FREEZING_EDGE, iceSentence, iceCurve, iceShapes,
} from '../../stories/ice-albedo.js';

const near = (a, b, eps) => assert.ok(Math.abs(a - b) < eps, `${a} differs from ${b}`);
const earth = readFileSync(new URL('../../stories/earth.html', import.meta.url), 'utf8');
const figure = earth.match(/<figure[^>]* data-ice>([\s\S]*?)<\/figure>/)[1];

test('surface fractions and energy balance hold across both polar caps @REQ STORY-011', () => {
  for (const [edge, area] of [[90, 0], [60, 1 - Math.sqrt(3) / 2], [30, 0.5], [0, 1]]) {
    near(iceShare(edge), area, 1e-12);
    near(planetAlbedo(edge), 0.3 * (1 - area) + 0.6 * area, 1e-12);
  }
  for (let edge = 0; edge <= 90; edge++) {
    const absorbed = SOLAR / 4 * (1 - planetAlbedo(edge));
    const emitted = SIGMA * (iceCelsius(edge) + 273.15) ** 4 * (1 - 0.78 / 2);
    near(emitted, absorbed, 1e-9);
  }
});

test('the ice edge crosses a global mean of zero between 33° and 34° @REQ STORY-011', () => {
  const albedoAtZero = 1 - 4 * SIGMA * 273.15 ** 4 * (1 - 0.78 / 2) / SOLAR;
  const edgeAtZero = Math.asin((0.6 - albedoAtZero) / 0.3) * 180 / Math.PI;
  near(FREEZING_EDGE, edgeAtZero, 1e-8);
  near(iceCelsius(FREEZING_EDGE), 0, 1e-10);
  assert.match(iceSentence(34), /temperature is 0\.2 °C/);
  assert.match(iceSentence(33), /temperature is −0\.3 °C/);
  assert.match(iceSentence(89), /covering less than 1%/);
});

test('projection and curve follow the same selection for every integer latitude @REQ STORY-011', () => {
  const radius = 83, centre = 101;
  let previous = iceShapes(90);
  for (let edge = 90; edge >= 0; edge--) {
    const s = iceShapes(edge);
    const offset = radius * Math.sin(edge * Math.PI / 180);
    near(s.north.y + s.capHeight, centre - offset, 1e-10);
    near(s.south.y, centre + offset, 1e-10);
    near(s.south.y + s.capHeight, centre + radius, 1e-10);
    near((s.dot.x - 40) / 290, (90 - edge) / 90, 0.0002);
    near((s.dot.y - 16) / 137, (20 - iceCelsius(edge)) / 50, 0.0004);
    if (edge < 90) {
      assert.ok(s.dot.x > previous.dot.x && s.dot.y >= previous.dot.y);
      assert.ok(iceCelsius(edge) < iceCelsius(edge + 1));
    }
    previous = s;
  }
});

test('the static curve, diamond, guide, ice caps and table match the calculation @REQ STORY-011', () => {
  assert.ok(figure.includes(`class="i-curve" d="${iceCurve()}"`));
  const zero = iceShapes(FREEZING_EDGE).dot;
  assert.ok(figure.includes(`class="i-crossing" transform="translate(${zero.x} ${zero.y})"`));
  const s = iceShapes(60);
  assert.ok(figure.includes(`class="i-dot" cx="${s.dot.x}" cy="${s.dot.y}"`));
  assert.ok(figure.includes(`class="i-guide" x1="${s.dot.x}" x2="${s.dot.x}" y1="${s.dot.y}"`));
  const north = /class="i-north"[^>]* height="([^"]+)"/.exec(figure);
  const south = /class="i-south"[^>]* y="([^"]+)"[^>]* height="([^"]+)"/.exec(figure);
  near(Number(north[1]), s.capHeight, 1e-5);
  near(Number(south[1]), s.south.y, 1e-5);
  near(Number(south[2]), s.capHeight, 1e-5);
  assert.ok(figure.includes(iceSentence(60)));
  const rows = [...figure.matchAll(/<tr><th scope="row">(\d+)°[^<]*<\/th><td>(\d+)%<\/td><td>(\d+)%<\/td><td>([^<]+)<\/td><\/tr>/g)];
  assert.deepEqual(rows.map(r => Number(r[1])), [90, 60, 30, 0]);
  for (const [, latitude, cover, reflected, temp] of rows) {
    const edge = Number(latitude);
    assert.equal(Number(cover), Math.round(100 * iceShare(edge)));
    assert.equal(Number(reflected), Math.round(100 * planetAlbedo(edge)));
    assert.equal(temp, iceCelsius(edge).toFixed(1).replace('-', '−'));
  }
});
