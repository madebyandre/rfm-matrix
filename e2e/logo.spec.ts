// The logo in the top left goes back to the start screen from anywhere.
import { expect, test } from '@playwright/test';

test('the logo returns to the start screen, from a segment and from the Guide', async ({
  page,
}) => {
  await page.goto('./');
  const logo = page.getByRole('button', { name: 'RFM Matrix: start screen' });
  const upload = page.getByRole('button', { name: 'Upload orders' });

  await page.getByRole('button', { name: 'Try sample data' }).click();
  await page.getByRole('button', { name: 'Open Champions', exact: true }).click();
  await logo.click();
  await expect(upload).toBeVisible();

  await page.getByRole('button', { name: 'Guide', exact: true }).click();
  await logo.click();
  await expect(upload).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Guide' })).toHaveCount(0);
});

test.describe('in a wide font', () => {
  test.use({ bypassCSP: true });

  test('the top bar wraps instead of overflowing a 320 px phone', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await page.goto('./');
    await page.addStyleTag({ content: 'header * { letter-spacing: 0.3em !important; }' });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  });
});
