// The oxygen-through-time figure in the Earth story (STORY-011).
// The SVG contains the cited reconstruction. Moving the cursor selects a time;
// its vertical position never implies an oxygen measurement.

import { ageLabel } from './deep-time.js';

export const OLDEST = 4;
const BANDS = [
  { id: 'archean', words: 'was less than 0.001% of today’s level' },
  { id: 'proterozoic', words: 'was between about 0.1% and 10% of today’s level. Estimates are still debated' },
  { id: 'phanerozoic', words: 'varied during an interval when it reached modern levels' },
];
const IRON = [[3.8, 1.8], [0.8, 0.6]];

export function oxygenBand(age) {
  if (age > 2.4) return BANDS[0];
  if (age > 0.54) return BANDS[1];
  return BANDS[2];
}

export function bandedIron(age) {
  return IRON.some(([older, younger]) => age <= older && age >= younger);
}

export function oxygenSentence(age) {
  const oxygen = age <= 0
    ? 'Today oxygen makes up 21% of the air.'
    : `${ageLabel(age)}, oxygen in the air ${oxygenBand(age).words}.`;
  const iron = bandedIron(age) ? 'Banded iron deposits date to this interval.' : 'This time falls outside the two marked iron intervals.';
  return `${oxygen} ${iron}`;
}

// The plot spans x = 56 to 380 in the static SVG. Both tracks use this scale.
export const xOf = age => Number((56 + 324 * (OLDEST - age) / OLDEST).toFixed(1));

function enhance(figure) {
  const input = figure.querySelector('input[name="time"]');
  const marker = figure.querySelector('.o-marker');
  const intervalMark = marker.querySelector('.o-interval');
  const ironMark = marker.querySelector('.o-iron');
  const readout = figure.querySelector('.trap-readout');
  const value = figure.querySelector('[data-value="time"]');
  const rows = figure.querySelectorAll('[data-band]');
  const update = () => {
    const age = Number((OLDEST - input.valueAsNumber).toFixed(2));
    const label = ageLabel(age);
    const band = oxygenBand(age);
    marker.setAttribute('transform', `translate(${xOf(age)} 0)`);
    // The brace spans both bounds. A down arrow marks a ceiling. Only today's
    // measured reference gets a point on the oxygen axis.
    const selection = {
      archean: 'M-4 164H4 M0 164v12m-3-3 3 3 3-3',
      proterozoic: 'M-4 72H4 M0 72V118 M-4 118H4',
      phanerozoic: age === 0 ? 'M-4 49H4 M0 45V53' : '',
    };
    intervalMark.setAttribute('d', selection[band.id]);
    ironMark.setAttribute('visibility', bandedIron(age) ? 'visible' : 'hidden');
    for (const row of rows) {
      if (row.dataset.band === band.id) row.setAttribute('aria-current', 'true');
      else row.removeAttribute('aria-current');
    }
    input.setAttribute('aria-valuetext', label);
    value.textContent = label;
    readout.textContent = oxygenSentence(age);
  };

  update();
  input.addEventListener('input', update);
  figure.querySelector('.controls').hidden = false;
  figure.classList.add('interactive');
}

if (typeof document !== 'undefined') document.querySelectorAll('figure[data-oxygen]').forEach(enhance);
