// The deep-time clock in the Earth story (STORY-011).
//
// Model: Earth's 4.6 billion years scaled onto one 24-hour day,
// clock time = 24 h × (4.6 − age in billions of years) ÷ 4.6. Event ages are the cited
// round values in the chapters that discuss them.

export const AGE_OF_EARTH = 4.6;
export const EVENTS = [
  { age: 4.4, name: 'the oldest zircons', when: 'about 4.4 billion years ago' },
  { age: 2.4, name: 'the Great Oxidation', when: 'about 2.4 billion years ago' },
  { age: 0.7, name: 'Snowball Earth', when: 'about 700 million years ago' },
  { age: 0.1, name: 'the Cretaceous hothouse', when: 'about 100 million years ago' },
  { age: 0.0003, name: 'our species', when: 'about 300,000 years ago' },
];

/** Hours into the day for an age in billions of years. */
export function clockHours(age) {
  return 24 * (AGE_OF_EARTH - age) / AGE_OF_EARTH;
}

const pad = (v) => String(v).padStart(2, '0');

/** The clock time reached, HH:MM, or HH:MM:SS when seconds matter. */
export function clockLabel(age, seconds = false) {
  const total = Math.floor(clockHours(age) * 3600 + 1e-6);
  const h = Math.floor(total / 3600), m = Math.floor((total % 3600) / 60), s = total % 60;
  return seconds ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(h)}:${pad(m)}`;
}

/** An age in billions of years as words. */
export function ageLabel(age) {
  if (age <= 0) return 'today';
  if (age >= 1) return `${Number(age.toFixed(2))} billion years ago`;
  if (age < 0.001) return `${Math.round(age * 1e9).toLocaleString('en-US')} years ago`;
  return `${Math.round(age * 1000).toLocaleString('en-US')} million years ago`;
}

/** The marked event closest in time to an age. */
export function nearestEvent(age) {
  return EVENTS.reduce((best, e) => (Math.abs(e.age - age) < Math.abs(best.age - age) ? e : best));
}

const eventClock = (e) => clockLabel(e.age, e.age < 0.001);

/** One sentence for the readout, from the same numbers the drawing uses. */
export function deepTimeSentence(age) {
  const moment = ageLabel(age);
  const e = nearestEvent(age);
  const subject = moment === 'today' ? 'Today' : moment;
  return `${subject} is ${selectedClock(age)} on Earth’s 24-hour day. Nearest marked moment: ${e.name}, ${e.when}, at ${eventClock(e)}.`;
}

// In the last minute, show seconds so the arrival of Homo sapiens is legible.
const selectedClock = age => clockLabel(age, age > 0 && clockHours(age) >= 24 - 1 / 60);
const DIAL_X = 70, DIAL_Y = 86, HAND = 24, BAR_X = 150, BAR_END = 388;
const RAD = Math.PI / 180;
const n = (v) => Math.round(v * 10) / 10;
const barX = (age) => n(BAR_X + (BAR_END - BAR_X) * clockHours(age) / 24);

/** SVG geometry for an age in billions of years. */
export function deepTimeShapes(age) {
  const turn = clockHours(age) / 24 * 360 * RAD;
  const marker = barX(age);
  return {
    hand: { x: n(DIAL_X + HAND * Math.sin(turn)), y: n(DIAL_Y - HAND * Math.cos(turn)) },
    marker,
    label: Math.min(368, Math.max(170, marker)),
    ticks: EVENTS.map(e => barX(e.age)),
    active: EVENTS.indexOf(nearestEvent(age)),
    time: selectedClock(age),
    lastMinute: clockHours(age) >= 24 - 1 / 60
      ? n(26 + 348 * (1 - age / AGE_OF_EARTH * 86400 / 60)) : null,
  };
}

function draw(figure, age) {
  const s = deepTimeShapes(age);
  const hand = figure.querySelector('.d-hand');
  hand.setAttribute('x2', s.hand.x); hand.setAttribute('y2', s.hand.y);
  figure.querySelector('.d-marker').setAttribute('d', `M${s.marker} 50v40`);
  const inset = figure.querySelector('.d-last-point');
  inset.setAttribute('visibility', s.lastMinute === null ? 'hidden' : 'visible');
  if (s.lastMinute !== null) inset.setAttribute('cx', s.lastMinute);
  const label = figure.querySelector('.d-time');
  label.setAttribute('x', s.label); label.textContent = s.time;
  figure.querySelectorAll('.d-tick').forEach((tick, i) => {
    tick.setAttribute('stroke', i === s.active ? '#e1ad66' : '#958e82');
    tick.setAttribute('stroke-width', i === s.active ? 3 : 1.5);
  });
  const sentence = deepTimeSentence(age);
  figure.querySelector('.trap-readout').textContent = sentence;
  figure.querySelector('svg').setAttribute('aria-label', `A 24-hour clock and a bar with Earth’s history on it. ${sentence}`);
  figure.querySelector('[data-value="moment"]').textContent = s.time;
  const selected = EVENTS.findIndex(e => e.age === age);
  figure.querySelector('.d-events').value = selected < 0 ? '' : String(selected);
}

function enhance(figure) {
  const input = figure.querySelector('input[name="moment"]');
  const update = () => {
    // The slider runs left to right from Earth's formation to today.
    // Jumping to the youngest milestone allows 100,000-year steps in the last
    // ten million years. Returning to the full sweep restores its ordinary step.
    if (input.valueAsNumber <= 4.59 || input.valueAsNumber === AGE_OF_EARTH) input.step = '0.01';
    const age = Math.max(0, Number((AGE_OF_EARTH - input.valueAsNumber).toFixed(4)));
    input.setAttribute('aria-valuetext', ageLabel(age));
    draw(figure, age);
  };
  input.addEventListener('input', update);
  figure.querySelector('.d-events').addEventListener('change', event => {
    const age = EVENTS[Number(event.target.value)].age;
    input.step = age < 0.001 ? '0.0001' : '0.01';
    input.value = (AGE_OF_EARTH - age).toFixed(4);
    update();
  });
  figure.querySelector('.controls').hidden = false;
  figure.classList.add('interactive');
  update();
}

if (typeof document !== 'undefined') document.querySelectorAll('figure[data-deep-time]').forEach(enhance);
