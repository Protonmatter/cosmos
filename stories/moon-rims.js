// The editorial traces live once, beside the photograph they describe.
(() => {
  const figure = document.querySelector('[data-rim-photo]');
  if (!figure) return;
  const viewer = document.querySelector('dialog');
  const overlay = figure.querySelector('.rim-traces');
  const controls = figure.querySelector('.rim-controls');
  const reading = figure.querySelector('.rim-reading');
  const button = controls.querySelector('button');
  let tracing = false;
  let viewerOverlay, viewerControls, viewerReading;

  function toggle() {
    tracing = !tracing;
    overlay.toggleAttribute('hidden', !tracing);
    button.setAttribute('aria-pressed', String(tracing));
    reading.open = tracing;
    if (viewerOverlay) {
      viewerOverlay.toggleAttribute('hidden', !tracing);
      viewerControls.querySelector('button').setAttribute('aria-pressed', String(tracing));
      viewerReading.open = tracing;
    }
  }

  button.addEventListener('click', toggle);
  controls.hidden = false;

  viewer.addEventListener('cosmos:inspect-photo', event => {
    if (event.detail !== figure) return;
    const viewport = viewer.querySelector('.viewport');
    const image = viewport.querySelector('img');
    const frame = document.createElement('div');
    frame.className = 'rim-frame';
    image.replaceWith(frame);
    viewerOverlay = overlay.cloneNode(true);
    viewerOverlay.id = 'inspected-rim-traces';
    frame.append(image, viewerOverlay);

    viewerControls = controls.cloneNode(true);
    const viewerButton = viewerControls.querySelector('button');
    viewerButton.setAttribute('aria-controls', viewerOverlay.id);
    viewerButton.addEventListener('click', toggle);
    viewport.before(viewerControls);
    viewerReading = reading.cloneNode(true);
    viewer.querySelector('figcaption').after(viewerReading);

    viewer.addEventListener('close', () => {
      frame.replaceWith(image);
      viewerControls.remove();
      viewerReading.remove();
      viewerOverlay = viewerControls = viewerReading = null;
    }, { once: true });
  });
})();
