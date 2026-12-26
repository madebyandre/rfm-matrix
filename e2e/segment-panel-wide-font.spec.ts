// Regression: CI's Linux fallback font is wider than a Mac's, and the letter beside each segment
// name pushed the table past its panel on a 320 px phone. Extra letter spacing stands in for a
// wide font, whatever fonts the machine has.
import { expect, test } from '@playwright/test';

test.use({ bypassCSP: true });

test('the segment table fits a 320 px phone in a wide font', async ({ page }) => {
  await page.route('**/*.woff2', (route) => route.abort());
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto('./');
  await page.getByRole('button', { name: 'Try sample data' }).click();
  const table = page.getByRole('table', { name: 'Segments', exact: true });
  await table.waitFor();
  await page.addStyleTag({ content: 'table * { letter-spacing: 0.06em !important; }' });
  const overflow = await table.evaluate((t) => {
    const panel = t.parentElement as HTMLElement;
    return panel.scrollWidth - panel.clientWidth;
  });
  expect(overflow).toBe(0);
});
