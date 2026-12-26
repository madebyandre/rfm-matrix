// The browser's Back button goes back one screen instead of leaving the app, and focus follows.
import { expect, type Page, test } from '@playwright/test';
import { continueToColumns } from './steps.ts';

const heading = (page: Page, name: string) => page.getByRole('heading', { name, exact: true });
const startButton = (page: Page) => page.getByRole('button', { name: 'Upload orders' });

async function openSample(page: Page) {
  await page.goto('./');
  await page.getByRole('button', { name: 'Try sample data' }).click();
  await expect(page.getByRole('list', { name: 'Summary' })).toBeVisible();
}

test('Back goes from a segment to the grid, then to the start screen', async ({ page }) => {
  await openSample(page);
  await page.getByRole('button', { name: 'Open Champions', exact: true }).click();
  await expect(heading(page, 'Champions')).toBeFocused();
  await page.goBack();
  await expect(page.getByRole('list', { name: 'Summary' })).toBeVisible();
  await expect(heading(page, 'Sample store')).toBeFocused();
  await page.goBack();
  await expect(startButton(page)).toBeVisible();
});

test('Back closes the Guide and keeps the screen under it', async ({ page }) => {
  await openSample(page);
  await page.getByRole('button', { name: 'Edit segment rules' }).click();
  await page.getByRole('button', { name: 'Guide', exact: true }).click();
  await page.goBack();
  await expect(heading(page, 'Segment rules')).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('list', { name: 'Summary' })).toBeVisible();
});

test('Back goes back through the upload steps', async ({ page }) => {
  await page.goto('./');
  await startButton(page).click();
  await page.locator('input[type=file]').setInputFiles('packages/app/public/sample-orders.csv');
  await continueToColumns(page);
  await page.getByRole('button', { name: 'Confirm columns' }).click();
  await expect(heading(page, 'Clean and settings')).toBeFocused();
  await page.goBack();
  await expect(heading(page, 'Map columns')).toBeFocused();
  await page.goBack();
  await expect(heading(page, 'Upload orders')).toBeFocused();
  await page.goBack();
  await expect(startButton(page)).toBeVisible();
});

test('after the on-screen buttons, one Back leaves the app', async ({ page }) => {
  await openSample(page);
  await page.getByRole('button', { name: 'Open Champions', exact: true }).click();
  await page.getByRole('button', { name: 'Back to grid' }).click();
  await page.getByRole('button', { name: 'Start over' }).click();
  await expect(startButton(page)).toBeVisible();
  await page.waitForFunction(() => (history.state?.depth ?? 0) === 0);
  await page.goBack();
  expect(page.url()).toBe('about:blank');
});

test('Back from unsaved segment rules discards them, as Discard changes does', async ({ page }) => {
  await openSample(page);
  await page.getByRole('button', { name: 'Edit segment rules' }).click();
  await page.locator('select').first().selectOption('lost');
  await expect(page.getByRole('button', { name: 'Discard changes' })).toBeVisible();
  await page.goBack();
  await page.getByRole('button', { name: 'Open New customers', exact: true }).click();
  await expect(page.getByText('of 62', { exact: false })).toBeVisible();
});
