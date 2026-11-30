// Chapters are ordinary anchors. Without this file the entire story remains readable.
(() => {
  const scenes = [...document.querySelectorAll('.scene')];
  const outline = document.querySelector('.outline');
  const nav = document.querySelector('.chapter-nav');
  const previous = nav.querySelector('.previous');
  const next = nav.querySelector('.next');
  const progress = nav.querySelector('.progress');
  const mode = document.querySelector('[data-mode]');
  const ending = document.querySelector('.endlinks');
  const viewer = document.querySelector('dialog');
  const image = viewer.querySelector('img');
  const native = viewer.querySelector('[data-native]');
  const viewport = viewer.querySelector('.viewport');
  const zoomStatus = viewer.querySelector('.zoom-status');
  let activeIndex = 0;

  function showChapter(focusHeading = false) {
    const hash = location.hash.slice(1);
    const index = scenes.findIndex(scene => scene.id === hash);
    activeIndex = index >= 0 ? index : 0;
    const active = scenes[activeIndex];
    scenes.forEach(scene => { scene.hidden = scene !== active; });
    outline.querySelectorAll('a').forEach(link => {
      if (link.hash === '#' + active.id) link.setAttribute('aria-current', 'step');
      else link.removeAttribute('aria-current');
    });
    // The active chapter's photograph, and on the opening the world's portrait, load first.
    active.querySelectorAll('.plate img, .world img').forEach(img => { img.fetchPriority = 'high'; img.loading = 'eager'; });
    const before = scenes[activeIndex - 1];
    const after = scenes[activeIndex + 1];
    previous.hidden = !before;
    if (before) previous.href = '#' + before.id;
    next.hidden = !after;
    if (after) next.href = '#' + after.id;
    progress.textContent = (activeIndex + 1) + ' / ' + scenes.length + ' · ' + active.dataset.chapter;
    ending.hidden = Boolean(after);
    if (viewer.open) viewer.close();
    if (focusHeading) {
      outline.open = false;
      active.querySelector('h1, h2').focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }

  function changeMode(presenting) {
    document.body.classList.toggle('present', presenting);
    mode.setAttribute('aria-pressed', String(presenting));
    mode.textContent = presenting ? 'Exit presentation' : 'Present';
  }

  function fit() {
    image.classList.remove('native');
    image.style.width = '';
    native.setAttribute('aria-pressed', 'false');
    zoomStatus.textContent = 'Fit to view';
    viewport.scrollTo(0, 0);
  }

  function zoomTo(width) {
    const nativeWidth = Number(image.dataset.width) / (window.devicePixelRatio || 1);
    const actual = Math.max(Math.min(nativeWidth, 32), Math.min(width, nativeWidth * 4));
    image.classList.add('native');
    image.style.width = actual + 'px';
    native.setAttribute('aria-pressed', String(Math.abs(actual - nativeWidth) < .01));
    const percent = Math.round(100 * actual / nativeWidth);
    zoomStatus.textContent = percent + '% of native size' + (percent > 100 ? ' · enlarged beyond recorded detail' : '');
  }

  document.addEventListener('click', event => {
    const link = event.target.closest('.plate');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    if (typeof viewer.showModal !== 'function') return;
    event.preventDefault();
    const figure = link.closest('figure');
    image.src = link.href;
    image.alt = link.querySelector('img').alt;
    image.dataset.width = link.dataset.width;
    const caption = viewer.querySelector('figcaption');
    caption.textContent = figure.querySelector('figcaption').textContent;
    const credit = figure.querySelector('.credit');
    if (credit) caption.append(credit.cloneNode(true));
    viewer.querySelector('[data-product]').href = figure.querySelector('.product').href;
    fit();
    viewer.dispatchEvent(new CustomEvent('cosmos:inspect-photo', { detail: figure }));
    viewer.showModal();
    viewer.querySelector('[data-close]').focus();
    // Some browsers do not focus a link on pointer activation.
    viewer.addEventListener('close', () => link.focus({ preventScroll: true }), { once: true });
  });
  viewer.addEventListener('keydown', event => {
    if (event.key !== 'Tab') return;
    const stops = [...viewer.querySelectorAll('button, a[href], summary, [tabindex="0"]')];
    const first = stops[0], last = stops[stops.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });
  viewer.querySelector('[data-close]').addEventListener('click', () => viewer.close());
  viewer.querySelector('[data-fit]').addEventListener('click', fit);
  native.addEventListener('click', () => {
    zoomTo(Number(image.dataset.width) / (window.devicePixelRatio || 1));
  });
  viewer.querySelectorAll('[data-zoom]').forEach(button => button.addEventListener('click', () => {
    const width = image.getBoundingClientRect().width;
    if (width) zoomTo(width * (button.dataset.zoom === '1' ? 1.5 : 1 / 1.5));
  }));
  viewer.addEventListener('close', () => { image.removeAttribute('src'); });
  mode.addEventListener('click', () => changeMode(!document.body.classList.contains('present')));
  document.addEventListener('keydown', event => {
    if (!document.body.classList.contains('present') || viewer.open || event.altKey || event.metaKey || event.ctrlKey ||
        event.target.closest('select, input, textarea, details[open]')) return;
    if (event.key === 'Escape') { changeMode(false); mode.focus(); return; }
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (step && scenes[activeIndex + step]) {
      event.preventDefault();
      location.hash = scenes[activeIndex + step].id;
    }
  });
  outline.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (link && link.hash === location.hash) showChapter(true);
  });
  window.addEventListener('hashchange', () => showChapter(true));
  const printButton = document.querySelector('[data-print-story]');
  const plates = [...document.querySelectorAll('.scene .plate img')];

  function preparePrint() {
    return Promise.all(plates.map(plate => {
      plate.loading = 'eager';
      if (plate.complete && plate.naturalWidth) plate.classList.add('print-ready');
      return plate.decode().then(() => plate.classList.add('print-ready'), () => {});
    }));
  }

  async function printStory() {
    if (printButton.disabled) return;
    printButton.disabled = true;
    printButton.textContent = 'Preparing images…';
    try {
      await preparePrint();
      window.print();
    } finally {
      printButton.disabled = false;
      printButton.textContent = 'Print story';
    }
  }

  printButton.addEventListener('click', printStory);
  // Native print events cannot wait for promises. Print CSS supplies a compact
  // copy of each observation until its normal image has finished decoding.
  window.addEventListener('beforeprint', preparePrint);
  document.documentElement.classList.add('enhanced');
  nav.hidden = false;
  showChapter();
})();
