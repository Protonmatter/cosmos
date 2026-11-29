// The seasons figure in the Earth story (STORY-011).
//
// Model: Earth's axis tilted 23.44 degrees, a circular orbit and the Sun as a point.
// Declination = 23.44 x sin(360 x (day - 80) / 365). The noon Sun stands
// 90 - |latitude - declination| degrees high, and the day lasts 2H / 15 hours, where
// cos H = -tan(latitude) tan(declination); outside -1..1 the Sun never sets or never rises.

const RAD = Math.PI / 180;
export const TILT = 23.44;
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const LENGTHS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

/** Latitude of the overhead Sun, in degrees, on a day of the year (1 to 365). */
export function declination(day) {
  return TILT * Math.sin(2 * Math.PI * (day - 80) / 365);
}

/** Height of the noon Sun above the horizon, in degrees; negative means below it. */
export function noonElevation(latitude, day) {
  return 90 - Math.abs(latitude - declination(day));
}

/** Hours of daylight, 0 for polar night and 24 for polar day. */
export function daylightHours(latitude, day) {
  const x = -Math.tan(latitude * RAD) * Math.tan(declination(day) * RAD);
  if (x <= -1) return 24;
  if (x >= 1) return 0;
  return 2 * Math.acos(x) / RAD / 15;
}

/** "21 June" for day 172 of a non-leap year. */
export function dateLabel(day) {
  let d = Math.round(day);
  for (let m = 0; m < 12; m++) {
    if (d <= LENGTHS[m]) return `${d} ${MONTHS[m]}`;
    d -= LENGTHS[m];
  }
  return '31 December';
}

const place = (latitude) => latitude === 0 ? 'at the equator'
  : `at ${Math.abs(Math.round(latitude))}° ${latitude > 0 ? 'N' : 'S'}`;

/** One sentence for the readout, from the same numbers the drawing uses. */
export function seasonsSentence(latitude, day) {
  const where = `On ${dateLabel(day)} ${place(latitude)}`;
  const hours = daylightHours(latitude, day);
  const high = Math.round(noonElevation(latitude, day));
  if (hours === 0) return `${where} it is polar night: the Sun does not rise.`;
  if (hours === 24) return `${where} it is polar day: the Sun does not set, and at noon it stands ${high}° high.`;
  const minutes = Math.round(hours * 60);
  return `${where} the noon Sun stands ${high}° high, with ${Math.floor(minutes / 60)} h ${minutes % 60} min of daylight.`;
}

// Drawing, in the figure's 400 x 172 viewBox: the noon Sun over a horizon on the left,
// and the share of 24 hours in daylight on the right.
const OX = 122, OY = 140, R = 96, BAR_X = 252, BAR_W = 136;
const n = (v) => Math.round(v * 10) / 10;

/** SVG geometry for a latitude and day, in viewBox units. */
export function seasonsShapes(latitude, day) {
  const e = noonElevation(latitude, day);
  const hours = daylightHours(latitude, day);
  const sun = { x: n(OX + R * Math.cos(e * RAD)), y: n(OY - R * Math.sin(e * RAD)) };
  const width = n(BAR_W * hours / 24);
  return {
    sun, below: e < 0,
    ray: `M${sun.x} ${sun.y}L${OX} ${OY}`,
    angle: e < 0 ? 'below the horizon' : `${Math.round(e)}°`,
    day: { x: n(BAR_X + (BAR_W - width) / 2), width },
    hours,
  };
}

function draw(figure, latitude, day) {
  const s = seasonsShapes(latitude, day);
  const sun = figure.querySelector('.s-sun');
  sun.setAttribute('cx', s.sun.x); sun.setAttribute('cy', s.sun.y);
  sun.style.opacity = s.below ? '.35' : '';
  figure.querySelector('.s-ray').setAttribute('d', s.ray);
  figure.querySelector('.s-angle').textContent = `noon Sun ${s.angle}`;
  const bar = figure.querySelector('.s-day');
  bar.setAttribute('x', s.day.x); bar.setAttribute('width', s.day.width);
  const sentence = seasonsSentence(latitude, day);
  figure.querySelector('.trap-readout').textContent = sentence;
  figure.querySelector('svg').setAttribute('aria-label', `Noon Sun and daylight. ${sentence}`);
  figure.querySelector('[data-value="day"]').textContent = dateLabel(day);
  figure.querySelector('[data-value="latitude"]').textContent = place(latitude).replace(/^at (the )?/, '').replace('equator', 'Equator');
}

function enhance(figure) {
  const dayInput = figure.querySelector('input[name="day"]');
  const latInput = figure.querySelector('input[name="latitude"]');
  const update = () => {
    const day = Number(dayInput.value), latitude = Number(latInput.value);
    dayInput.setAttribute('aria-valuetext', dateLabel(day));
    latInput.setAttribute('aria-valuetext', latitude === 0 ? 'the equator' : `${Math.abs(latitude)} degrees ${latitude > 0 ? 'north' : 'south'}`);
    draw(figure, latitude, day);
  };
  dayInput.addEventListener('input', update);
  latInput.addEventListener('input', update);
  figure.querySelector('.controls').hidden = false;
  figure.classList.add('interactive');
  update();
}

if (typeof document !== 'undefined') document.querySelectorAll('figure[data-seasons]').forEach(enhance);
