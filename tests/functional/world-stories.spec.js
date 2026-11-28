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
