// The heat-balance figure in the Earth story (STORY-011), and the energy balance the
// ice-albedo figure reuses.
//
// Model: single-layer energy balance. Earth absorbs S(1 − α)/4 averaged over the globe; an
// atmosphere that absorbs a fraction ε of outgoing infrared and re-emits half of it downward
// warms the surface to T = [S(1 − α) / (4σ(1 − ε/2))]^¼.

export const SOLAR = 1361;
export const SIGMA = 5.670374419e-8;
const KELVIN = 273.15;

/** Sunlight absorbed per square metre, averaged over the spinning globe, in W/m². */
export function absorbed(albedo) {
  return SOLAR * (1 - albedo) / 4;
}

export function surfaceKelvin(albedo, epsilon) {
  return (absorbed(albedo) / (SIGMA * (1 - epsilon / 2))) ** 0.25;
}

export function surfaceCelsius(albedo, epsilon) {
  return surfaceKelvin(albedo, epsilon) - KELVIN;
}

/** A whole number of degrees with a true minus sign. */
export function celsiusLabel(celsius) {
  const r = Math.round(celsius);
  return `${r < 0 ? '−' : ''}${Math.abs(r)} °C`;
}

const percent = (albedo) => `${Math.round(albedo * 100)}%`;
const strength = (epsilon) => epsilon.toFixed(2);

/** One sentence for the readout, from the same numbers the drawing uses. */
export function heatSentence(albedo, epsilon) {
  const greenhouse = epsilon === 0 ? 'with no greenhouse' : `with a greenhouse strength of ${strength(epsilon)}`;
  return `Reflecting ${percent(albedo)} of sunlight, Earth absorbs ${Math.round(absorbed(albedo))} W/m² averaged over the globe; ${greenhouse} the surface averages about ${celsiusLabel(surfaceCelsius(albedo, epsilon))}.`;
}

// Shortwave and longwave fluxes in the one-layer model, in W/m².
export function heatBudget(albedo, epsilon) {
  const incoming = SOLAR / 4;
  const escaping = absorbed(albedo);
  const emitted = escaping / (1 - epsilon / 2);
  return {incoming, reflected: incoming * albedo, escaping, emitted, returned: emitted * epsilon / 2};
}

// Thermometer coordinates are local to its translated group.
const T_MIN = -80, T_MAX = 60, TUBE_TOP = 20, TUBE_BOTTOM = 130;
const n = (v) => Math.round(v * 10) / 10;

/** SVG measures for an albedo and a greenhouse strength. */
export function heatShapes(albedo, epsilon) {
  const celsius = surfaceCelsius(albedo, epsilon);
  const share = Math.min(1, Math.max(0, (celsius - T_MIN) / (T_MAX - T_MIN)));
  const top = n(TUBE_BOTTOM - share * (TUBE_BOTTOM - TUBE_TOP));
  return {
    reflected: n(1 + 10 * albedo),
    band: n(0.7 * epsilon),
    back: n(6 * epsilon),
    mercury: { y: top, height: n(TUBE_BOTTOM - top) },
    reflectedLabel: `${percent(albedo)} reflected`,
    bandLabel: epsilon === 0 ? 'no greenhouse' : `greenhouse ${strength(epsilon)}`,
    temperature: celsiusLabel(celsius),
  };
}

function draw(figure, albedo, epsilon) {
  const s = heatShapes(albedo, epsilon);
  const flux = heatBudget(albedo, epsilon);
  const q = (sel) => figure.querySelector(sel);
  for (const key of ['reflected', 'escaping']) {
    q(`.h-${key}`).setAttribute('width', n(170 * flux[key] / flux.incoming));
  }
  for (const key of ['reflected', 'escaping', 'emitted', 'returned']) {
    q(`[data-flux="${key}"]`).textContent = Math.round(flux[key]);
  }
  q('.h-back').setAttribute('visibility', epsilon === 0 ? 'hidden' : 'visible');
  q('.h-back').setAttribute('stroke-width', n(1.2 + s.back));
  q('.h-mercury').setAttribute('y', s.mercury.y);
  q('.h-mercury').setAttribute('height', s.mercury.height);
  q('.h-temp').textContent = s.temperature;
  const sentence = heatSentence(albedo, epsilon);
  q('.trap-readout').textContent = sentence;
  q('svg').setAttribute('aria-label', `Global radiation budget in watts per square metre. Of ${Math.round(flux.incoming)} incoming, ${Math.round(flux.reflected)} is reflected and ${Math.round(flux.escaping)} escapes as infrared. The surface emits ${Math.round(flux.emitted)} and the air returns ${Math.round(flux.returned)}. Model surface temperature ${s.temperature}.`);
  q('[data-value="albedo"]').textContent = percent(albedo);
  q('[data-value="epsilon"]').textContent = strength(epsilon);
}

function enhance(figure) {
  const albedo = figure.querySelector('input[name="albedo"]');
  const epsilon = figure.querySelector('input[name="epsilon"]');
  const update = () => {
    const a = Number(albedo.value), e = Number(epsilon.value);
    albedo.setAttribute('aria-valuetext', `${percent(a)} of sunlight reflected`);
    epsilon.setAttribute('aria-valuetext', e === 0 ? 'no greenhouse' : strength(e));
    draw(figure, a, e);
  };
  albedo.addEventListener('input', update);
  epsilon.addEventListener('input', update);
  figure.querySelector('.controls').hidden = false;
  figure.classList.add('interactive');
  update();
}

if (typeof document !== 'undefined') document.querySelectorAll('figure[data-heat]').forEach(enhance);
