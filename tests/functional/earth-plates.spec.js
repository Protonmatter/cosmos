import { test, expect } from '../support/fixtures.js';

test('the youngest milestone is selectable at its exact age @REQ STORY-011', async ({ page }) => {
  await page.goto('/stories/earth.html#a-young-violent-world');
  const figure = page.locator('figure[data-deep-time]');
  const moment = figure.getByRole('slider');
  await figure.getByLabel('Jump to a milestone').selectOption({label: 'Our species'});
  await expect(moment).toHaveValue('4.5997');
  await expect(moment).toHaveAttribute('aria-valuetext', '300,000 years ago');
  await expect(figure.locator('.d-last-point')).toHaveAttribute('visibility', 'visible');
  await expect(figure.locator('.d-time')).toHaveText('23:59:54');
  await moment.press('End');
  await moment.press('ArrowLeft');
  await expect(moment).toHaveAttribute('aria-valuetext', '10 million years ago');
  await expect(figure.locator('.d-last-point')).toHaveAttribute('visibility', 'hidden');
});

test('oxygen selection distinguishes a range, a ceiling and a dated iron deposit @REQ STORY-011', async ({ page }) => {
  await page.goto('/stories/earth.html#the-air-fills-with-oxygen');
  const figure = page.locator('figure[data-oxygen]');
  const time = figure.getByRole('slider');
  await expect(figure.locator('.o-interval')).toHaveAttribute('d', /V118/);
  await expect(figure.locator('.o-iron')).toHaveAttribute('visibility', 'visible');
  await time.press('Home');
  await expect(figure.locator('.o-interval')).toHaveAttribute('d', /164v12/);
  await expect(figure.locator('.o-iron')).toHaveAttribute('visibility', 'hidden');
  await time.fill('3.7');
  await expect(figure.locator('.o-interval')).toHaveAttribute('d', '');
  await time.press('End');
  await expect(figure.locator('.o-interval')).toHaveAttribute('d', /49H4/);
});
