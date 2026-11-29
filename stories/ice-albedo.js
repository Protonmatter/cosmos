// The ice-albedo figure in the Earth story (STORY-011).
//
// Model: the heat balance of chapter 18 (climate.js) with today's greenhouse strength, 0.78.
// Planetary albedo is mixed by area: ice poleward of latitude φ in both hemispheres covers
// 1 − sin φ of the globe and reflects 0.6; the rest reflects 0.3. Not a simulation of the
// Cryogenian: no clouds, oceans or seasons.

import { surfaceCelsius, celsiusLabel } from './climate.js';

export const GREENHOUSE = 0.78;
export const ICE_ALBEDO = 0.6;
export const OPEN_ALBEDO = 0.3;
const RAD = Math.PI / 180;

/** Share of the globe poleward of latitude φ in both hemispheres. */
export function iceShare(edge) {
  return 1 - Math.sin(edge * RAD);
}

export function planetAlbedo(edge) {
  const ice = iceShare(edge);
  return ICE_ALBEDO * ice + OPEN_ALBEDO * (1 - ice);
}

export function iceCelsius(edge) {
  return surfaceCelsius(planetAlbedo(edge), GREENHOUSE);
}

/** The ice-edge latitude at which the global average reaches 0 °C, found by bisection. */
export const FREEZING_EDGE = (() => {
  let warm = 90, cold = 0;
  for (let i = 0; i < 60; i++) {
    const mid = (warm + cold) / 2;
    if (iceCelsius(mid) > 0) warm = mid; else cold = mid;
  }
  return (warm + cold) / 2;
})();

const pct = (v) => `${Math.round(v * 100)}%`;

/** One sentence for the readout, from the same numbers the drawing uses. */
export function iceSentence(edge) {
  const celsius = iceCelsius(edge);
  const temp = `the surface averages about ${celsiusLabel(celsius)}${Math.round(celsius) < 0 ? ', below freezing' : ''}`;
  const reflect = `Earth reflects ${pct(planetAlbedo(edge))} of sunlight`;
  if (edge >= 90) return `With no ice, ${reflect} and ${temp}.`;
  const where = edge <= 0 ? 'the equator' : `${edge}° latitude`;
  const share = edge <= 0 ? 'all of the surface is ice' : `${pct(iceShare(edge))} of the surface is ice`;
  return `With ice reaching ${where}, ${share}, ${reflect} and ${temp}.`;
}

// Drawing, in the figure's 400 x 172 viewBox: a globe with polar caps on the left, and on the
// right the average temperature against the ice edge, from no ice to ice at the equator.
const GX = 70, GY = 86, R = 56, X0 = 150, X1 = 388, Y0 = 150, Y1 = 20, T_MIN = -30, T_MAX = 20;
const n = (v) => Math.round(v * 10) / 10;
const xOf = (edge) => n(X0 + (X1 - X0) * (90 - edge) / 90);
const yOf = (celsius) => n(Y0 - (Y0 - Y1) * (celsius - T_MIN) / (T_MAX - T_MIN));

/** The temperature curve, the same for every ice edge. */
export function iceCurve() {
  const points = [];
  for (let edge = 90; edge >= 0; edge -= 2) points.push(`${xOf(edge)} ${yOf(iceCelsius(edge))}`);
  return `M${points.join('L')}`;
}

/** SVG geometry for an ice edge at a latitude. */
export function iceShapes(edge) {
  const capHeight = n(R * iceShare(edge));
  const dot = { x: xOf(edge), y: yOf(iceCelsius(edge)) };
  return {
    capHeight,
    north: { y: GY - R },
    south: { y: n(GY + R - capHeight) },
    dot,
    // The curve falls to the right, so anything below the dot and to its left is clear of it.
    label: dot.x < 200 ? { x: n(dot.x + 10), y: n(dot.y + 18), anchor: 'start' } : { x: n(dot.x - 10), y: n(dot.y + 18), anchor: 'end' },
    temperature: celsiusLabel(iceCelsius(edge)),
    freezing: yOf(0),
  };
}

const edgeWords = (edge) => (edge >= 90 ? 'no ice' : edge <= 0 ? 'ice to the equator' : `ice to ${edge} degrees latitude`);

function draw(figure, edge) {
  const s = iceShapes(edge);
  const q = (sel) => figure.querySelector(sel);
  q('.i-north').setAttribute('height', s.capHeight);
  q('.i-south').setAttribute('y', s.south.y);
  q('.i-south').setAttribute('height', s.capHeight);
  q('.i-dot').setAttribute('cx', s.dot.x); q('.i-dot').setAttribute('cy', s.dot.y);
  q('.i-temp').setAttribute('x', s.label.x); q('.i-temp').setAttribute('y', s.label.y);
  q('.i-temp').setAttribute('text-anchor', s.label.anchor);
  q('.i-temp').textContent = s.temperature;
  const sentence = iceSentence(edge);
  q('.trap-readout').textContent = sentence;
  q('svg').setAttribute('aria-label', `A globe with polar ice and the average temperature as the ice spreads. ${sentence}`);
  q('[data-value="edge"]').textContent = edge >= 90 ? 'no ice' : edge <= 0 ? 'equator' : `${edge}°`;
}

function enhance(figure) {
  const input = figure.querySelector('input[name="edge"]');
  const update = () => {
    // The slider measures how far the ice has spread: left is no ice, right is ice at the equator.
    const edge = 90 - Number(input.value);
    input.setAttribute('aria-valuetext', edgeWords(edge));
    draw(figure, edge);
  };
  input.addEventListener('input', update);
  figure.querySelector('.controls').hidden = false;
  figure.classList.add('interactive');
  update();
}

if (typeof document !== 'undefined') document.querySelectorAll('figure[data-ice]').forEach(enhance);
