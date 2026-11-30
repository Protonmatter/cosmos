import { test, expect } from '../support/fixtures.js';

test('printing waits for unvisited plates and native print has a photo while they load @REQ STORY-005', async ({ page }) => {
  await page.goto('/stories/saturn.html');
  const photos = page.locator('.scene .plate img');
  await photos.first().evaluate(img => img.decode());
  const unvisited = page.locator('.scene .plate img[src*="daphnis-keeler-waves"]');
  await expect(unvisited).toHaveAttribute('loading', 'lazy');
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  await page.route('**/daphnis-keeler-waves-*.webp', async route => {
    await gate;
    await route.continue();
  });
  await page.evaluate(() => {
    window.print = () => {
      window.printedPhotos = [...document.querySelectorAll('.scene .plate img')]
        .map(img => img.complete && img.naturalWidth > 0);
    };
  });
  const request = page.waitForRequest('**/daphnis-keeler-waves-*.webp');
  try {
    await page.getByRole('button', { name: 'Print story' }).click();
    await request;
    await expect(unvisited).toHaveAttribute('loading', 'eager');
    expect(await page.evaluate(() => window.printedPhotos)).toBeUndefined();
    await page.emulateMedia({ media: 'print' });
    await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
    await expect(page.locator('.scene:visible')).toHaveCount(8);
    const content = await unvisited.evaluate(img => getComputedStyle(img).content);
    expect(content).toMatch(/^url\("data:image\/webp;base64,/);
    await expect(photos.first()).toHaveClass(/print-ready/);
    await page.emulateMedia({ media: 'screen' });
  } finally {
    release();
  }
  await expect.poll(() => page.evaluate(() => window.printedPhotos)).toEqual(Array(8).fill(true));
  await expect(page.locator('.scene:visible')).toHaveCount(1);
});

const cases = [
  { world: 'mars', width: 1440, height: 900, dpr: 1, bytes: 132_000 },
  { world: 'uranus', width: 390, height: 844, dpr: 2, bytes: 55_000 },
  // Measured size of the active photograph plus about 35% headroom, as for the other entries (docs/editorial/verification.md).
  { world: 'sun', hash: '#the-loops-at-the-limb', width: 390, height: 844, dpr: 3, bytes: 197_000 },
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
      const plateSrc = await plate.evaluate(el => el.currentSrc);
      const expected = [plateSrc];
      // The opening also shows the world's own portrait from the landing row; a chapter link does not.
      const portrait = page.locator('.scene:visible .world img');
      if (await portrait.count()) expected.push(await portrait.evaluate(el => el.currentSrc));
      expect(images.map(response => response.url()).sort()).toEqual([...expected].sort());
      const plateResponse = images.find(response => response.url() === plateSrc);
      expect((await plateResponse.body()).byteLength).toBeLessThanOrEqual(sample.bytes);
    });
  });
}

test('a story whose reader script fails to load still shows every chapter @REQ STORY-003', async ({ page }) => {
  // Chapters wait for reader.js so that no other chapter's photograph is fetched first;
  // the line in the head that hides them must give them back when the script never runs.
  await page.route('**/stories/reader.js', route => route.abort());
  await page.goto('/stories/mars.html');
  await expect(page.locator('.scene:visible')).toHaveCount(8);
  await expect(page.locator('html')).not.toHaveClass(/reading/);
});

test('Saturn readers can locate Enceladus on the mobile photograph @REQ STORY-003', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/stories/saturn.html#another-moon-supplies-a-ring');
  const chapter = page.locator('.scene:visible');
  const plate = chapter.locator('.plate');
  const key = chapter.getByText('Locate Enceladus', { exact: true });
  const markerDisplay = () => plate.evaluate(el => getComputedStyle(el, '::before').display);

  expect(await markerDisplay()).toBe('none');
  await key.focus();
  await page.keyboard.press('Enter');
  await expect(chapter.getByText('The circle marks', { exact: false })).toBeVisible();
  expect(await markerDisplay()).toBe('block');
  await page.keyboard.press('Space');
  expect(await markerDisplay()).toBe('none');
});
