import { test, expect } from '../support/fixtures.js';

const worlds = { earth: 12, sun: 8, mercury: 8, venus: 8 };
const readingSelector = '[data-lab-readout], .trap-readout, [role="status"], p[aria-live]';

for (const [world, count] of Object.entries(worlds)) {
  test(`${world} diagrams respond to keyboard exploration at the foot of their chapters @REQ STORY-012`, async ({ page }) => {
    test.setTimeout(90_000);
    const path = `/stories/${world}.html`;
    await page.goto(path);
    const ids = await page.locator('.scene:has(> .evidence)').evaluateAll(scenes => scenes.map(s => s.id));
    expect(ids).toHaveLength(count);
    for (const id of ids) {
      await page.goto(path + '#' + id);
      const scene = page.locator('.scene:visible');
      await expect(scene).toHaveAttribute('id', id);
      const figure = scene.locator(':scope > .evidence:last-child');
      await expect(figure, id).toHaveCount(1);
      // Opening chapters reserve an extra grid row for the world portrait.
      // DOM order alone cannot detect a diagram drawn on top of the photograph.
      const gap = await figure.evaluate(f => f.getBoundingClientRect().top - Math.max(
        ...[...f.parentElement.children].filter(el => el !== f).map(el => el.getBoundingClientRect().bottom)));
      expect(gap, id + ' below the photograph and copy').toBeGreaterThanOrEqual(-1);

      const readout = figure.locator(readingSelector).first();
      await expect(readout, id).toBeVisible();
      const original = await readout.innerText();
      const art = figure.locator('svg');
      const before = await art.evaluateAll(drawings => drawings.map(svg => svg.innerHTML).join(''));
      const choices = figure.locator('[data-lab-choice]');
      if (await choices.count()) {
        const frames = figure.locator('[data-lab-frame]');
        const texts = new Set([original]);
        for (let i = 1; i < await choices.count(); i++) {
          await choices.nth(i).press('Space');
          await expect(choices.nth(i)).toHaveAttribute('aria-pressed', 'true');
          await expect(figure.locator('[data-lab-choice][aria-pressed="true"]')).toHaveCount(1);
          await expect(frames.nth(i)).toBeVisible();
          await expect(frames.nth(i - 1)).toBeHidden();
          texts.add(await readout.innerText());
        }
        expect(texts.size, id + ' explains each observation').toBe(await choices.count());
        await choices.first().press('Enter');
        await expect(readout).toHaveText(original);
      } else {
        const slider = figure.getByRole('slider').first();
        await expect(slider, id).toHaveAccessibleName(/\S/);
        const atMin = await slider.evaluate(input => input.valueAsNumber === Number(input.min));
        await slider.press(atMin ? 'End' : 'Home');
        await expect(readout, id).not.toHaveText(original);
        expect(await art.evaluateAll(drawings => drawings.map(svg => svg.innerHTML).join('')), id).not.toBe(before);
      }
    }
  });
}

test.describe('static chapter diagrams', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 700 } });
  for (const [world, count] of Object.entries(worlds)) {
    test(`${world} shows readable drawings before enhancement @REQ STORY-013`, async ({ page }) => {
      await page.goto(`/stories/${world}.html`);
      const figures = page.locator('.scene > .evidence');
      await expect(figures).toHaveCount(count);
      for (const figure of await figures.all()) {
        const chart = figure.getByRole('img').first();
        await expect(chart).toBeVisible();
        await expect(chart).toHaveAccessibleName(/\S/);
        await expect(figure.locator(readingSelector).first()).toHaveText(/\S/);
        await expect(figure.getByRole('slider')).toHaveCount(0);
        await expect(figure.locator('[data-lab-choice]:visible')).toHaveCount(0);
        const clipped = await figure.locator('svg').evaluateAll(drawings => drawings.flatMap(svg => {
          const area = svg.getBoundingClientRect();
          if (!area.width) return [];
          return [...svg.querySelectorAll('text')].filter(text => {
            if (text.closest('[hidden]')) return false;
            const box = text.getBoundingClientRect();
            return box.width && (box.left < area.left - 1 || box.right > area.right + 1 ||
              box.top < area.top - 1 || box.bottom > area.bottom + 1);
          }).map(text => text.textContent);
        }));
        expect(clipped).toEqual([]);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    });
  }
});
