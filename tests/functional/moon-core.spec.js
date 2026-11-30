import { test, expect } from '../support/fixtures.js';

test.describe('Apollo 17 core scan without scripting', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });

  test('the transverse slice preserves the source pixels and scale bar @REQ STORY-015', async ({ page }) => {
    await page.goto('/stories/moon.html#what-an-old-surface-keeps');
    const figure = page.locator('.moon-core');
    const tube = figure.getByRole('radio', { name: 'Whole tube' });
    const slice = figure.getByRole('radio', { name: 'Cross-section' });
    const fullImage = figure.locator('img.core-whole');
    const crop = figure.locator('svg.core-slice');

    await expect(tube).toBeChecked();
    await fullImage.scrollIntoViewIfNeeded();
    await fullImage.evaluate(img => img.decode());
    expect(await fullImage.evaluate(img => [img.naturalWidth, img.naturalHeight])).toEqual([606, 557]);
    await tube.press('ArrowRight');
    await expect(slice).toBeChecked();
    await expect(fullImage).toBeHidden();
    await expect(crop).toBeVisible();
    await expect(crop).toHaveAttribute('viewBox', '235 118 355 372');
    const bounds = await crop.boundingBox();
    expect(Math.abs(bounds.width - bounds.height * 355 / 372)).toBeLessThan(1);
    await expect(crop.locator('image')).toHaveAttribute('href', await fullImage.getAttribute('src'));
    await expect(figure.getByText(/Compare its width with the 1 cm bar/)).toBeVisible();

    await figure.locator('summary').press('Enter');
    await expect(figure.getByText(/which fragments touched/)).toBeVisible();
    await page.emulateMedia({ media: 'print' });
    await expect(fullImage).toBeVisible();
    await expect(crop).toBeHidden();
  });
});
