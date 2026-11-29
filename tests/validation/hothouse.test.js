import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BASELINE_C, equilibrium, hothousePaths, hothouseReading, plotX, plotY } from '../../stories/hothouse.js';

test('each additional CO₂ doubling adds the same equilibrium warming @REQ STORY-011', () => {
  assert.deepEqual(equilibrium(280), { low: 0, best: 0, high: 0 });
  assert.deepEqual(equilibrium(560), { low: 2.5, best: 3, high: 4 });
  assert.deepEqual(equilibrium(1120), { low: 5, best: 6, high: 8 });
  assert.equal(BASELINE_C + equilibrium(1120).best, 19.5);
});

test('the envelope stays inside the plot across the entire slider @REQ STORY-011', () => {
  for (let ppm = 280; ppm <= 2000; ppm += 10) {
    const { low, best, high } = equilibrium(ppm);
    assert.ok(low <= best && best <= high);
    assert.ok(plotY(high) >= 33 && plotY(low) <= 153);
    assert.ok(plotX(ppm) >= 44 && plotX(ppm) <= 384);
  }
  assert.match(hothouseReading(280), /13\.5 °C.*zero warming/);
  assert.match(hothouseReading(2000), /8\.5 °C \(7\.1 to 11\.3 °C\).*22\.0 °C \(20\.6 to 24\.8 °C\)/);
});

test('no-script hothouse chart and readout agree with the curves and proxy @REQ STORY-011', () => {
  const page = readFileSync(new URL('../../stories/earth.html', import.meta.url), 'utf8');
  const figure = page.match(/<figure[^>]+data-hothouse[\s\S]*?<\/figure>/)?.[0];
  assert.ok(figure, 'the Earth story contains the hothouse figure');
  const paths = hothousePaths();
  assert.ok(figure.includes(`data-co2-centre d="${paths.centre}"`));
  assert.ok(figure.includes(`data-co2-band d="${paths.band}"`));
  assert.ok(figure.includes(hothouseReading(1120)));
  assert.ok(figure.includes(`data-co2-dot cx="${plotX(1120)}" cy="${plotY(6)}"`));
  assert.ok(figure.includes(`m${plotX(840)} 185`), 'the proxy uses the same ppm scale as the model');
});
