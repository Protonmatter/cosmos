import { test, expect } from '../support/fixtures.js';

const cases = [
  { world: 'mars', width: 1440, height: 900, dpr: 1, bytes: 132_000 },
  { world: 'uranus', width: 390, height: 844, dpr: 2, bytes: 16_000 },
  { world: 'sun', hash: '#the-loops-at-the-limb', width: 390, height: 844, dpr: 3, bytes: 128_000 },
];

for (const sample of cases) {
  test.describe(`${sample.world} cold entry at DPR ${sample.dpr}`, () => {
    test.use({ viewport: { width: sample.width, height: sample.height }, deviceScaleFactor: sample.dpr });
    test('loads only its active plate within the raster budget @REQ STORY-005', async ({ page }) => {
      const images = [];
      page.on('response', response => {
        if (response.request().resourceType() === 'image') images.push(response);
      });
      await page.goto('/stories/' + sample.world + '.html' + (sample.hash || ''));
      const plate = page.locator('.scene:visible .plate img');
      await plate.evaluate(el => el.decode());
      await page.waitForLoadState('networkidle');
      expect(images.map(response => response.url())).toEqual([await plate.evaluate(el => el.currentSrc)]);
      expect((await images[0].body()).byteLength).toBeLessThanOrEqual(sample.bytes);
    });
  });
}
