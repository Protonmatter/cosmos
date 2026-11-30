import { expect, test } from '../support/fixtures.js';

const chapter = '/stories/moon.html#counting-scars';
// The inspector deliberately returns keyboard focus to the plate. Exclude its
// focus ring and "Inspect" hint when comparing the photograph itself.
const photoScreenshot = { style: '.plate:focus-visible { outline: none !important } .plate::after { display: none !important }' };

// Measure in image space so a centered fit, an enlarged image, and a scrolled
// crop must all place the same source coordinates over the same lunar terrain.
async function expectRegistered(frame) {
  const errors = await frame.evaluate(node => {
    const bounds = node.querySelector('img').getBoundingClientRect();
    const svg = node.querySelector('svg');
    const matrix = svg.getScreenCTM();
    return [[0, 0], [508, 290], [537, 456], [1080, 720]].map(([x, y]) => {
      const mark = new DOMPoint(x, y).matrixTransform(matrix);
      return Math.hypot(mark.x - (bounds.x + bounds.width * x / 1080),
        mark.y - (bounds.y + bounds.height * y / 720));
    });
  });
  for (const error of errors) expect(error).toBeLessThan(1);
}

// Compare the browser's painted pixels with the clean exposure. A visible SVG
// with missing strokes, misplaced paths, or an inferred line across the crater
// must fail even if its bounding box is perfectly registered.
async function measureInk(page, clean, traced) {
  return page.evaluate(async ([before, after]) => {
    async function pixels(base64) {
      const image = new Image();
      image.src = 'data:image/png;base64,' + base64;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = image.width;
      canvas.height = image.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(image, 0, 0);
      return ctx.getImageData(0, 0, canvas.width, canvas.height);
    }
    const [old, current] = await Promise.all([pixels(before), pixels(after)]);
    const ink = { crater: 0, above: 0, below: 0, gap: 0, elsewhere: 0 };
    let totalDifference = 0;
    for (let i = 0; i < current.data.length; i += 4) {
      const r = current.data[i], g = current.data[i + 1], b = current.data[i + 2];
      const delta = Math.max(Math.abs(r - old.data[i]), Math.abs(g - old.data[i + 1]), Math.abs(b - old.data[i + 2]));
      totalDifference += delta;
      if (delta < 36) continue;
      const x = (i / 4 % current.width) * 1080 / current.width;
      const y = Math.floor(i / 4 / current.width) * 720 / current.height;
      if (r - b > 65 && r > g) {
        if (x >= 418 && x <= 585 && y >= 280 && y <= 452) ink.crater++;
        else ink.elsewhere++;
      } else if (b - r > 35 && g - r > 30) {
        if (x >= 505 && x <= 541 && y >= 173 && y <= 261) ink.above++;
        else if (x >= 527 && x <= 585 && y >= 446 && y <= 536) ink.below++;
        else if (y > 265 && y < 443) ink.gap++;
        else ink.elsewhere++;
      }
    }
    return { ...ink, meanDifference: totalDifference / (current.width * current.height) };
  }, [clean.toString('base64'), traced.toString('base64')]);
}

for (const width of [390, 1440]) {
  test('photographic rim traces stay registered at ' + width + 'px @REQ STORY-014', async ({ page, observed }, testInfo) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await page.goto(chapter);
    const figure = page.locator('[data-rim-photo]');
    const plate = figure.locator('.plate');
    const frame = plate.locator('.rim-frame');
    const toggle = figure.getByRole('button', { name: 'Trace the rims' });
    await expect(figure).toBeVisible();
    await frame.locator('img').evaluate(img => img.decode());
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await expect(frame.locator('svg')).toBeHidden();
    await expect(figure.locator('.rim-reading p')).toBeHidden();
    const clean = await frame.screenshot(photoScreenshot);
    await testInfo.attach('Original photograph', { body: clean, contentType: 'image/png' });

    await toggle.press('Space');
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await expect(figure.locator('.rim-reading p')).toBeVisible();
    await expectRegistered(frame);
    const ink = await measureInk(page, clean, await frame.screenshot(photoScreenshot));
    expect(ink.crater).toBeGreaterThan(50);
    expect(ink.above).toBeGreaterThan(8);
    expect(ink.below).toBeGreaterThan(8);
    expect(ink.gap).toBe(0);
    expect(ink.elsewhere).toBe(0);
    await testInfo.attach('Traced photograph and legend', { body: await figure.screenshot(), contentType: 'image/png' });
    const fits = await figure.locator('.rim-controls').evaluate(node =>
      [...node.children].every(child => {
        const box = child.getBoundingClientRect();
        return box.left >= 0 && box.right <= document.documentElement.clientWidth + 1;
      }));
    expect(fits).toBe(true);

    await plate.press('Enter');
    const dialog = page.getByRole('dialog');
    const enlarged = dialog.locator('.rim-frame');
    const image = enlarged.locator('img');
    await image.evaluate(img => img.decode());
    const viewerToggle = dialog.getByRole('button', { name: 'Trace the rims' });
    await expect(viewerToggle).toHaveAttribute('aria-pressed', 'true');
    await expectRegistered(enlarged);
    const fittedWidth = (await image.boundingBox()).width;
    await dialog.getByRole('button', { name: 'Native pixels' }).press('Enter');
    const nativeWidth = (await image.boundingBox()).width;
    expect(nativeWidth).toBeGreaterThan(fittedWidth);
    await dialog.getByRole('button', { name: 'Zoom in' }).press('Enter');
    expect((await image.boundingBox()).width).toBeGreaterThan(nativeWidth);
    await dialog.locator('.viewport').evaluate(port => port.scrollTo(port.scrollWidth * .35, port.scrollHeight * .3));
    expect(await dialog.locator('.viewport').evaluate(port => port.scrollLeft)).toBeGreaterThan(0);
    await expectRegistered(enlarged);
    await dialog.getByRole('button', { name: 'Fit', exact: true }).press('Enter');
    expect((await image.boundingBox()).width).toBeCloseTo(fittedWidth, 1);
    await expectRegistered(enlarged);
    await testInfo.attach('Inspector at fit', { body: await dialog.screenshot(), contentType: 'image/png' });
    await viewerToggle.press('Space');
    await expect(enlarged.locator('svg')).toBeHidden();
    await page.keyboard.press('Escape');
    await expect(plate).toBeFocused();
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    const restored = await measureInk(page, clean, await frame.screenshot(photoScreenshot));
    expect(restored.crater + restored.above + restored.below + restored.gap).toBe(0);
    expect(restored.meanDifference).toBeLessThan(2);

    // The viewer is shared with other chapters. An ordinary photograph must
    // open with its normal controls and without the preceding crater drawing.
    await page.locator('.outline a').first().click();
    const ordinaryPlate = page.locator('#the-dark-patches-have-a-history .plate');
    await expect(ordinaryPlate).toBeVisible();
    await ordinaryPlate.press('Enter');
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('.rim-traces, .rim-controls')).toHaveCount(0);
    expect(observed.pageErrors).toEqual([]);
  });
}

test.describe('photographic evidence without script', () => {
  test.use({ javaScriptEnabled: false });
  test('explains the order of the impacts alongside the clean exposure @REQ STORY-014', async ({ page }) => {
    await page.goto(chapter);
    const scene = page.locator('#counting-scars');
    await expect(scene.getByRole('heading')).toHaveText('Which rim came first?');
    await expect(scene.locator('.copy')).toContainText('which rim is interrupted?');
    await expect(scene.locator('img')).toBeVisible();
    await expect(scene.locator('.rim-traces, .rim-controls').filter({ visible: true })).toHaveCount(0);
    await scene.locator('.rim-reading summary').press('Enter');
    await expect(scene.locator('.rim-reading p')).toBeVisible();
    await expect(scene.locator('.rim-reading p')).toContainText('Hertzsprung formed first');
    await expect(scene.getByText('Compare the exposure histories of surfaces.')).toBeVisible();
    await expect(scene.getByRole('link', { name: /Basin context/ })).toBeVisible();
  });
});

// Codex review on #40: the inspector's focus trap must include the cloned disclosure.
test('the rim evidence disclosure is a focus stop inside the inspector @REQ STORY-014', async ({ page }) => {
  await page.goto(chapter);
  await page.locator('#counting-scars .plate').press('Enter');
  const dialog = page.locator('dialog');
  await expect(dialog).toBeVisible();
  const summary = dialog.locator('.rim-reading summary');
  await expect(summary).toHaveCount(1);
  const reached = [];
  for (let i = 0; i < 20; i++) {
    await page.keyboard.press('Tab');
    reached.push(await page.evaluate(() => {
      const el = document.activeElement;
      return { inDialog: !!el.closest('dialog'), summary: el.matches('dialog .rim-reading summary') };
    }));
  }
  expect(reached.every(stop => stop.inDialog)).toBe(true);
  expect(reached.some(stop => stop.summary)).toBe(true);
  await summary.focus();
  await page.keyboard.press('Enter');
  await expect(dialog.locator('.rim-reading p')).toBeVisible();
});
