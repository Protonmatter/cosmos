import { test, expect } from '../support/fixtures.js';

const chapter = '/stories/moon.html#why-the-same-face-returns';

test('the two views share one keyboard-controlled orbit position and spin setting @REQ STORY-015', async ({ page }) => {
  await page.goto(chapter);
  const model = page.locator('[data-moon-orbit]');
  const slider = model.getByRole('slider', { name: 'Orbit position' });
  const readout = model.locator('[data-lab-readout]');
  const rim = model.locator('[data-orbit-crater] path').first();
  const centered = await rim.getAttribute('d');
  await slider.press('Home');
  await slider.press('End');
  await expect(readout).toContainText('One full orbit, one full turn.');
  await expect(rim).toHaveAttribute('d', centered);
  await slider.fill('180');
  await expect(model.locator('[data-orbit-body]')).toHaveAttribute('transform', 'translate(-70 0)');
  await expect(model.locator('[data-orbit-heading]')).toHaveAttribute('transform', 'rotate(-180)');
  await expect(readout).toContainText('Half an orbit, half a turn.');
  await model.getByRole('radio', { name: 'No rotation' }).press('Space');
  await expect(slider).toHaveValue('180');
  await expect(model.locator('[data-orbit-heading]')).toHaveAttribute('transform', 'rotate(0)');
  await expect(readout).toContainText('far side, hidden');
  await expect(rim).toHaveAttribute('d', '');
  await slider.fill('90');
  await expect(readout).toContainText('left limb');
  await expect(rim).toHaveAttribute('d', /^M/);
  await slider.press('ArrowRight');
  await expect(readout).toContainText('Only part of the gold rim');
  await slider.fill('270');
  await expect(readout).toContainText('right limb');
  await slider.press('End');
  await expect(readout).toContainText('centered');
  await expect(rim).toHaveAttribute('d', centered);
});

test('reduced motion allows manual control and stops playback when the preference changes @REQ STORY-015', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto(chapter);
  const model = page.locator('[data-moon-orbit]');
  const slider = model.getByRole('slider');
  await expect(slider).toHaveValue('0');
  await model.getByRole('button', { name: 'Play orbit' }).click();
  await expect(slider).not.toHaveValue('0');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(model.locator('[data-orbit-play]')).toBeHidden();
  await slider.press('End');
  await slider.press('ArrowLeft');
  await expect(slider).toHaveValue('359');
});
