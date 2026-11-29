// The oxygen-through-time figure in the Earth story (STORY-011).
//
// No model: cited ranges only, drawn as bands because the estimates are uncertain.
// Oxygen as a share of today's level: less than 0.001% before the Great Oxidation about
// 2.4 billion years ago; about 0.1% to 10% through the Proterozoic; near today's for the
// last 540 million years (Lyons, Reinhard and Planavsky 2014; Laakso and Schrag 2017).
// Banded iron formations: 3.8 to 1.8 and 0.8 to 0.6 billion years ago (Klein 2005).

import { ageLabel } from './deep-time.js';

export const OLDEST = 4;
const BANDS = [
  { id: 'archean', from: 4, low: 1e-7, high: 1e-5, words: 'was less than 0.001% of today’s level' },
  { id: 'proterozoic', from: 2.4, low: 1e-3, high: 1e-1, words: 'was between about 0.1% and 10% of today’s level; estimates are still debated' },
  { id: 'phanerozoic', from: 0.54, low: 1, high: 1, words: 'was near today’s level' },
];
const IRON = [[3.8, 1.8], [0.8, 0.6]];

/** The cited oxygen band for an age in billions of years. */
export function oxygenBand(age) {
  if (age > 2.4) return BANDS[0];
  if (age > 0.54) return BANDS[1];
  return BANDS[2];
}

/** Whether banded iron formations were being laid down at an age. */
export function bandedIron(age) {
  return IRON.some(([older, younger]) => age <= older + 1e-9 && age >= younger - 1e-9);
}

/** One sentence for the readout, from the same ranges the drawing uses. */
export function oxygenSentence(age) {
  if (age <= 0) return 'Today oxygen makes up 21% of the air. No banded iron formations are being laid down.';
  const iron = bandedIron(age) ? 'Banded iron formations were being laid down.' : 'No banded iron formations were being laid down.';
  return `${ageLabel(age)}, oxygen in the air ${oxygenBand(age).words}. ${iron}`.replace(/^./, c => c.toUpperCase());
}

// Drawing, in the figure's 400 x 172 viewBox: time left to right, oxygen on a log scale from
// 10^-7 of today's level at the bottom to 10 times today's at the top.
const X0 = 60, X1 = 388, Y_BOTTOM = 150, Y_TOP = 20, LOG_MIN = -7, LOG_MAX = 1;
const n = (v) => Math.round(v * 10) / 10;
export const xOf = (age) => n(X0 + (X1 - X0) * (OLDEST - age) / OLDEST);
export const yOf = (share) => n(Y_BOTTOM - (Y_BOTTOM - Y_TOP) * (Math.log10(share) - LOG_MIN) / (LOG_MAX - LOG_MIN));

/** SVG geometry: the bands, the banded-iron windows and the marker for an age. */
export function oxygenShapes(age) {
  const band = oxygenBand(age);
  const mid = Math.sqrt(band.low * band.high);
  return {
    bands: BANDS.map((b, i) => ({ x: xOf(b.from), width: n(xOf(i + 1 < BANDS.length ? BANDS[i + 1].from : 0) - xOf(b.from)), y: yOf(b.high), height: n(yOf(b.low) - yOf(b.high)) })),
    iron: IRON.map(([older, younger]) => ({ x: xOf(older), width: n(xOf(younger) - xOf(older)) })),
    marker: xOf(age),
    dot: { x: xOf(age), y: yOf(mid) },
  };
}

function draw(figure, age) {
  const s = oxygenShapes(age);
  figure.querySelector('.o-marker').setAttribute('d', `M${s.marker} 20V150`);
  const dot = figure.querySelector('.o-dot');
  dot.setAttribute('cx', s.dot.x); dot.setAttribute('cy', s.dot.y);
  const sentence = oxygenSentence(age);
  figure.querySelector('.trap-readout').textContent = sentence;
  figure.querySelector('svg').setAttribute('aria-label', `Atmospheric oxygen through time on a log scale, with the banded-iron windows. ${sentence}`);
  figure.querySelector('[data-value="time"]').textContent = age <= 0 ? 'today' : `${Number(age.toFixed(2))} bn yr ago`;
}

function enhance(figure) {
  const input = figure.querySelector('input[name="time"]');
  const update = () => {
    // The slider runs left to right from 4 billion years ago to today.
    const age = Math.max(0, Number((OLDEST - Number(input.value)).toFixed(2)));
    input.setAttribute('aria-valuetext', ageLabel(age));
    draw(figure, age);
  };
  input.addEventListener('input', update);
  figure.querySelector('.controls').hidden = false;
  figure.classList.add('interactive');
  update();
}

if (typeof document !== 'undefined') document.querySelectorAll('figure[data-oxygen]').forEach(enhance);
