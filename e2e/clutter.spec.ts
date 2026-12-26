// Controls with nothing to do are not offered: paging a one-page list, or subtracting refunds
// from a file that has none.
import { expect, test } from '@playwright/test';
import { continueToColumns } from './steps.ts';

test('page buttons show only when a segment has more than one page', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Try sample data' }).click();

  await page.getByRole('button', { name: 'Open Champions', exact: true }).click();
  await expect(page.getByText('Showing 1–19 of 19')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Next page' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Previous page' })).toHaveCount(0);

  await page.getByRole('button', { name: 'Back to grid' }).click();
  await page.getByRole('button', { name: 'Open About to sleep', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Next page' })).toBeEnabled();
});

test('Subtract refunds is off and unavailable when the file has no refunds', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Upload orders' }).click();
  await page.locator('input[type=file]').setInputFiles('packages/app/public/sample-orders.csv');
  await continueToColumns(page);
  await page.getByRole('button', { name: 'Confirm columns' }).click();

  const refunds = page.getByRole('checkbox', { name: 'Subtract refunds' });
  await expect(refunds).toBeDisabled();
  await expect(refunds).not.toBeChecked();
  await expect(page.getByText('This file has no refund amounts or refund rows')).toBeVisible();
});
