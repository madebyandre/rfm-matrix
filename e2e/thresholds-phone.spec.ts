// Score thresholds fit a phone: nothing on the screen scrolls sideways.
import { expect, test } from '@playwright/test';

for (const width of [320, 375]) {
  test(`Score thresholds does not scroll sideways at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('./');
    await page.getByRole('button', { name: 'Try sample data' }).click();
    await page.getByRole('button', { name: 'Score thresholds' }).click();
    await expect(page.getByRole('heading', { name: 'Score thresholds' })).toBeVisible();
    // The counts arrive from the worker after the screen does, and widen the tables.
    await expect(page.locator('[data-score-count]')).toHaveCount(15);
    const overflow = () =>
      page.evaluate(async () => {
        await document.fonts.ready;
        return document.documentElement.scrollWidth - innerWidth;
      });
    expect(await overflow()).toBe(0);

    // With every dimension on the user's own numbers, which shows the longest rows.
    for (const own of await page.getByRole('radio', { name: /^Set my own/ }).all()) {
      await own.check();
    }
    expect(await overflow()).toBe(0);
  });
}
