// Angles increase counterclockwise as seen from the north orbital pole.
// Both views use an equatorial observer at Earth's center, with north up in the disk view.
const RAD = Math.PI / 180;
const DISK_RADIUS = 72;
const CRATER_RADIUS = 11;
const round = n => Number(n.toFixed(3)) || 0;

export function orbitState(degrees, mode) {
  const spin = mode === 'synchronous' ? degrees : 0;
  // Longitude of the marked crater relative to the center of the Earth-facing disk.
  const longitude = ((spin - degrees + 540) % 360) - 180;
  return {
    x: round(70 * Math.cos(degrees * RAD)),
    y: round(-70 * Math.sin(degrees * RAD)),
    spin, longitude
  };
}

// Take latitude slices through a circular patch on the sphere. Each slice is
// clipped to the visible hemisphere before projection, so part of the raised
// rim remains in view just after the crater's center crosses the limb.
export function craterPath(longitude, radius) {
  if (Math.abs(longitude) >= 90 + radius) return '';
  const left = [], right = [];
  const cosRadius = Math.cos(radius * RAD);
  for (let i = 0; i <= 40; i++) {
    const latitude = radius * RAD * Math.sin(Math.PI * (i / 40 - .5));
    const cosLat = Math.cos(latitude);
    const halfWidth = Math.acos(Math.min(1, cosRadius / cosLat)) / RAD;
    const west = Math.max(-90, longitude - halfWidth);
    const east = Math.min(90, longitude + halfWidth);
    if (west > east) continue;
    const y = round(-DISK_RADIUS * Math.sin(latitude));
    left.push([round(DISK_RADIUS * cosLat * Math.sin(west * RAD)), y]);
    right.push([round(DISK_RADIUS * cosLat * Math.sin(east * RAD)), y]);
  }
  return 'M' + left.concat(right.reverse()).join('L') + 'Z';
}

function meridians(offset) {
  const arcs = [];
  for (let lon = offset; lon < offset + 360; lon += 45) {
    if (Math.cos(lon * RAD) <= 1e-6) continue;
    const width = round(DISK_RADIUS * Math.sin(lon * RAD));
    arcs.push(width === 0 ? 'M0 -72V72' :
      'M0 -72A' + Math.abs(width) + ' 72 0 0 ' + (width > 0 ? 1 : 0) + ' 0 72');
  }
  return arcs.join('');
}

function craterView(longitude) {
  const distance = Math.abs(longitude);
  const edge = longitude < 0 ? 'left' : 'right';
  if (distance === 0) return 'The crater is centered on the Earth-facing disk.';
  if (distance >= 90 + CRATER_RADIUS) return 'The crater is on the far side, hidden from Earth.';
  if (distance > 90) return 'Only part of the gold rim is visible at the ' + edge + ' edge.';
  if (distance === 90) return 'The crater’s center is on the ' + edge + ' limb, the edge of the visible disk.';
  if (distance > 90 - CRATER_RADIUS) return 'The crater straddles the ' + edge + ' limb. Its center is still visible.';
  return 'The crater is on the ' + edge + ' half of the visible disk.';
}

const landmarks = new Map([[0, 'Start'], [90, 'Quarter orbit'], [180, 'Half orbit'], [270, 'Three-quarter orbit'], [360, 'Full orbit']]);

function enhance(figure) {
  const controls = figure.querySelector('.moon-orbit-controls');
  const slider = figure.querySelector('[type="range"]');
  const play = figure.querySelector('[data-orbit-play]');
  const angleLabel = figure.querySelector('[data-orbit-angle]');
  const body = figure.querySelector('[data-orbit-body]');
  const heading = figure.querySelector('[data-orbit-heading]');
  const line = figure.querySelector('[data-orbit-sightline]');
  const meridianLines = figure.querySelector('[data-orbit-meridians]');
  const rings = figure.querySelectorAll('[data-orbit-crater] path');
  const [sky, disk] = figure.querySelectorAll('svg');
  const reading = figure.querySelector('[data-lab-readout]');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame = null;
  let lastLongitude;

  function draw() {
    const degrees = slider.valueAsNumber;
    const mode = figure.querySelector('[type="radio"]:checked').value;
    const state = orbitState(degrees, mode);
    const orientation = craterView(state.longitude);
    body.setAttribute('transform', 'translate(' + state.x + ' ' + state.y + ')');
    heading.setAttribute('transform', 'rotate(' + -state.spin + ')');
    line.setAttribute('x2', state.x);
    line.setAttribute('y2', state.y);
    if (state.longitude !== lastLongitude) {
      rings.forEach((ring, index) => ring.setAttribute('d', craterPath(state.longitude, [CRATER_RADIUS, 7.5, 2.5][index])));
      meridianLines.setAttribute('d', meridians(state.longitude));
      disk.setAttribute('aria-label', 'Moon from Earth. ' + orientation);
      lastLongitude = state.longitude;
    }
    const point = landmarks.get(degrees);
    angleLabel.textContent = degrees + '°' + (point ? ' · ' + point : '');
    slider.setAttribute('aria-valuetext', degrees + ' degrees' + (point ? ', ' + point.toLowerCase() : '') + '. ' + orientation);
    sky.setAttribute('aria-label', 'Orbit from above. Moon ' + degrees + ' degrees around Earth, rotated ' + state.spin + ' degrees from its starting direction.');
    let turn = 'The Moon has turned ' + state.spin + '° while traveling ' + degrees + '° around Earth.';
    if (mode === 'fixed') turn = 'Without a spin, the Moon would keep its starting direction in space.';
    if (mode === 'synchronous' && degrees === 0) turn = 'Spin and orbit both start at 0°.';
    if (mode === 'synchronous' && degrees === 180) turn = 'Half an orbit, half a turn.';
    if (mode === 'synchronous' && degrees === 360) turn = 'One full orbit, one full turn.';
    reading.textContent = turn + ' ' + orientation;
  }

  function stop() {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    play.textContent = 'Play orbit';
    reading.setAttribute('aria-live', 'polite');
  }
  function respectMotion() {
    if (reducedMotion.matches) stop();
    play.hidden = reducedMotion.matches;
  }
  controls.addEventListener('input', () => { stop(); draw(); });
  play.addEventListener('click', () => {
    if (frame !== null) { stop(); return; }
    if (slider.valueAsNumber === 360) slider.value = 0;
    const start = slider.valueAsNumber, time = performance.now();
    play.textContent = 'Pause orbit';
    reading.setAttribute('aria-live', 'off');
    draw();
    function advance(now) {
      const degrees = Math.min(360, start + Math.max(0, Math.floor((now - time) / 30)));
      if (degrees !== slider.valueAsNumber) { slider.value = degrees; draw(); }
      if (degrees === 360) stop();
      else frame = requestAnimationFrame(advance);
    }
    frame = requestAnimationFrame(advance);
  });
  reducedMotion.addEventListener('change', respectMotion);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  window.addEventListener('hashchange', stop);
  respectMotion();
  draw();
  controls.hidden = false;
}

if (typeof document !== 'undefined') document.querySelectorAll('[data-moon-orbit]').forEach(enhance);
