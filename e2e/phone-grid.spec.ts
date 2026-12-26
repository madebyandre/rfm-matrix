// On a phone the grid's cells are too narrow for segment names: they show a letter, and the
// segment table below is its key. Nothing in a cell breaks or spills over.
import { expect, type Page, test } from '@playwright/test';

async function openSample(page: Page, width: number) {
  await page.setViewportSize({ width, height: 800 });
  await page.goto('./');
  await page.getByRole('button', { name: 'Try sample data' }).click();
  await expect(page.getByRole('list', { name: 'Summary' })).toBeVisible();
}

const grid = (page: Page) =>
  page.getByRole('table', { name: 'Customers by recency and frequency' });
const row = (page: Page, segment: string) =>
  page
    .getByRole('table', { name: 'Segments' })
    .getByRole('row')
    .filter({ has: page.getByRole('button', { name: `Open ${segment}`, exact: true }) });

test('a phone shows letters in the grid, keyed by the segment table', async ({ page }) => {
  await openSample(page, 375);
  const champions = grid(page).getByRole('button', { name: 'Open Champions, R5 F4' });
  await expect(champions).toHaveText(/^A\s*9$/, { useInnerText: true });
  await expect(row(page, 'Champions').getByText('A', { exact: true })).toBeVisible();
  await expect(row(page, 'Lost').getByText('K', { exact: true })).toBeVisible();

  // Sorting the table does not reassign the letters.
  await page.getByRole('button', { name: 'Customers', exact: true }).click();
  await expect(row(page, 'Champions').getByText('A', { exact: true })).toBeVisible();
});

test('a five-figure count fits its cell on a phone', async ({ page }) => {
  await openSample(page, 375);
  const spills = await page.evaluate(() =>
    [...document.querySelectorAll('td[aria-label] .font-mono')].filter((count) => {
      count.textContent = '12,345';
      const cell = count.closest('td') as HTMLElement;
      return count.getBoundingClientRect().right > cell.getBoundingClientRect().right - 2;
    }),
  );
  expect(spills).toHaveLength(0);
});

test('a wide screen keeps the names, with no letters', async ({ page }) => {
  await openSample(page, 1280);
  const champions = grid(page).getByRole('button', { name: 'Open Champions, R5 F4' });
  await expect(champions).toContainText('Champions', { useInnerText: true });
  await expect(row(page, 'Champions').getByText('A', { exact: true })).toBeHidden();
});

test('each letter stays on the same line as its segment name', async ({ page }) => {
  await openSample(page, 320);
  const loyal = row(page, 'Loyal customers');
  const letter = await loyal.getByText('B', { exact: true }).boundingBox();
  const name = await loyal.getByRole('button').boundingBox();
  expect(Math.abs((letter?.y ?? 0) - (name?.y ?? 100))).toBeLessThan(6);
});
