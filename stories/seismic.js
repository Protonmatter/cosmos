// The seismic shadow-zone figure in the Earth story (STORY-011).
//
// Model: the observed shadow zones, drawn schematically rather than ray-traced. Direct P and
// S waves reach the surface to about 104° from an earthquake; from 104° to 140° no direct P
// waves arrive, because the liquid outer core bends them away; beyond 140° P waves arrive
// through the core. Direct S cannot traverse the liquid outer core. Converted
// phases such as SKS and diffracted phases are outside this schematic.
// Angles are measured around the cross-section, clockwise from the top.

const RAD = Math.PI / 180;
export const S_LIMIT = 104;
export const P_SHADOW_END = 140;
export const STATIONS = [
  { name: 'A', angle: 50 },
  { name: 'B', angle: 130 },
  { name: 'C', angle: 250 },
];

/** Angle between two points on the circle, the short way round, in degrees. */
export function angularDistance(a, b) {
  const d = Math.abs(((a - b) % 360 + 360) % 360);
  return Math.min(d, 360 - d);
}

/** What a seismograph records at a distance from the earthquake: 'both', 'none' or 'p'. */
export function arrivals(distance) {
  if (distance <= S_LIMIT) return 'both';
  if (distance < P_SHADOW_END) return 'none';
  return 'p';
}

const RECORDS = {
  both: 'records P and S waves',
  none: 'records no direct P or S waves, in the shadow zone',
  p: 'records P waves through the core but no S waves',
};

/** One sentence for the readout, from the same numbers the drawing uses. */
export function seismicSentence(quake) {
  const parts = STATIONS.map((s, i) => {
    const d = angularDistance(quake, s.angle);
    return `${i === 0 ? 'seismograph ' : ''}${s.name} (${d}° away) ${RECORDS[arrivals(d)]}`;
  });
  return `With the earthquake at ${quake}°, ${parts.join('; ')}.`;
}

// Positions in the local coordinates of the Earth cross-section.
const CX = 200, CY = 90, R = 74, S_R = 80, STATION_R = 84;
const n = (v) => Math.round(v * 10) / 10;
const at = (angle, r) => ({ x: n(CX + r * Math.sin(angle * RAD)), y: n(CY - r * Math.cos(angle * RAD)) });

/** An SVG arc around the centre, clockwise on screen from angle a1 to angle a2. */
function arc(a1, a2, r) {
  const p = at(a1, r), q = at(a2, r);
  const large = (((a2 - a1) % 360) + 360) % 360 > 180 ? 1 : 0;
  return `M${p.x} ${p.y}A${r} ${r} 0 ${large} 1 ${q.x} ${q.y}`;
}

/** SVG geometry for an earthquake at an angle around the cross-section. */
export function seismicShapes(quake) {
  const start = at(quake, R);
  const xy = (angle, r) => { const p = at(angle, r); return `${p.x} ${p.y}`; };
  const origin = `M${start.x} ${start.y}`;
  const mantle = delta => {
    // A quadratic bows toward depth. The longest example remains in the mantle.
    const mid = quake + delta / 2;
    const controlR = R * Math.cos(delta * RAD / 2) - Math.abs(delta) * 0.09;
    return `${origin}Q${xy(mid, controlR)} ${xy(quake + delta, R)}`;
  };
  const throughCore = delta => {
    const end = quake + delta;
    const offset = (180 - Math.abs(delta)) * Math.sign(delta) * 0.75;
    // Boundary points deliberately change the path direction at the liquid core.
    return `${origin}Q${xy(quake + offset * 0.3, 55)} ${xy(quake + offset, 40)}L${xy(end - offset, 40)}Q${xy(end - offset * 0.3, 55)} ${xy(end, R)}`;
  };
  return {
    quake: at(quake, R),
    direct: [-100, -75, -45, 45, 75, 100].map(mantle).join(' '),
    core: [-150, 180, 150].map(throughCore).join(' '),
    pShadow: [arc(quake + S_LIMIT, quake + P_SHADOW_END, R), arc(quake - P_SHADOW_END, quake - S_LIMIT, R)],
    sShadow: arc(quake + S_LIMIT, quake + 360 - S_LIMIT, S_R),
    stations: STATIONS.map(s => {
      const distance = angularDistance(quake, s.angle);
      return { name: s.name, ...at(s.angle, STATION_R), distance, kind: arrivals(distance) };
    }),
  };
}

function draw(figure, quake) {
  const s = seismicShapes(quake);
  const dot = figure.querySelector('.q-quake');
  dot.setAttribute('cx', s.quake.x); dot.setAttribute('cy', s.quake.y);
  figure.querySelector('.q-direct').setAttribute('d', s.direct);
  figure.querySelector('.q-core').setAttribute('d', s.core);
  figure.querySelectorAll('.q-pshadow').forEach((el, i) => el.setAttribute('d', s.pShadow[i]));
  figure.querySelector('.q-sshadow').setAttribute('d', s.sShadow);
  for (const st of s.stations) {
    figure.querySelector(`.q-station[data-station="${st.name}"]`).setAttribute('data-kind', st.kind);
    const row = figure.querySelector(`[data-receiver="${st.name}"]`);
    row.querySelector('.q-distance').textContent = `${st.distance}°`;
    row.querySelector('.q-result').textContent = {both: 'P + S', none: 'Shadow', p: 'P via core'}[st.kind];
  }
  const sentence = seismicSentence(quake);
  figure.querySelector('.trap-readout').textContent = sentence;
  figure.querySelector('svg').setAttribute('aria-label', `Cross-section of the mantle, liquid outer core and solid inner core. ${sentence}`);
  figure.querySelector('[data-value="quake"]').textContent = `${quake}°`;
}

function enhance(figure) {
  const input = figure.querySelector('input[name="quake"]');
  const update = () => {
    const quake = Number(input.value);
    input.setAttribute('aria-valuetext', `${quake} degrees`);
    draw(figure, quake);
  };
  input.addEventListener('input', update);
  figure.querySelector('.controls').hidden = false;
  figure.classList.add('interactive');
  update();
}

if (typeof document !== 'undefined') document.querySelectorAll('figure[data-seismic]').forEach(enhance);
