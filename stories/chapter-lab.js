// Each figure ships a complete first state. The switcher only exposes controls
// after every choice has both a drawing and a reading.
for (const figure of document.querySelectorAll('[data-chapter-lab]')) {
  const controls = figure.querySelector('.lab-controls');
  const choices = [...figure.querySelectorAll('[data-lab-choice]')];
  const frames = [...figure.querySelectorAll('[data-lab-frame]')];
  const readout = figure.querySelector('[data-lab-readout]');
  const svg = figure.querySelector('.lab-plate svg');
  if (!controls || !readout || !svg || !choices.length || choices.length !== frames.length ||
      frames.some(frame => !frame.dataset.reading)) continue;

  if (!readout.id) readout.id = figure.closest('section').id + '-reading';
  const descriptions = new Set((svg.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean));
  descriptions.add(readout.id);
  svg.setAttribute('aria-describedby', [...descriptions].join(' '));
  readout.setAttribute('aria-live', 'polite');
  readout.setAttribute('aria-atomic', 'true');

  function select(index) {
    frames.forEach((frame, i) => {
      frame.toggleAttribute('hidden', i !== index);
      choices[i].setAttribute('aria-pressed', String(i === index));
    });
    readout.textContent = frames[index].dataset.reading;
  }

  choices.forEach((choice, index) => {
    choice.addEventListener('click', () => select(index));
  });
  select(0);
  controls.hidden = false;
}
