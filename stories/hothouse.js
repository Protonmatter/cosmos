// RFC 0011: hold all other conditions fixed and apply a constant equilibrium
// sensitivity to successive doublings. The independent fossil-leaf estimate
// in the figure constrains only the horizontal (CO₂) axis.
export const BASELINE_PPM = 280;
export const BASELINE_C = 13.5;
const MAX_PPM = 2000;

export function equilibrium(ppm) {
  const doublings = Math.log2(ppm / BASELINE_PPM);
  return { low: 2.5 * doublings, best: 3 * doublings, high: 4 * doublings };
}

const ppmLabel = (ppm) => ppm.toLocaleString('en-US');
const degrees = (value) => value.toFixed(1);

export function hothouseReading(ppm) {
  if (ppm === BASELINE_PPM) return 'At 280 ppm, the reference global mean is 13.5 °C. All three sensitivities give zero warming here.';
  const { low, best, high } = equilibrium(ppm);
  return `At ${ppmLabel(ppm)} ppm, equilibrium warming is ${degrees(best)} °C (${degrees(low)} to ${degrees(high)} °C). The global mean reaches ${degrees(BASELINE_C + best)} °C (${degrees(BASELINE_C + low)} to ${degrees(BASELINE_C + high)} °C).`;
}

const rounded = (value) => Number(value.toFixed(1));
export const plotX = (ppm) => rounded(44 + 340 * (ppm - BASELINE_PPM) / (MAX_PPM - BASELINE_PPM));
export const plotY = (warming) => rounded(153 - 10 * warming);

/** Used to author and verify the no-script paths. Axes are linear in ppm and °C. */
export function hothousePaths() {
  const centre = [], lower = [], upper = [];
  for (let ppm = BASELINE_PPM; ppm <= MAX_PPM; ppm += 40) {
    const { low, best, high } = equilibrium(ppm);
    const point = (value) => `${plotX(ppm)},${plotY(value)}`;
    centre.push(point(best));
    lower.push(point(low));
    upper.push(point(high));
  }
  return { centre: `M${centre.join(' L')}`, band: `M${upper.concat(lower.reverse()).join(' L')} Z` };
}

function enhance(figure) {
  const input = figure.querySelector('input[name="co2"]');
  const cursor = figure.querySelector('[data-co2-cursor]');
  const interval = figure.querySelector('[data-co2-interval]');
  const dot = figure.querySelector('[data-co2-dot]');
  const output = figure.querySelector('[data-value="co2"]');
  const readout = figure.querySelector('.trap-readout');
  const svg = figure.querySelector('svg');
  function update() {
    const ppm = Number(input.value);
    const { low, best, high } = equilibrium(ppm);
    const x = plotX(ppm);
    cursor.setAttribute('d', `M${x} 33V153`);
    interval.setAttribute('d', `M${x} ${plotY(low)}V${plotY(high)}`);
    dot.setAttribute('cx', x);
    dot.setAttribute('cy', plotY(best));
    output.textContent = `${ppmLabel(ppm)} ppm`;
    input.setAttribute('aria-valuetext', `${ppmLabel(ppm)} parts per million`);
    readout.textContent = hothouseReading(ppm);
    svg.setAttribute('aria-label', `Equilibrium warming against carbon dioxide. ${readout.textContent} The separate fossil-leaf estimate marks 840 ppm.`);
  }
  input.addEventListener('input', update);
  update();
  figure.querySelector('.controls').hidden = false;
  figure.classList.add('interactive');
}

if (typeof document !== 'undefined') document.querySelectorAll('figure[data-hothouse]').forEach(enhance);
