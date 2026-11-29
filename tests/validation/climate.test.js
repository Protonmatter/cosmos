/**
 * Validation: the single-layer energy balance behind the Earth story's heat figure (STORY-011).
 * T = [S(1 − α) / (4σ(1 − ε/2))]^¼ with S = 1361 W/m².
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SOLAR, SIGMA, absorbed, surfaceKelvin, surfaceCelsius, heatBudget, heatSentence, heatShapes } from '../../stories/climate.js';

const near = (a, b, eps) => assert.ok(Math.abs(a - b) < eps, `${a} is not within ${eps} of ${b}`);

test('constants are the solar constant and Stefan–Boltzmann @REQ STORY-011', () => {
  assert.equal(SOLAR, 1361);
  near(SIGMA, 5.670374419e-8, 1e-15);
});

test('today: albedo 0.30 and greenhouse 0.78 give about 288 K, 15 °C @REQ STORY-011', () => {
  near(absorbed(0.3), 238.175, 1e-9);
  near(surfaceKelvin(0.3, 0.78), 288.1, 0.1);
  assert.equal(Math.round(surfaceCelsius(0.3, 0.78)), 15);
});

test('no greenhouse gives about 255 K, −19 °C @REQ STORY-011', () => {
  near(surfaceKelvin(0.3, 0), 254.6, 0.1);
  assert.equal(Math.round(surfaceCelsius(0.3, 0)), -19);
});

test('a whiter planet cools and a better insulated one warms @REQ STORY-011', () => {
  assert.ok(surfaceKelvin(0.5, 0.78) < surfaceKelvin(0.3, 0.78));
  assert.ok(surfaceKelvin(0.3, 0.9) > surfaceKelvin(0.3, 0.78));
});

test('the readout states the absorbed sunlight and the temperature @REQ STORY-011', () => {
  assert.equal(heatSentence(0.3, 0.78),
    'Reflecting 30% of sunlight, Earth absorbs 238 W/m² averaged over the globe; with a greenhouse strength of 0.78 the surface averages about 15 °C.');
  assert.equal(heatSentence(0.3, 0),
    'Reflecting 30% of sunlight, Earth absorbs 238 W/m² averaged over the globe; with no greenhouse the surface averages about −19 °C.');
});

test('the drawing follows both inputs and stays in the frame @REQ STORY-011', () => {
  const today = heatShapes(0.3, 0.78);
  assert.ok(heatShapes(0.6, 0.78).reflected > today.reflected);
  assert.ok(heatShapes(0.3, 1).back > today.back);
  assert.equal(heatShapes(0.3, 0).band, 0);
  for (const [a, e] of [[0.1, 1], [0.7, 0], [0.3, 0.78]]) {
    const s = heatShapes(a, e);
    assert.ok(s.mercury.y >= 20 && s.mercury.y + s.mercury.height <= 130.01, JSON.stringify(s.mercury));
    assert.ok(!JSON.stringify(s).includes('NaN'));
  }
});

test('both radiation budgets close at all four slider extremes @REQ STORY-011', () => {
  for (const a of [0.1, 0.3, 0.7]) {
    for (const e of [0, 0.78, 1]) {
      const b = heatBudget(a, e);
      near(b.incoming, b.reflected + b.escaping, 1e-9);
      near(b.emitted, b.escaping + b.returned, 1e-9);
      near(b.emitted, SIGMA * surfaceKelvin(a, e) ** 4, 1e-9);
      near(b.returned, e * b.emitted / 2, 1e-9);
    }
  }
});

test('the chapter text quotes the model’s no-greenhouse temperature @REQ STORY-011', async () => {
  const { readFileSync } = await import('node:fs');
  const html = readFileSync(new URL('../../stories/earth.html', import.meta.url), 'utf8');
  const quoted = Number(html.match(/no greenhouse gases, the balance would settle near minus (\d+) °C/)[1]);
  assert.equal(-quoted, Math.round(surfaceCelsius(0.3, 0)));
});
