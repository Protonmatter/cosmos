// The slider prescribes two symmetric ice caps. Only the global energy balance
// responds; the model does not evolve an ice edge or compute local temperatures.
import { surfaceCelsius } from './climate.js';

export const GREENHOUSE = 0.78;
export const ICE_ALBEDO = 0.60;
export const OPEN_ALBEDO = 0.30;
const RAD = Math.PI / 180;

/** Fraction of a sphere in the two caps poleward of the selected latitude. */
export function iceShare(edge) {
  return 1 - Math.sin(edge * RAD);
}

export function planetAlbedo(edge) {
  return OPEN_ALBEDO + (ICE_ALBEDO - OPEN_ALBEDO) * iceShare(edge);
}

export function iceCelsius(edge) {
  return surfaceCelsius(planetAlbedo(edge), GREENHOUSE);
}

/** Latitude where this global mean equals 0 °C for the imposed ice extent. */
export const FREEZING_EDGE = (() => {
  let warm = 90, cold = 0;
  for (let i = 0; i < 50; i++) {
    const mid = (warm + cold) / 2;
    if (iceCelsius(mid) > 0) warm = mid;
    else cold = mid;
  }
  return (warm + cold) / 2;
})();

function temperatureLabel(celsius) {
  const tenths = Math.round(celsius * 10);
  return `${tenths < 0 ? '−' : ''}${(Math.abs(tenths) / 10).toFixed(1)} °C`;
}

function coverLabel(edge) {
  const fraction = iceShare(edge);
  const percent = Math.round(100 * fraction);
  if (fraction > 0 && percent === 0) return 'less than 1%';
  if (fraction < 1 && percent === 100) return 'over 99%';
  return `${percent}%`;
}

function edgeWords(edge) {
  if (edge === 90) return 'no ice';
  if (edge === 0) return 'ice reaches the equator';
  return `ice reaches ${edge} degrees north and south`;
}

function capDescription(edge) {
  if (edge === 90) return 'Both poles are ice-free.';
  if (edge === 0) return 'The two caps meet at the equator and cover the whole globe.';
  return `Ice reaches ${edge}° north and south, covering ${coverLabel(edge)} of the globe.`;
}

export function iceSentence(edge) {
  const reflected = Math.round(100 * planetAlbedo(edge));
  return `${capDescription(edge)} The model reflects ${reflected}% of incoming sunlight and absorbs ${100 - reflected}%. Its global mean surface temperature is ${temperatureLabel(iceCelsius(edge))}.`;
}

// In an equator-on orthographic view each parallel lies R sin(latitude)
// above or below the centre. The disk's visible area is foreshortened.
const RADIUS = 83, EQUATOR_Y = 101;
const X_POLE = 40, X_EQUATOR = 330, Y_WARM = 16, Y_COLD = 153;
const tenth = (n) => Math.round(n * 10) / 10;
const xOf = (edge) => tenth(X_POLE + (X_EQUATOR - X_POLE) * (90 - edge) / 90);
const yOf = (temp) => tenth(Y_WARM + (Y_COLD - Y_WARM) * (20 - temp) / 50);

export function iceCurve() {
  const points = [];
  for (let edge = 90; edge >= 0; edge -= 2) points.push(`${xOf(edge)} ${yOf(iceCelsius(edge))}`);
  return `M${points.join('L')}`;
}

export function iceShapes(edge) {
  const offset = RADIUS * Math.sin(edge * RAD);
  return {
    capHeight: RADIUS - offset,
    north: { y: EQUATOR_Y - RADIUS },
    south: { y: EQUATOR_Y + offset },
    dot: { x: xOf(edge), y: yOf(iceCelsius(edge)) },
    temperature: temperatureLabel(iceCelsius(edge)),
    freezing: yOf(0),
  };
}

function enhance(figure) {
  const q = (selector) => figure.querySelector(selector);
  const input = q('input[name="edge"]');
  const update = () => {
    const edge = 90 - Number(input.value);
    const { capHeight, south, dot, temperature } = iceShapes(edge);
    q('.i-north').setAttribute('height', capHeight);
    q('.i-south').setAttribute('y', south.y);
    q('.i-south').setAttribute('height', capHeight);
    q('.i-dot').setAttribute('cx', dot.x);
    q('.i-dot').setAttribute('cy', dot.y);
    q('.i-guide').setAttribute('x1', dot.x);
    q('.i-guide').setAttribute('x2', dot.x);
    q('.i-guide').setAttribute('y1', dot.y);
    q('.i-cover').textContent = coverLabel(edge);
    q('.i-temp').textContent = temperature;
    q('#ice-cap-desc').textContent = capDescription(edge);
    q('.trap-readout').textContent = iceSentence(edge);
    q('[data-value="edge"]').textContent = edge === 0 ? 'Equator' : edge === 90 ? 'No ice' : `${edge}° N/S`;
    input.setAttribute('aria-valuetext', edgeWords(edge));
  };
  input.addEventListener('input', update);
  update();
  q('.controls').hidden = false;
  figure.classList.add('interactive');
}

if (typeof document !== 'undefined') document.querySelectorAll('figure[data-ice]').forEach(enhance);
