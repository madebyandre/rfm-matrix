// The grid page's finish on a wide screen: light outlines, and segment names on one line.
import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Try sample data' }).click();
  await expect(page.getByRole('list', { name: 'Summary' })).toBeVisible();
});

test('segments are outlined with a thin line', async ({ page }) => {
  const cell = page.getByRole('cell', { name: /^Champions, R5 F4/ });
  await expect(cell).toHaveCSS('border-top-width', '1px');
});

for (const width of [1024, 1280]) {
  test(`no segment name wraps at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const wrapped = await page
      .getByRole('table', { name: 'Segments' })
      .evaluate((table) =>
        [...table.querySelectorAll('tbody th button')]
          .filter((name) => name.getBoundingClientRect().height > 30)
          .map((name) => name.textContent),
      );
    expect(wrapped).toEqual([]);
  });
}

for (const width of [640, 1024, 1280]) {
  test(`no one-word segment name breaks in the grid at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const broken = await page
      .getByRole('table', { name: 'Customers by recency and frequency' })
      .evaluate((table) =>
        [...table.querySelectorAll('td span')]
          .filter((name) => /^[A-Za-z]{5,}$/.test(name.textContent ?? ''))
          .filter((name) => name.getBoundingClientRect().height > 24)
          .map((name) => name.textContent),
      );
    expect(broken).toEqual([]);
  });
}
