// The cold-trap figure in the Mercury story (STORY-010).
//
// Model: a bowl-shaped crater whose depth is one fifth of its rim-to-rim width, on a flat
// plain, with the Sun treated as a point. Mercury's axis is tilted 0.034 degrees, taken as
// zero, so the Sun at local noon stands (90 - latitude) degrees high and is lower at every
// other hour. This section follows the Sun's azimuth at noon. The shadow rotates as the
// azimuth changes. At the central point, every direction has the same rim elevation.

const RAD = Math.PI / 180;
export const DEPTH_RATIO = 0.2;

/** Elevation of the noon Sun, in degrees, at a latitude in degrees. */
export function noonElevation(latitude) {
  return 90 - Math.abs(latitude);
}

/**
 * Where the rim's shadow ends on the bowl, as x / R from -1 (sunward rim) to 1 (far rim).
 * Bowl profile z(x) = d((x / R)^2 - 1); the line from the sunward rim crest at elevation e
 * meets it at x / R = 1 - tan(e) * R / d.
 */
export function shadowEdge(elevation, depthRatio = DEPTH_RATIO) {
  const rOverD = 1 / (2 * depthRatio);
  const edge = 1 - Math.tan(Math.max(0, elevation) * RAD) * rOverD;
  return Math.min(1, Math.max(-1, edge));
}

/** Fraction of the sunward diameter in shadow at the given solar elevation. */
export function shadedFraction(elevation, depthRatio = DEPTH_RATIO) {
  return (shadowEdge(elevation, depthRatio) + 1) / 2;
}

/** True when the bottom of the bowl stays in shadow all day. */
export function deepestPointDark(elevation, depthRatio = DEPTH_RATIO) {
  return shadowEdge(elevation, depthRatio) > 0;
}

// Profile coordinates, before the SVG group's vertical translation. Noon Sun on the left.
const PLAIN = 70, CX = 214, R = 110, DEPTH = 2 * R * DEPTH_RATIO, RIM = CX - R;
const bowlY = (x) => PLAIN + DEPTH * (1 - ((x - CX) / R) ** 2);
const n = (v) => Math.round(v * 10) / 10;

/** Bounding box for the "Noon shadow" label in the drawing's 13 px system type. */
export const LABEL = { width: 90, ascent: 12, descent: 4 };

// Put the label where its whole box sits between the grazing ray and the floor, with the most
// room to spare; when no spot along the shadow is tall enough, leave it out.
function placeLabel(tanE, edgeX) {
  const half = LABEL.width / 2, height = LABEL.ascent + LABEL.descent;
  let best = null;
  for (let x = RIM + half; x <= edgeX - half; x += 1) {
    let top = -Infinity, bottom = Infinity;
    for (let t = x - half; t <= x + half; t += 1) {
      top = Math.max(top, PLAIN + tanE * (t - RIM));
      bottom = Math.min(bottom, bowlY(t));
    }
    const room = bottom - top - height;
    if (room >= 0 && (!best || room > best.room)) best = { room, x, y: top + LABEL.ascent + room / 2 };
  }
  return best ? { x: n(best.x), y: n(best.y), text: 'Noon shadow' } : null;
}

function bowl(from, to, steps = 24) {
  const points = [];
  for (let i = 0; i <= steps; i++) {
    const x = from + (to - from) * i / steps;
    points.push(`${n(x)} ${n(bowlY(x))}`);
  }
  return points;
}

/** SVG geometry for a latitude: path data, Sun position and label, all in viewBox units. */
export function coldTrapShapes(latitude) {
  const e = noonElevation(latitude);
  const edgeX = CX + shadowEdge(e) * R;
  const cos = Math.cos(e * RAD), sin = Math.sin(e * RAD);
  const ground = `M0 ${PLAIN}H${RIM}L${bowl(RIM, CX + R).join(' ')}H400V160H0Z`;
  const shadow = edgeX > RIM + 0.5 ? `M${RIM} ${PLAIN}L${n(edgeX)} ${n(bowlY(edgeX))}L${bowl(edgeX, RIM).join(' ')}Z` : '';
  // Three parallel rays: one grazes the sunward rim crest, two pass above it and land on
  // the far wall or the plain beyond, wherever their line first meets the ground.
  const tanE = Math.tan(e * RAD);
  const landing = (lift) => {
    if (lift === 0) return [edgeX, bowlY(edgeX)];
    for (let x = RIM; x <= 400; x += 0.5) {
      const y = PLAIN - lift + tanE * (x - RIM);
      const groundY = x < CX + R ? bowlY(x) : PLAIN;
      if (y >= groundY) return [x, groundY];
    }
    return [400, PLAIN - lift - tanE * (RIM - 400)];
  };
  const ray = ([x, y]) => `M${n(x - 420 * cos)} ${n(y - 420 * sin)}L${n(x)} ${n(y)}`;
  const rays = [0, 10, 20].map(lift => ray(landing(lift / Math.max(cos, 1e-6)))).join('');
  const dark = edgeX > RIM + 0.5 ? `M${bowl(RIM, edgeX).join(' L')}` : '';
  const sun = { x: n(RIM - 88 * cos), y: n(PLAIN - 88 * sin) };
  const fraction = shadedFraction(e);
  const label = fraction > 0.3 ? placeLabel(tanE, edgeX) : null;
  return { elevation: e, fraction, deepestDark: deepestPointDark(e), ground, shadow, dark, rays, sun, label };
}

const degrees = (v) => `${Math.round(v)}°`;

/** One sentence for the readout, from the same numbers the drawing uses. */
export function coldTrapSentence(latitude) {
  const { elevation, fraction, deepestDark } = coldTrapShapes(latitude);
  const share = Math.round(fraction * 100);
  const where = latitude >= 90 ? 'At the pole' : `At ${degrees(latitude)} north`;
  const sun = elevation <= 0 ? 'the Sun stays on the horizon' : `the noon Sun stands ${degrees(elevation)} above the horizon`;
  if (share >= 100) return `${where} ${sun}. The whole bowl stays dark all day.`;
  if (share <= 0) return `${where} ${sun}. By noon it reaches every part of this bowl.`;
  return `${where} ${sun}. ${share}% of this bowl's width is in shadow at noon. ${deepestDark ? 'That includes the deepest point.' : 'The deepest point gets sunlight at noon.'}`;
}

function draw(figure, latitude) {
  const s = coldTrapShapes(latitude);
  figure.querySelector('.trap-ground').setAttribute('d', s.ground);
  figure.querySelector('.trap-shadow').setAttribute('d', s.shadow);
  figure.querySelector('.trap-rays').setAttribute('d', s.rays);
  figure.querySelector('.trap-dark').setAttribute('d', s.dark);
  const sun = figure.querySelector('.trap-sun');
  sun.setAttribute('cx', s.sun.x); sun.setAttribute('cy', s.sun.y);
  const label = figure.querySelector('.trap-label');
  if (s.label) { label.setAttribute('x', s.label.x); label.setAttribute('y', s.label.y); }
  label.style.display = s.label ? '' : 'none';
  const sentence = coldTrapSentence(latitude);
  figure.querySelector('.trap-readout').textContent = sentence;
  figure.querySelector('svg').setAttribute('aria-label', `Cold-trap geometry. ${sentence}`);
  figure.querySelector('.trap-value').textContent = `${Math.round(latitude)}° N`;
}

function enhance(figure) {
  const input = figure.querySelector('input[type="range"]');
  const update = () => {
    const latitude = Number(input.value);
    input.setAttribute('aria-valuetext', `${Math.round(latitude)} degrees north`);
    draw(figure, latitude);
  };
  input.addEventListener('input', update);
  figure.querySelector('.trap-control').hidden = false;
  figure.classList.add('interactive');
  update();
}

if (typeof document !== 'undefined') document.querySelectorAll('figure[data-cold-trap]').forEach(enhance);
