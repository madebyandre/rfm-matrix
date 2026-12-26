// The browser tab shows the logo, served by the app itself (ADR-0001: no other host).
import { expect, test } from '@playwright/test';

test('the tab icon is a PNG from the app', async ({ page, request }) => {
  await page.goto('./');
  const href = await page.locator('link[rel="icon"]').getAttribute('href', { timeout: 3000 });
  // Relative, so it also loads from the GitHub Pages sub-path.
  expect(href).toBe('./favicon.png');
  const icon = await request.get('favicon.png');
  expect(icon.headers()['content-type']).toBe('image/png');
});
