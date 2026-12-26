// The heatmap's fill animation (DESIGN.md) never leaves a cell's text unreadable on the way.
import { expect, test } from '@playwright/test';

for (const colorScheme of ['light', 'dark'] as const) {
  test(`cell text stays readable while the ${colorScheme} grid fills in`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto('./');
    await page.getByRole('button', { name: 'Try sample data' }).click();
    await expect(page.getByRole('list', { name: 'Summary' })).toBeVisible();

    const worst = await page.evaluate(() => {
      const luminance = (colour: string) => {
        const [r = 0, g = 0, b = 0] = (colour.match(/[\d.]+/g) ?? []).map((part) => {
          const value = Number(part) / 255;
          return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      const contrast = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      const animations = document.getAnimations();
      for (const animation of animations) animation.pause();
      const end = Math.max(...animations.map((a) => Number(a.effect?.getComputedTiming().endTime)));
      let lowest = Number.POSITIVE_INFINITY;
      for (let time = 0; time <= end; time += 10) {
        for (const animation of animations) animation.currentTime = time;
        for (const cell of document.querySelectorAll('td[aria-label]')) {
          const text = cell.querySelector('span');
          if (!text) continue;
          const behind = getComputedStyle(cell).backgroundColor;
          lowest = Math.min(
            lowest,
            contrast(luminance(getComputedStyle(text).color), luminance(behind)),
          );
        }
      }
      return { lowest, animations: animations.length };
    });

    expect(worst.animations).toBeGreaterThan(0);
    // 3.9:1 is the best any text can do at the moment a cell passes from dark to bright.
    expect(worst.lowest).toBeGreaterThan(3.5);
  });
}
