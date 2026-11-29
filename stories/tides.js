// The tides figure in the Earth story (STORY-011).
//
// Model: the equilibrium tide. The Sun raises a tide about 0.46 as large as the Moon's.
// With the Moon at angle θ from the Sun-Earth line, the two bulges combine to a range of
// sqrt(1 + s^2 + 2 s cos 2θ) times the Moon's tide alone. Coastlines and ocean basins
// amplify and delay real tides; the figure says so.

const RAD = Math.PI / 180;
export const SOLAR = 0.46;
export const SYNODIC = 29.53;
const PHASES = ['new Moon', 'waxing crescent', 'first quarter', 'waxing gibbous', 'full Moon', 'waning gibbous', 'last quarter', 'waning crescent'];

/** The Moon's angle from the Sun, in degrees, a number of days after new Moon. */
export function moonAngle(days) {
  return (360 * days / SYNODIC) % 360;
}

/** Tidal range relative to the Moon's tide alone, for the Moon at an angle from the Sun. */
export function tidalRange(angle, s = SOLAR) {
  return Math.sqrt(1 + s * s + 2 * s * Math.cos(2 * angle * RAD));
}

/** The name of the Moon's phase a number of days after new Moon. */
export function phaseName(days) {
  const eighth = SYNODIC / 8;
  return PHASES[Math.round(days / eighth) % 8];
}

export function tideKind(range) {
  if (range >= 1.4) return 'a spring tide';
  if (range <= 0.6) return 'a neap tide';
  return 'between spring and neap';
}

/** One sentence for the readout, from the same numbers the drawing uses. */
export function tidesSentence(days) {
  const range = tidalRange(moonAngle(days));
  return `Day ${Math.round(days)} after new Moon (${phaseName(days)}): the tidal range is ${range.toFixed(2)} times the Moon’s tide alone, ${tideKind(range)}.`;
}

// North-polar view above the monthly range chart. The solid Earth lies
// inside even the lowest model tide (radius 34 - 10 - 4.6).
const EX = 150, EY = 86, ORBIT = 64;
const n = (v) => Math.round(v * 10) / 10;
const tideX = days => n(54 + 322 * days / SYNODIC);
const tideY = range => n(215 - 54 * (range - 1));

export function monthCurve() {
  return Array.from({length: 121}, (_, i) => {
    const day = SYNODIC * i / 120;
    return `${i ? 'L' : 'M'}${tideX(day)} ${tideY(tidalRange(moonAngle(day)))}`;
  }).join(' ');
}

/** SVG geometry for a number of days after new Moon. */
export function tidesShapes(days) {
  const theta = moonAngle(days) * RAD;
  const moonDir = Math.PI + theta; // new Moon sits toward the Sun, on the left; counterclockwise seen from above the North Pole
  const points = [];
  for (let i = 0; i < 72; i++) {
    const phi = i * 5 * RAD;
    const r = 34 + 10 * Math.cos(2 * (phi - moonDir)) + 10 * SOLAR * Math.cos(2 * phi);
    points.push(`${n(EX + r * Math.cos(phi))} ${n(EY - r * Math.sin(phi))}`);
  }
  const range = tidalRange(moonAngle(days));
  return {
    ocean: `M${points.join('L')}Z`,
    moon: { x: n(EX + ORBIT * Math.cos(moonDir)), y: n(EY - ORBIT * Math.sin(moonDir)) },
    plot: {x: tideX(days), y: tideY(range)},
    range,
  };
}

function draw(figure, days) {
  const s = tidesShapes(days);
  figure.querySelector('.t-ocean').setAttribute('d', s.ocean);
  const moon = figure.querySelector('.t-moon');
  moon.setAttribute('cx', s.moon.x); moon.setAttribute('cy', s.moon.y);
  figure.querySelector('.t-axis').setAttribute('d', `M${2 * EX - s.moon.x} ${2 * EY - s.moon.y}L${s.moon.x} ${s.moon.y}`);
  figure.querySelector('.t-cursor').setAttribute('d', `M${s.plot.x} 186V247`);
  const point = figure.querySelector('.t-point');
  point.setAttribute('cx', s.plot.x); point.setAttribute('cy', s.plot.y);
  figure.querySelector('.t-phase').textContent = phaseName(days);
  figure.querySelector('.t-value').textContent = `${s.range.toFixed(2)} ×`;
  const sentence = tidesSentence(days);
  figure.querySelector('.trap-readout').textContent = sentence;
  figure.querySelector('svg').setAttribute('aria-label', `Sun, Earth's tidal bulges and the Moon. ${sentence}`);
  figure.querySelector('[data-value="days"]').textContent = `day ${Math.round(days)}`;
}

function enhance(figure) {
  const input = figure.querySelector('input[name="days"]');
  const update = () => {
    const days = Number(input.value);
    input.setAttribute('aria-valuetext', `day ${days}, ${phaseName(days)}`);
    draw(figure, days);
  };
  input.addEventListener('input', update);
  figure.querySelector('.controls').hidden = false;
  figure.classList.add('interactive');
  update();
}

if (typeof document !== 'undefined') document.querySelectorAll('figure[data-tides]').forEach(enhance);
