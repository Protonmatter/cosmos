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

/** Hours above the horizon; null means the point Sun stays exactly on it. */
export function daylightHours(latitude, day) {
  if (Math.abs(latitude) === 90 && Math.abs(declination(day)) < 1e-10) return null;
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
  if (hours === null) return `${where} the point Sun circles the horizon all day in this model.`;
  if (hours === 0) return `${where} it is polar night: the Sun does not rise.`;
  if (hours === 24) return `${where} it is polar day: the Sun does not set, and at noon it stands ${high}° high.`;
  const minutes = Math.round(hours * 60);
  return `${where} the noon Sun stands ${high}° high, with ${Math.floor(minutes / 60)} h ${minutes % 60} min of daylight.`;
}

// Local meridian (north at left) and the annual daylight curve share a date.
const OX = 200, OY = 90, R = 68, BAR_X = 70, BAR_W = 260;
const yearX = day => 46 + 330 * (day - 1) / 364;
const yearY = hours => 249 - 54 * hours / 24;
const n = (v) => Math.round(v * 10) / 10;

export function daylightCurve(latitude) {
  const points = [];
  let start = true;
  for (let day = 1; day <= 365; day++) {
    const hours = daylightHours(latitude, day);
    if (hours === null) { start = true; continue; }
    points.push(`${start ? 'M' : 'L'}${n(yearX(day))} ${n(yearY(hours))}`);
    start = false;
  }
  return points.join(' ');
}

/** SVG geometry for a latitude and day, in viewBox units. */
export function seasonsShapes(latitude, day) {
  const e = noonElevation(latitude, day);
  const hours = daylightHours(latitude, day);
  const side = latitude >= declination(day) ? 1 : -1;
  const sun = { x: n(OX + side * R * Math.cos(e * RAD)), y: n(OY - R * Math.sin(e * RAD)) };
  const width = hours === null ? 0 : n(BAR_W * hours / 24);
  return {
    sun, below: e < 0,
    ray: `M${sun.x} ${sun.y}L${OX} ${OY}`,
    angle: hours === null ? 'On horizon' : `${Math.round(Math.abs(e))}° ${e < 0 ? 'below' : 'above'}`,
    year: {x: n(yearX(day)), y: hours === null ? null : n(yearY(hours))},
    day: { x: n(BAR_X + (BAR_W - width) / 2), width },
    hours,
  };
}

function draw(figure, latitude, day) {
  const s = seasonsShapes(latitude, day);
  const sun = figure.querySelector('.s-sun');
  sun.setAttribute('cx', s.sun.x); sun.setAttribute('cy', s.sun.y);
  sun.setAttribute('data-below', String(s.below));
  figure.querySelector('.s-ray').setAttribute('d', s.ray);
  figure.querySelector('.s-angle').textContent = s.angle;
  figure.querySelector('.s-cursor').setAttribute('d', `M${s.year.x} 195V249`);
  const point = figure.querySelector('.s-year-point');
  point.setAttribute('visibility', s.hours === null ? 'hidden' : 'visible');
  if (s.hours !== null) {
    point.setAttribute('cx', s.year.x); point.setAttribute('cy', s.year.y);
  }
  figure.querySelector('.s-night').setAttribute('visibility', s.hours === null ? 'hidden' : 'visible');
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
  let plottedLatitude;
  const update = () => {
    const day = Number(dayInput.value), latitude = Number(latInput.value);
    if (latitude !== plottedLatitude) {
      figure.querySelector('.s-year').setAttribute('d', daylightCurve(latitude));
      plottedLatitude = latitude;
    }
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
