import { test, expect } from '../support/fixtures.js';
import { readFileSync, readdirSync } from 'node:fs';

const chapterCount = world => (world === 'earth' ? 20 : 8);
const worlds = ['sun', 'mercury', 'venus', 'earth', 'moon', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'];

for (const world of worlds) {
  test(`${world} opens its story from its own portrait @REQ STORY-001 @REQ STORY-005`, async ({ page }) => {
    await page.goto('/');
    await page.locator(`.stage[data-world="${world}"]`).click();
    await expect(page).toHaveURL(new RegExp('/stories/' + world + '\\.html$'));
    await expect(page.locator('.scene')).toHaveCount(chapterCount(world));
    await expect(page.locator('.outline li')).toHaveCount(chapterCount(world));
    await expect(page.locator('.scene:visible .question')).toContainText('?');
    const records = await page.locator('.scene').evaluateAll(scenes => scenes.map(scene => ({
      id: scene.id, words: scene.querySelector('.prose').textContent.split(/\s+/).length,
      source: scene.querySelector('.source a')?.href, caption: scene.querySelector('figcaption')?.textContent,
      image: scene.querySelector('.plate img')?.getAttribute('src'),
      alt: scene.querySelector('.plate img')?.alt, product: scene.querySelector('.product')?.href,
    })));
    expect(new Set(records.map(r => r.id)).size).toBe(chapterCount(world));
    for (const record of records) {
      expect(record.words).toBeGreaterThan(28);
      expect(record.source).toMatch(/^https:\/\//);
      expect(record.caption).toBeTruthy();
      if (record.image) {
        expect(record.image).not.toMatch(/^https?:/);
        expect(record.alt).toBeTruthy();
        expect(record.product).toBeTruthy();
        const response = await page.request.get(new URL(record.image, page.url()).href);
        expect(response.ok()).toBe(true);
      }
    }
    await page.goto(page.url() + '#' + records.at(-1).id);
    await expect(page.locator('.endlinks a').first()).toBeVisible();
    const loaded = await page.evaluate(() => performance.getEntriesByType('resource').map(e => new URL(e.name).pathname));
    expect(loaded.filter(p => /\/stories\/[^/]+\.html$/.test(p))).toEqual([]);
  });
}

test('named chapters keep their position through history and presentation @REQ STORY-002', async ({ page }) => {
  await page.goto('/stories/sun.html#the-loops-at-the-limb');
  const active = page.locator('.scene:visible');
  await expect(active).toHaveAttribute('id', 'the-loops-at-the-limb');
  await page.getByRole('button', { name: 'Present' }).click();
  await page.keyboard.press('ArrowRight');
  await expect(active).toHaveAttribute('id', 'two-ways-to-release-energy');
  await page.goBack();
  await expect(active).toHaveAttribute('id', 'the-loops-at-the-limb');
  await page.goForward();
  await page.reload();
  await expect(active).toHaveAttribute('id', 'two-ways-to-release-energy');
});

test('the image dialog keeps and restores focus @REQ STORY-004', async ({ page }) => {
  await page.goto('/stories/venus.html#a-globe-built-from-echoes');
  const trigger = page.locator('.scene:visible .plate');
  await expect(trigger).toHaveCSS('filter', 'none');
  await trigger.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('img')).toHaveCSS('filter', 'none');
  await dialog.getByRole('button', { name: 'Native pixels' }).click();
  await expect(dialog.locator('img')).toHaveClass('native');
  await dialog.getByRole('button', { name: 'Zoom in' }).click();
  await expect(dialog.getByRole('status')).toContainText('enlarged beyond recorded detail');
  await dialog.getByRole('button', { name: 'Zoom out' }).click();
  await expect(dialog.getByRole('status')).toHaveText('100% of native size');
  await dialog.getByRole('button', { name: 'Fit', exact: true }).click();
  await expect(dialog.locator('img')).not.toHaveClass('native');
  for (const key of ['Shift+Tab','Shift+Tab','Tab','Tab','Tab','Tab','Tab']) {
    await page.keyboard.press(key);
    expect(await dialog.evaluate(d => d.contains(document.activeElement))).toBe(true);
  }
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await expect(page).toHaveURL(/#a-globe-built-from-echoes$/);
});

test('the inspector shows the current photograph’s credit and license @REQ STORY-004', async ({ page }) => {
  await page.goto('/stories/jupiter.html');
  const chapter = page.locator('.scene:visible');
  const dialog = page.getByRole('dialog');
  const credit = dialog.locator('.credit');

  await chapter.locator('.plate').click();
  await expect(credit).toHaveText(await chapter.locator('.credit').innerText(), { useInnerText: true });
  await expect(credit).toContainText('M.H. Wong');
  const license = dialog.getByRole('link', { name: 'CC BY 4.0' });
  await expect(license).toHaveAttribute('href', 'https://creativecommons.org/licenses/by/4.0/');
  await expect(license).toBeVisible();

  await dialog.getByRole('button', { name: 'Close' }).click();
  await page.locator('.chapter-nav .next').click();
  await expect(chapter).toHaveAttribute('id', 'different-winds-share-a-latitude-line');
  await chapter.locator('.plate').click();
  await expect(credit).toHaveCount(1);
  await expect(credit).toHaveText(await chapter.locator('.credit').innerText(), { useInnerText: true });
  await expect(license).toHaveCount(0);
});

test.describe('plain HTML reader', () => {
  test.use({ javaScriptEnabled: false });
  test('chapters are readable at narrow and landscape sizes @REQ STORY-003', async ({ page }) => {
    for (const [world, viewport] of [['uranus', {width:320,height:568}], ['uranus', {width:844,height:390}], ['earth', {width:320,height:568}]]) {
      await page.setViewportSize(viewport);
      await page.goto(`/stories/${world}.html`);
      await expect(page.locator('.scene:visible')).toHaveCount(chapterCount(world));
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width);
      await expect(page.getByRole('button',{name:'Present'})).toBeHidden();
    }
  });
});

test('enlarged evidence and chapter controls reflow on a small screen @REQ STORY-003', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/stories/sun.html#beneath-the-light');
  await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
  await expect(page.locator('.scene:visible .evidence')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  const next = page.locator('.chapter-nav .next');
  await next.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.scene:visible')).toHaveAttribute('id', 'where-daylight-escapes');
});

// RFC 0010, "In the landing page's design": the stories are drawn with the
// landing page's own ground, ink, gold and type, so the walk does not change
// hands at the first click.
test('every story shares the landing page tokens and loads no deck theme @REQ STORY-006', async ({ page }) => {
  const tokens = ['--bg', '--ink', '--ink-2', '--ink-3', '--line', '--gold', '--heading', '--body'];
  const read = () => page.evaluate(names => {
    const style = getComputedStyle(document.documentElement);
    return Object.fromEntries(names.map(name => [name, style.getPropertyValue(name).trim()]));
  }, tokens);
  await page.goto('/');
  const landing = await read();
  for (const name of tokens) expect(landing[name], name).not.toBe('');
  for (const world of worlds) {
    await page.goto(`/stories/${world}.html`);
    expect(await read(), world).toEqual(landing);
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(0, 0, 0)');
    const sheets = await page.evaluate(() => [...document.styleSheets].map(sheet => sheet.href || ''));
    expect(sheets.filter(href => href.includes('classical.css')), world).toEqual([]);
  }
});

// A photograph either meets the edge of the window or fades to black before
// its own edge: no mat, no frame, no visible rectangle of someone else's sky.
// 24 of 255 is under a tenth of full brightness; a hard edge reads far above it.
async function brightestEdges(page, img) {
  const box = await img.boundingBox();
  const viewport = page.viewportSize();
  const shot = await page.screenshot({ clip: box, animations: 'disabled' });
  const edges = await page.evaluate(async ({ data }) => {
    const bitmap = await createImageBitmap(await (await fetch('data:image/png;base64,' + data)).blob());
    const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
    const ctx = canvas.getContext('2d');
    ctx.drawImage(bitmap, 0, 0);
    const { width, height } = canvas;
    const pixels = ctx.getImageData(0, 0, width, height).data;
    const at = (x, y) => { const i = (y * width + x) * 4; return Math.max(pixels[i], pixels[i + 1], pixels[i + 2]); };
    const line = (points) => Math.max(...points);
    const span = (n) => Array.from({ length: n }, (_, i) => i);
    // One pixel in, so that a fractional box does not count its neighbour's row.
    return {
      top: line(span(width).map(x => at(x, 1))), bottom: line(span(width).map(x => at(x, height - 2))),
      left: line(span(height).map(y => at(1, y))), right: line(span(height).map(y => at(width - 2, y))),
    };
  }, { data: shot.toString('base64') });
  return { edges, meetsLeft: box.x <= 1, meetsRight: box.x + box.width >= viewport.width - 1 };
}

for (const size of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  test.describe(`story photographs at ${size.width} px`, () => {
    test.use({ viewport: size });
    test('show no frame edge @REQ STORY-007', async ({ page }) => {
      test.setTimeout(120_000);
      for (const world of worlds) {
        await page.goto(`/stories/${world}.html`);
        const ids = await page.locator('.scene').evaluateAll(scenes => scenes.filter(s => s.querySelector('.plate img')).map(s => s.id));
        for (const id of ids) {
          await page.goto(`/stories/${world}.html#${id}`);
          const img = page.locator(`#${id} .plate img`);
          await img.evaluate(el => el.decode());
          await img.scrollIntoViewIfNeeded();
          const { edges, meetsLeft, meetsRight } = await brightestEdges(page, img);
          const where = `${world}#${id}`;
          expect(edges.top, `${where}: top edge`).toBeLessThanOrEqual(24);
          expect(edges.bottom, `${where}: bottom edge`).toBeLessThanOrEqual(24);
          if (!meetsLeft) expect(edges.left, `${where}: left edge`).toBeLessThanOrEqual(24);
          if (!meetsRight) expect(edges.right, `${where}: right edge`).toBeLessThanOrEqual(24);
        }
      }
    });
  });
}

test('presentation keeps a pointer-reachable way back to reading @REQ STORY-002', async ({ page }) => {
  // A touch-only reader has no Escape key: the control that entered presentation must stay on screen.
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.goto('/stories/mars.html');
  await page.getByRole('button', { name: 'Present' }).click();
  await expect(page.locator('body')).toHaveClass(/present/);
  const exit = page.getByRole('button', { name: 'Exit presentation' });
  await expect(exit).toBeVisible();
  await exit.click();
  await expect(page.locator('body')).not.toHaveClass(/present/);
});

test('every story opening fits 320 CSS pixels without sideways scrolling @REQ STORY-003', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  for (const world of worlds) {
    await page.goto(`/stories/${world}.html`);
    await page.locator('.scene:visible .world img').evaluate(img => img.decode());
    expect(await page.evaluate(() => document.documentElement.scrollWidth), world).toBeLessThanOrEqual(320);
  }
});

// Scientific photographs are measurements: at no layout may one be stretched or squeezed.
for (const size of [{ width: 1440, height: 900 }, { width: 1024, height: 1366 }, { width: 740, height: 390 }, { width: 390, height: 844 }, { width: 320, height: 568 }]) {
  test(`story photographs keep their proportions at ${size.width} × ${size.height} @REQ STORY-008`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize(size);
    for (const world of worlds) {
      await page.goto(`/stories/${world}.html`);
      const ids = await page.locator('.scene').evaluateAll(scenes => scenes.filter(s => s.querySelector('.plate img')).map(s => s.id));
      for (const id of ids) {
        await page.goto(`/stories/${world}.html#${id}`);
        const shape = await page.locator(`#${id} .plate img`).evaluate(async img => {
          await img.decode();
          const box = img.getBoundingClientRect();
          return { drawn: box.width / box.height, recorded: img.naturalWidth / img.naturalHeight, fit: getComputedStyle(img).objectFit };
        });
        // object-fit: contain would keep the pixels in proportion inside a wrong box, but then the
        // box's edges, not the photograph's, would meet the fade; so the box itself must match.
        expect(Math.abs(shape.drawn / shape.recorded - 1), `${world}#${id}: ${JSON.stringify(shape)}`).toBeLessThanOrEqual(0.015);
      }
    }
  });
}

// Presentation and print draw the same photographs at other sizes; neither may change their shape.
// Print is measured on an A4 page's width (794 CSS pixels), not on a desktop window.
for (const mode of ['present', 'print']) {
  test(`story photographs keep their proportions in ${mode} @REQ STORY-008`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize(mode === 'print' ? { width: 794, height: 1123 } : { width: 1440, height: 900 });
    for (const world of worlds) {
      await page.emulateMedia({ media: 'screen' });
      await page.goto(`/stories/${world}.html`);
      const ids = await page.locator('.scene').evaluateAll(scenes => scenes.filter(s => s.querySelector('.plate img')).map(s => s.id));
      if (mode === 'present') {
        await page.getByRole('button', { name: 'Present', exact: true }).click();
        await expect(page.locator('body')).toHaveClass(/present/);
      } else {
        await page.emulateMedia({ media: 'print' });
      }
      for (const id of ids) {
        if (mode === 'present') {
          await page.evaluate(target => { location.hash = target; }, id);
          await expect(page.locator(`#${id}`)).toBeVisible();
        }
        const shape = await page.locator(`#${id} .plate img`).evaluate(async img => {
          img.loading = 'eager';
          await img.decode();
          const box = img.getBoundingClientRect();
          return { drawn: box.width / box.height, recorded: img.naturalWidth / img.naturalHeight };
        });
        expect(Math.abs(shape.drawn / shape.recorded - 1), `${mode} ${world}#${id}: ${JSON.stringify(shape)}`).toBeLessThanOrEqual(0.015);
      }
    }
    await page.emulateMedia({ media: 'screen' });
  });
}

// Every chapter of a photographed story shows its own photograph: present, at least 2,000 px on its
// long side, and not the same picture as any other chapter in any story or as its world's portrait.
// Worlds join this list one pull request at a time (RFC 0010, "A photograph for every chapter").
const photographed = ['sun', 'mercury', 'venus', 'earth', 'moon', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'];

function storyPlates() {
  const plates = [];
  for (const world of worlds) {
    const html = readFileSync(new URL(`../../stories/${world}.html`, import.meta.url), 'utf8');
    for (const scene of html.matchAll(/<section class="scene[^"]*"[^>]*id="([^"]+)"[^>]*>([\s\S]*?)<\/section>/g)) {
      const plate = scene[2].match(/<a class="plate"[^>]*?href="([^"]+)"/);
      plates.push({ world, chapter: scene[1], href: plate ? new URL(plate[1], `http://x/stories/${world}.html`).pathname : null });
    }
  }
  return plates;
}

test('every chapter of a photographed story has its own photograph of at least 2,000 px @REQ STORY-009', async ({ page }) => {
  test.setTimeout(240_000);
  const plates = storyPlates();
  const portraitFiles = readdirSync(new URL('../../site/worlds/', import.meta.url));
  const widest = world => portraitFiles.filter(f => f.startsWith(`${world}-`) && f.endsWith('.webp'))
    .sort((a, b) => parseInt(b.split('-').pop(), 10) - parseInt(a.split('-').pop(), 10))[0];
  const portraits = Object.fromEntries(worlds.map(world => [world, `/site/worlds/${widest(world)}`]));
  const missing = plates.filter(p => photographed.includes(p.world) && !p.href).map(p => `${p.world}#${p.chapter}`);
  expect(missing, 'chapters without a photograph').toEqual([]);

  await page.goto('/');
  const urls = [...new Set([...plates.filter(p => p.href).map(p => p.href), ...Object.values(portraits)])];
  // A 256-bit difference hash of each image, reduced in halving steps so that large files are not aliased.
  const prints = await page.evaluate(async list => {
    const out = {};
    for (const url of list) {
      const img = new Image();
      img.src = url;
      try { await img.decode(); } catch { throw new Error(`cannot decode ${url}`); }
      let source = img, w = img.naturalWidth, h = img.naturalHeight;
      while (w > 68 || h > 64) {
        w = Math.max(17, Math.ceil(w / 2)); h = Math.max(16, Math.ceil(h / 2));
        const step = new OffscreenCanvas(w, h).getContext('2d');
        step.imageSmoothingQuality = 'high';
        step.drawImage(source, 0, 0, w, h);
        source = step.canvas;
      }
      const ctx = new OffscreenCanvas(17, 16).getContext('2d');
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(source, 0, 0, 17, 16);
      const px = ctx.getImageData(0, 0, 17, 16).data;
      const grey = i => 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2];
      const bits = [];
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) bits.push(grey((y * 17 + x) * 4) > grey((y * 17 + x + 1) * 4) ? 1 : 0);
      out[url] = { bits, long: Math.max(img.naturalWidth, img.naturalHeight) };
    }
    return out;
  }, urls);
  const distance = (a, b) => a.bits.reduce((n, bit, i) => n + (bit !== b.bits[i]), 0);

  for (const plate of plates.filter(p => photographed.includes(p.world))) {
    const where = `${plate.world}#${plate.chapter}`;
    const mine = prints[plate.href];
    expect(mine.long, `${where}: long side of ${plate.href}`).toBeGreaterThanOrEqual(2000);
    // The same photograph at another size or name scores 0 to 2 of 256; distinct photographs, even two
    // plain solar discs from different instruments, score above 70. 24 sits well inside that gap.
    for (const other of plates.filter(p => p.href && p !== plate)) {
      const d = other.href === plate.href ? 0 : distance(mine, prints[other.href]);
      expect(d, `${where} repeats ${other.world}#${other.chapter} (${other.href})`).toBeGreaterThan(24);
    }
    expect(distance(mine, prints[portraits[plate.world]]), `${where} repeats the ${plate.world} portrait`).toBeGreaterThan(24);
  }
});

// Chapter 3 of the Mercury story: move a crater toward the pole and watch its floor go dark.
test('the cold-trap figure redraws from the crater latitude @REQ STORY-010', async ({ page }) => {
  await page.goto('/stories/mercury.html#the-low-polar-sun');
  const figure = page.locator('#the-low-polar-sun figure[data-cold-trap]');
  const slider = figure.getByRole('slider', { name: 'Crater latitude' });
  const readout = figure.locator('.trap-readout');
  const shadow = figure.locator('.trap-shadow');
  await expect(slider).toBeVisible();
  await expect(slider).toHaveValue('85');
  await expect(readout).toHaveText(/At 85° north the noon Sun stands 5° above the horizon\. 89% .* That includes the deepest point\./);
  const at85 = await shadow.getAttribute('d');

  await slider.fill('60');
  await expect(readout).toHaveText(/At 60° north the noon Sun stands 30° above the horizon\. 28% .* The deepest point gets sunlight at noon\./);
  expect(await shadow.getAttribute('d')).not.toBe(at85);
  await expect(slider).toHaveAttribute('aria-valuetext', '60 degrees north');

  await slider.fill('90');
  await expect(readout).toHaveText('At the pole the Sun stays on the horizon. The whole bowl stays dark all day.');
  await expect(figure.locator('svg')).toHaveAttribute('aria-label', /whole bowl stays dark/);
  expect(await figure.locator('svg').innerHTML()).not.toContain('NaN');

  await slider.fill('45');
  await expect(readout).toHaveText(/By noon it reaches every part of this bowl\./);
  expect(await shadow.getAttribute('d')).toBe('');

  await slider.fill('85');
  await slider.focus();
  await page.keyboard.press('ArrowUp');
  await expect(slider).toHaveValue('86');
  await expect(figure.locator('.trap-value')).toHaveText('86° N');
});

test('without its script the cold-trap figure shows 85° north and no control @REQ STORY-010 @REQ STORY-003', async ({ page }) => {
  await page.route('**/stories/cold-trap.js', route => route.abort());
  await page.goto('/stories/mercury.html#the-low-polar-sun');
  const figure = page.locator('#the-low-polar-sun figure[data-cold-trap]');
  await expect(figure.locator('svg')).toBeVisible();
  await expect(figure.locator('.trap-readout')).toHaveText(/At 85° north the noon Sun stands 5° above the horizon\./);
  await expect(figure.getByRole('slider')).toBeHidden();
});

// RFC 0011: Earth tells its story in twenty chapters, so the rail and the controls must carry them.
test('the chapter rail fits twenty chapters @REQ STORY-001 @REQ STORY-003', async ({ page }) => {
  for (const viewport of [{ width: 1440, height: 900 }, { width: 320, height: 568 }]) {
    await page.setViewportSize(viewport);
    await page.goto('/stories/earth.html');
    const links = page.locator('.outline a');
    await expect(links).toHaveCount(20);
    const boxes = await links.evaluateAll(list => list.map(a => { const r = a.getBoundingClientRect(); return { top: Math.round(r.top), height: r.height, width: r.width }; }));
    for (const box of boxes) { expect(box.height).toBeGreaterThanOrEqual(44); expect(box.width).toBeGreaterThan(0); }
    if (viewport.width === 1440) expect(new Set(boxes.map(b => b.top)).size).toBeLessThanOrEqual(2);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width);
  }
});

test('Present walks all twenty Earth chapters and stops at the last @REQ STORY-002', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/stories/earth.html');
  await page.getByRole('button', { name: 'Present' }).click();
  for (let i = 2; i <= 20; i++) {
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('.progress')).toHaveText(new RegExp(`^${i} / 20`));
  }
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.progress')).toHaveText(/^20 \/ 20/);
  await expect(page).toHaveURL(/#a-pale-blue-dot$/);
});

test('a retired Earth chapter address opens the story at its first chapter @REQ STORY-002', async ({ page }) => {
  await page.goto('/stories/earth.html#a-world-in-transit');
  await expect(page.locator('#the-blue-in-the-picture')).toBeVisible();
});

// RFC 0011 stage 2: chapter 3 of the Earth story lets the reader move through the year and the globe.
test('the seasons figure follows the day and the latitude @REQ STORY-011', async ({ page }) => {
  await page.goto('/stories/earth.html#why-seasons-happen');
  const figure = page.locator('#why-seasons-happen figure[data-seasons]');
  const day = figure.getByRole('slider', { name: 'Day of the year' });
  const latitude = figure.getByRole('slider', { name: 'Latitude' });
  const readout = figure.locator('.trap-readout');
  await expect(day).toBeVisible();
  await expect(latitude).toBeVisible();
  await expect(readout).toHaveText('On 21 June at 45° N the noon Sun stands 68° high, with 15 h 26 min of daylight.');
  const sunAtJune = await figure.locator('.s-sun').getAttribute('cy');

  await day.fill('355');
  await expect(readout).toHaveText('On 21 December at 45° N the noon Sun stands 22° high, with 8 h 35 min of daylight.');
  expect(await figure.locator('.s-sun').getAttribute('cy')).not.toBe(sunAtJune);
  await expect(day).toHaveAttribute('aria-valuetext', '21 December');

  await latitude.fill('80');
  await expect(readout).toHaveText('On 21 December at 80° N it is polar night: the Sun does not rise.');
  await expect(figure.locator('.s-day')).toHaveAttribute('width', '0');

  await latitude.fill('-80');
  await expect(readout).toHaveText(/polar day: the Sun does not set/);
  await expect(latitude).toHaveAttribute('aria-valuetext', '80 degrees south');
  expect(await figure.locator('svg').innerHTML()).not.toContain('NaN');

  await latitude.fill('0');
  await latitude.focus();
  await page.keyboard.press('ArrowUp');
  await expect(latitude).toHaveValue('1');
});

test('without its script the seasons figure shows 21 June at 45° N and no controls @REQ STORY-011 @REQ STORY-003', async ({ page }) => {
  await page.route('**/stories/seasons.js', route => route.abort());
  await page.goto('/stories/earth.html#why-seasons-happen');
  const figure = page.locator('#why-seasons-happen figure[data-seasons]');
  await expect(figure.locator('svg')).toBeVisible();
  await expect(figure.locator('.trap-readout')).toHaveText('On 21 June at 45° N the noon Sun stands 68° high, with 15 h 26 min of daylight.');
  await expect(figure.getByRole('slider')).toHaveCount(0);
});

// RFC 0011 stage 2: chapter 7 of the Earth story lets the reader move the Moon round its month.
test('the tides figure follows the Moon through its month @REQ STORY-011', async ({ page }) => {
  await page.goto('/stories/earth.html#the-pull-of-the-moon');
  const figure = page.locator('#the-pull-of-the-moon figure[data-tides]');
  const days = figure.getByRole('slider', { name: 'Days after new Moon' });
  const readout = figure.locator('.trap-readout');
  await expect(days).toBeVisible();
  await expect(readout).toHaveText('Day 0 after new Moon (new Moon): the tidal range is 1.46 times the Moon’s tide alone, a spring tide.');
  const oceanAtNew = await figure.locator('.t-ocean').getAttribute('d');

  await days.fill('7');
  await expect(readout).toHaveText(/^Day 7 after new Moon \(first quarter\): .* a neap tide\.$/);
  expect(await figure.locator('.t-ocean').getAttribute('d')).not.toBe(oceanAtNew);
  await expect(days).toHaveAttribute('aria-valuetext', 'day 7, first quarter');

  await days.fill('15');
  await expect(readout).toHaveText(/full Moon.*a spring tide/);
  expect(await figure.locator('svg').innerHTML()).not.toContain('NaN');
  await days.focus();
  await page.keyboard.press('ArrowRight');
  await expect(days).toHaveValue('16');
});

test('without its script the tides figure shows new Moon and no controls @REQ STORY-011 @REQ STORY-003', async ({ page }) => {
  await page.route('**/stories/tides.js', route => route.abort());
  await page.goto('/stories/earth.html#the-pull-of-the-moon');
  const figure = page.locator('#the-pull-of-the-moon figure[data-tides]');
  await expect(figure.locator('svg')).toBeVisible();
  await expect(figure.locator('.trap-readout')).toHaveText(/^Day 0 after new Moon \(new Moon\)/);
  await expect(figure.getByRole('slider')).toHaveCount(0);
});

// RFC 0011 stage 2: chapter 9 of the Earth story lets the reader move the earthquake round the globe.
test('the seismic figure turns the shadow zones with the earthquake @REQ STORY-011', async ({ page }) => {
  await page.goto('/stories/earth.html#listening-to-the-inside');
  const figure = page.locator('#listening-to-the-inside figure[data-seismic]');
  const quake = figure.getByRole('slider', { name: 'Earthquake position' });
  const readout = figure.locator('.trap-readout');
  await expect(quake).toBeVisible();
  await expect(readout).toHaveText(/^With the earthquake at 0°, seismograph A \(50° away\) records P and S waves; B \(130° away\) records no direct P or S waves/);
  const shadowAt0 = await figure.locator('.q-sshadow').getAttribute('d');

  await quake.fill('90');
  await expect(readout).toHaveText(/C \(160° away\) records P waves through the core but no S waves\.$/);
  await expect(figure.locator('.q-station[data-station="C"]')).toHaveAttribute('data-kind', 'p');
  expect(await figure.locator('.q-sshadow').getAttribute('d')).not.toBe(shadowAt0);
  await expect(quake).toHaveAttribute('aria-valuetext', '90 degrees');
  expect(await figure.locator('svg').innerHTML()).not.toContain('NaN');

  await quake.focus();
  await page.keyboard.press('ArrowRight');
  await expect(quake).toHaveValue('95');
});

test('without its script the seismic figure shows the earthquake at 0° and no controls @REQ STORY-011 @REQ STORY-003', async ({ page }) => {
  await page.route('**/stories/seismic.js', route => route.abort());
  await page.goto('/stories/earth.html#listening-to-the-inside');
  const figure = page.locator('#listening-to-the-inside figure[data-seismic]');
  await expect(figure.locator('svg')).toBeVisible();
  await expect(figure.locator('.trap-readout')).toHaveText(/^With the earthquake at 0°/);
  await expect(figure.getByRole('slider')).toHaveCount(0);
});

// RFC 0011 stage 2: chapter 18 of the Earth story lets the reader set reflectivity and greenhouse strength.
test('the heat-balance figure follows reflectivity and greenhouse strength @REQ STORY-011', async ({ page }) => {
  await page.goto('/stories/earth.html#balancing-the-heat');
  const figure = page.locator('#balancing-the-heat figure[data-heat]');
  const albedo = figure.getByRole('slider', { name: 'Reflectivity (albedo)' });
  const epsilon = figure.getByRole('slider', { name: 'Greenhouse strength' });
  const readout = figure.locator('.trap-readout');
  await expect(albedo).toBeVisible();
  await expect(readout).toHaveText('Reflecting 30% of sunlight, Earth absorbs 238 W/m² averaged over the globe; with a greenhouse strength of 0.78 the surface averages about 15 °C.');
  const mercuryToday = await figure.locator('.h-mercury').getAttribute('y');

  await epsilon.fill('0');
  await expect(readout).toHaveText(/with no greenhouse the surface averages about −19 °C\.$/);
  await expect(epsilon).toHaveAttribute('aria-valuetext', 'no greenhouse');
  expect(await figure.locator('.h-mercury').getAttribute('y')).not.toBe(mercuryToday);

  await albedo.fill('0.5');
  await expect(readout).toHaveText(/^Reflecting 50% of sunlight, Earth absorbs 170 W\/m²/);
  await expect(albedo).toHaveAttribute('aria-valuetext', '50% of sunlight reflected');
  expect(await figure.locator('svg').innerHTML()).not.toContain('NaN');

  await epsilon.focus();
  await page.keyboard.press('ArrowRight');
  await expect(epsilon).toHaveValue('0.01');
});

test('without its script the heat-balance figure shows today and no controls @REQ STORY-011 @REQ STORY-003', async ({ page }) => {
  await page.route('**/stories/climate.js', route => route.abort());
  await page.goto('/stories/earth.html#balancing-the-heat');
  const figure = page.locator('#balancing-the-heat figure[data-heat]');
  await expect(figure.locator('svg')).toBeVisible();
  await expect(figure.locator('.trap-readout')).toHaveText(/about 15 °C\.$/);
  await expect(figure.getByRole('slider')).toHaveCount(0);
});

// RFC 0011 stage 2: chapter 12 of the Earth story puts Earth's history on one day.
test('the deep-time clock follows the chosen moment @REQ STORY-011', async ({ page }) => {
  await page.goto('/stories/earth.html#a-young-violent-world');
  const figure = page.locator('#a-young-violent-world figure[data-deep-time]');
  const moment = figure.getByRole('slider', { name: 'Moment in Earth’s history' });
  const readout = figure.locator('.trap-readout');
  await expect(moment).toBeVisible();
  await expect(readout).toHaveText('4.4 billion years ago is 01:02 on Earth’s 24-hour day. Nearest marked moment: the oldest zircons, about 4.4 billion years ago, at 01:02.');
  const handAtStart = await figure.locator('.d-hand').getAttribute('x2');

  await moment.fill('2.2');
  await expect(readout).toHaveText(/^2\.4 billion years ago is 11:28 .* the Great Oxidation/);
  await expect(moment).toHaveAttribute('aria-valuetext', '2.4 billion years ago');
  expect(await figure.locator('.d-hand').getAttribute('x2')).not.toBe(handAtStart);

  await moment.fill('4.6');
  await expect(readout).toHaveText(/^Today is 24:00 .* our species, about 300,000 years ago, at 23:59:54\.$/);
  await expect(moment).toHaveAttribute('aria-valuetext', 'today');
  expect(await figure.locator('svg').innerHTML()).not.toContain('NaN');

  await moment.focus();
  await page.keyboard.press('ArrowLeft');
  await expect(moment).toHaveAttribute('aria-valuetext', '10 million years ago');
});

test('without its script the deep-time clock shows the oldest zircons and no controls @REQ STORY-011 @REQ STORY-003', async ({ page }) => {
  await page.route('**/stories/deep-time.js', route => route.abort());
  await page.goto('/stories/earth.html#a-young-violent-world');
  const figure = page.locator('#a-young-violent-world figure[data-deep-time]');
  await expect(figure.locator('svg')).toBeVisible();
  await expect(figure.locator('.trap-readout')).toHaveText(/^4\.4 billion years ago is 01:02/);
  await expect(figure.getByRole('slider')).toHaveCount(0);
});

// RFC 0011 stage 2: chapter 13 of the Earth story walks through the cited oxygen record.
test('the oxygen cursor selects the same age on both records @REQ STORY-011', async ({ page }) => {
  await page.goto('/stories/earth.html#the-air-fills-with-oxygen');
  const figure = page.locator('figure[data-oxygen]');
  const time = figure.getByRole('slider', { name: 'Selected time' });
  const chart = figure.getByRole('img', { name: 'Atmospheric oxygen and banded iron through time' });
  const marker = chart.locator('.o-marker');
  const current = figure.locator('dl [aria-current="true"]');
  const readout = figure.locator('.trap-readout');
  await expect(marker).toHaveAttribute('transform', 'translate(218 0)');
  await expect(current).toContainText('After the Great Oxidation');
  await expect(readout).toContainText('between about 0.1% and 10%');

  await time.focus();
  await time.press('Home');
  await expect(marker).toHaveAttribute('transform', 'translate(56 0)');
  await expect(time).toHaveAttribute('aria-valuetext', '4 billion years ago');
  await expect(current).toContainText('Before the Great Oxidation');

  await time.fill('1');
  await expect(readout).toContainText('less than 0.001%');
  await expect(chart).toHaveAccessibleDescription(/3 billion years ago.*Banded iron deposits date to this interval/);

  // Crossing the younger iron window changes the rock record within the same oxygen band.
  await time.fill('3.4');
  await expect(readout).toContainText('Banded iron deposits date to this interval');
  await time.press('ArrowRight');
  await expect(time).toHaveAttribute('aria-valuetext', '590 million years ago');
  await expect(readout).toContainText('outside the two marked iron intervals');
  await expect(current).toContainText('After the Great Oxidation');

  await time.fill('3.46');
  await expect(current).toContainText('The last 540 million years');
  await time.press('End');
  await expect(marker).toHaveAttribute('transform', 'translate(380 0)');
  await expect(time).toHaveAttribute('aria-valuetext', 'today');
  await expect(readout).toContainText('Today oxygen makes up 21% of the air.');
});

test('the oxygen cursor meets the drawn iron-window edges on a phone @REQ STORY-011', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/stories/earth.html#the-air-fills-with-oxygen');
  const figure = page.locator('figure[data-oxygen]');
  const time = figure.getByRole('slider', { name: 'Selected time' });
  const marker = figure.locator('.o-marker');
  const windows = await figure.locator('.iron-windows rect').evaluateAll(rects =>
    rects.flatMap(rect => [rect.x.baseVal.value, rect.x.baseVal.value + rect.width.baseVal.value]));
  // Slider values count forward from 4 billion years ago.
  const stops = ['0.2', '2.2', '3.2', '3.4'];
  expect(windows).toHaveLength(stops.length);
  for (const [i, stop] of stops.entries()) {
    await time.fill(stop);
    const x = await marker.evaluate(g => g.transform.baseVal.getItem(0).matrix.e);
    expect(x).toBeCloseTo(windows[i], 1);
    await expect(figure.locator('.trap-readout')).toContainText('Banded iron deposits date to this interval');
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test('the oxygen chart keeps its labels inside the SVG on phones @REQ STORY-011', async ({ page }) => {
  await page.goto('/stories/earth.html#the-air-fills-with-oxygen');
  const chart = page.getByRole('img', { name: 'Atmospheric oxygen and banded iron through time' });
  await page.evaluate(() => document.fonts.ready);
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 844 });
    const labelsAtEdge = await chart.evaluate(svg => {
      const bounds = svg.getBoundingClientRect();
      return [...svg.querySelectorAll('text')].filter(label => {
        const rect = label.getBoundingClientRect();
        return rect.left < bounds.left + 2 || rect.right > bounds.right - 2;
      }).map(label => label.textContent);
    });
    expect(labelsAtEdge, `SVG labels need at least 2 px of clearance at ${width} px`).toEqual([]);
  }
});

test('without its script the oxygen figure shows the same two-billion-year selection @REQ STORY-011 @REQ STORY-003', async ({ page }) => {
  await page.route('**/stories/oxygen.js', route => route.abort());
  await page.goto('/stories/earth.html#the-air-fills-with-oxygen');
  const figure = page.locator('figure[data-oxygen]');
  await expect(figure.getByRole('img')).toBeVisible();
  await expect(figure.locator('.o-marker')).toHaveAttribute('transform', 'translate(218 0)');
  await expect(figure.locator('[aria-current="true"]')).toContainText('After the Great Oxidation');
  await expect(figure.getByRole('img')).toHaveAccessibleDescription(/2 billion years ago.*0\.1% and 10%/);
  await expect(figure.getByRole('slider')).toHaveCount(0);
});

// Chapter 14 pairs a prescribed ice edge with the global energy balance.
test('the ice-albedo globe and curve follow the same edge @REQ STORY-011', async ({ page }) => {
  await page.goto('/stories/earth.html#snowball-earth');
  const figure = page.locator('figure[data-ice]');
  const edge = figure.getByRole('slider', { name: 'How far the ice has spread' });
  const globe = figure.getByRole('img', { name: 'Polar ice seen from the equator' });
  const chart = figure.getByRole('img', { name: 'Temperature by ice-edge latitude' });
  await expect(globe).toHaveAccessibleDescription(/60° north and south, covering 13%/);
  await expect(chart).toHaveAccessibleDescription(/reflects 34%.*absorbs 66%.*10\.7 °C/);
  await edge.focus();
  await edge.press('Home');
  await expect(globe.locator('.i-north')).toHaveAttribute('height', '0');
  await expect(chart.locator('.i-dot')).toHaveAttribute('cx', '40');
  await expect(edge).toHaveAttribute('aria-valuetext', 'no ice');
  await edge.press('ArrowRight');
  await expect(globe).toHaveAccessibleDescription(/89° north and south, covering less than 1%/);
  await edge.fill('56');
  await expect(figure.locator('.i-temp')).toHaveText('0.2 °C');
  await edge.press('ArrowRight');
  await expect(edge).toHaveAttribute('aria-valuetext', 'ice reaches 33 degrees north and south');
  await expect(figure.locator('.i-temp')).toHaveText('−0.3 °C');
  await edge.fill('60');
  await expect(globe).toHaveAccessibleDescription(/30° north and south, covering 50%/);
  await expect(chart).toHaveAccessibleDescription(/reflects 45%.*−1\.9 °C/);
  await edge.press('End');
  await expect(globe.locator('.i-south')).toHaveAttribute('y', '101');
  await expect(chart.locator('.i-dot')).toHaveAttribute('cx', '330');
  await expect(figure.locator('.trap-readout')).toContainText('absorbs 40%');
});

test('the ice-albedo plot and controls fit on a narrow screen @REQ STORY-011 @REQ STORY-003', async ({ page }) => {
  await page.goto('/stories/earth.html#snowball-earth');
  const figure = page.locator('figure[data-ice]');
  const edge = figure.getByRole('slider');
  await figure.locator('summary').click();
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    const clipped = await figure.locator('svg').evaluateAll(svgs => svgs.flatMap(svg => {
      const bounds = svg.getBoundingClientRect();
      return [...svg.querySelectorAll('text')].filter(text => {
        const box = text.getBoundingClientRect();
        return box.left < bounds.left || box.right > bounds.right || box.top < bounds.top || box.bottom > bounds.bottom;
      }).map(text => text.textContent);
    }));
    expect(clipped, `Labels outside the diagram at ${width}px`).toEqual([]);
    const track = await edge.boundingBox();
    expect(track.height).toBeGreaterThanOrEqual(44);
    for (const value of [0, 30, 90]) {
      await edge.fill(String(value));
      const dot = await figure.locator('.i-dot').boundingBox();
      const thumbX = track.x + 9 + (track.width - 18) * value / 90;
      expect(Math.abs(dot.x + dot.width / 2 - thumbX)).toBeLessThan(1);
    }
  }
});

test('the ice-albedo figure retains its selected geometry without JavaScript @REQ STORY-011 @REQ STORY-003', async ({ page }) => {
  await page.route('**/stories/ice-albedo.js', route => route.abort());
  await page.goto('/stories/earth.html#snowball-earth');
  const figure = page.locator('figure[data-ice]');
  await expect(figure.getByRole('img', { name: 'Polar ice seen from the equator' })).toHaveAccessibleDescription(/60° north and south, covering 13%/);
  await expect(figure.getByRole('img', { name: 'Temperature by ice-edge latitude' })).toHaveAccessibleDescription(/10\.7 °C/);
  await expect(figure.locator('.i-dot')).toHaveAttribute('cx', '136.7');
  await expect(figure.getByRole('slider')).toHaveCount(0);
  await figure.locator('summary').click();
  await expect(figure.getByRole('table')).toContainText('−22.7');
});
