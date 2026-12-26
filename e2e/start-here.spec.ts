// The "Start here" panel: which segments to act on first, with their export.
import { readFile } from 'node:fs/promises';
import { expect, type Page, test } from '@playwright/test';

async function openSample(page: Page) {
  await page.goto('./');
  await page.getByRole('button', { name: 'Try sample data' }).click();
  await expect(page.getByRole('heading', { name: 'Start here' })).toBeVisible();
}

test('exports a segment straight from its card', async ({ page }) => {
  await openSample(page);
  const downloading = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export At risk' }).click();
  const download = await downloading;
  const lines = (await readFile(await download.path(), 'utf8')).trim().split('\n');
  expect(lines).toHaveLength(21); // header and 20 customers
  await expect(page.getByText(`Exported ${download.suggestedFilename()} · 20`)).toBeVisible();
});

test('View opens the segment, and Back returns to the grid', async ({ page }) => {
  await openSample(page);
  await page.getByRole('button', { name: "View Can't lose them" }).click();
  await expect(page.getByRole('heading', { name: "Can't lose them" })).toBeFocused();
  await page.goBack();
  await expect(page.getByRole('heading', { name: 'Sample store' })).toBeFocused();
});

for (const width of [320, 1280]) {
  test(`the cards fit a ${width} px screen`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await openSample(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  });
}
