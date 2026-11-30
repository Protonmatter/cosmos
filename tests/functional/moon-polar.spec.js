import { test, expect } from '../support/fixtures.js';

test.describe('Shackleton map comparison without scripting', () => {
  test.use({ javaScriptEnabled: false });

  for (const width of [390, 1440]) {
    test(`the keyboard changes the Clementine footprint at ${width}px @REQ STORY-015`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/stories/moon.html#a-crater-that-keeps-its-night');
      const figure = page.locator('.polar-comparison');
      const match = figure.getByRole('radio', { name: /Match LROC/ });
      const region = figure.getByRole('radio', { name: /Wider region/ });
      const detail = figure.locator('.polar-map.polar-detail');
      const wider = figure.locator('.polar-map.polar-region');
      const frequency = figure.locator('img[src$="moon-lroc-illumination-88s.jpg"]');

      await expect(match).toBeChecked();
      await expect(detail).toBeVisible();
      await expect(wider).toBeHidden();
      await expect(figure.getByText('Share of observations in sunlight')).toBeVisible();

      for (const image of [frequency, detail.locator('img')]) {
        await image.scrollIntoViewIfNeeded();
        await image.evaluate(img => img.decode());
      }
      const first = await detail.boundingBox();
      const second = await frequency.boundingBox();
      if (width === 390) {
        expect(second.y).toBeGreaterThanOrEqual(first.y + first.height);
      } else {
        expect(second.x).toBeGreaterThanOrEqual(first.x + first.width);
      }

      await match.press('ArrowRight');
      await expect(region).toBeChecked();
      await expect(wider).toBeVisible();
      await expect(detail).toBeHidden();
      await expect(figure.getByText('LROC field of view')).toBeVisible();
      await wider.locator('img').scrollIntoViewIfNeeded();
      await wider.locator('img').evaluate(img => img.decode());
      await expect(frequency).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);

      await page.emulateMedia({ media: 'print' });
      await expect(detail).toBeVisible();
      await expect(wider).toBeHidden();
    });
  }
});
