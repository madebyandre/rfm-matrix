// The light/dark button (DESIGN_BRIEF "follows the system setting with a manual toggle").
import { expect, type Page, test } from '@playwright/test';

const canvas = { light: 'rgb(238, 240, 242)', dark: 'rgb(15, 17, 21)' };
const background = (page: Page) =>
  page.evaluate(() => getComputedStyle(document.body).backgroundColor);
// Dropdowns and checkboxes are drawn by the browser, which follows color-scheme.
const scheme = (page: Page) =>
  page.evaluate(() => getComputedStyle(document.documentElement).colorScheme);
const toDark = (page: Page) => page.getByRole('button', { name: 'Dark theme' });
const toLight = (page: Page) => page.getByRole('button', { name: 'Light theme' });

test('follows the system until the button is pressed, then keeps the choice', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('./');
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(toLight(page)).toBeVisible();
  expect(await background(page)).toBe(canvas.dark);

  await toLight(page).click();
  expect(await background(page)).toBe(canvas.light);
  expect(await scheme(page)).toBe('light');
  await expect(toDark(page)).toBeVisible();

  await page.reload();
  await expect(toDark(page)).toBeVisible();
  expect(await background(page)).toBe(canvas.light);
});

test('Delete all data goes back to the system setting', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('./');
  await toDark(page).click();
  expect(await scheme(page)).toBe('dark');

  await page.getByRole('button', { name: 'Project and data' }).click();
  await page.getByRole('button', { name: 'Delete all data' }).click();
  await page.getByRole('textbox').fill('DELETE');
  await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByText('All data on this device was deleted.')).toBeVisible();
  await expect(toDark(page)).toBeVisible();
  expect(await background(page)).toBe(canvas.light);
});

test('the top bar still fits the narrowest phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('./');
  await expect(page.getByRole('button', { name: /theme$/ })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
});

test('a reload straight after pressing the button keeps the choice', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('./');
  await expect(toDark(page)).toBeVisible();
  // Click and reload in one go, before any background save could finish (CI hit this).
  await Promise.all([
    page.waitForEvent('load'),
    toDark(page).evaluate((button: HTMLButtonElement) => {
      button.click();
      location.reload();
    }),
  ]);
  await expect(toLight(page)).toBeVisible();
});
