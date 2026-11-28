import { test, expect } from '../support/fixtures.js';

const worlds = ['sun', 'mercury', 'venus', 'earth', 'moon', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'];

for (const world of worlds) {
  test(`${world} opens an eight-chapter story from its own portrait @REQ STORY-001 @REQ STORY-005`, async ({ page }) => {
    await page.goto('/');
    await page.locator(`.stage[data-world="${world}"]`).click();
    await expect(page).toHaveURL(new RegExp('/stories/' + world + '\\.html$'));
    await expect(page.locator('.scene')).toHaveCount(8);
    await expect(page.locator('.outline li')).toHaveCount(8);
    await expect(page.locator('.scene:visible .question')).toContainText('?');
    const records = await page.locator('.scene').evaluateAll(scenes => scenes.map(scene => ({
      id: scene.id, words: scene.querySelector('.prose').textContent.split(/\s+/).length,
      source: scene.querySelector('.source a')?.href, caption: scene.querySelector('figcaption')?.textContent,
      image: scene.querySelector('.plate img')?.getAttribute('src'),
      alt: scene.querySelector('.plate img')?.alt, product: scene.querySelector('.product')?.href,
    })));
    expect(new Set(records.map(r => r.id)).size).toBe(8);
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

test.describe('plain HTML reader', () => {
  test.use({ javaScriptEnabled: false });
  test('chapters are readable at narrow and landscape sizes @REQ STORY-003', async ({ page }) => {
    for (const viewport of [{width:320,height:568},{width:844,height:390}]) {
      await page.setViewportSize(viewport);
      await page.goto('/stories/uranus.html');
      await expect(page.locator('.scene:visible')).toHaveCount(8);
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
