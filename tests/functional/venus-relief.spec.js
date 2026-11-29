import { expect, test } from '../support/fixtures.js';

test('vertical exaggeration preserves the width and physical relief of Maat Mons @REQ STORY-012', async ({ page }) => {
  await page.goto('/stories/venus.html#standing-above-maat-mons');
  const figure = page.locator('[data-venus-relief]');
  const slider = figure.getByRole('slider', { name: 'Vertical exaggeration' });
  const section = figure.locator('[data-relief-profile]');
  const size = () => section.evaluate(node => {
    // Map the profile's endpoints to screen coordinates. A painted bounding
    // box also includes the outline, which intentionally stays one stroke wide.
    const bounds = node.querySelector('path').getBBox();
    const transform = node.getScreenCTM();
    const start = new DOMPoint(bounds.x, bounds.y).matrixTransform(transform);
    const end = new DOMPoint(bounds.x + bounds.width, bounds.y + bounds.height).matrixTransform(transform);
    return { height: Math.abs(end.y - start.y), width: Math.abs(end.x - start.x) };
  });
  await slider.press('Home');
  const unscaled = await size();
  await slider.press('ArrowRight');
  expect((await size()).height / unscaled.height).toBeCloseTo(1.5, 2);
  await expect(figure.locator('[data-lab-readout]')).toContainText('7.5 km horizontally');
  await slider.press('End');
  const exaggerated = await size();
  expect(exaggerated.width).toBeCloseTo(unscaled.width, 2);
  expect(exaggerated.height / unscaled.height).toBeCloseTo(10, 2);
  await expect(slider).toHaveAttribute('aria-valuetext', '10 times');
});
