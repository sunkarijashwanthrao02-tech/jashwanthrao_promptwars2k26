import { expect, test } from '@playwright/test';

test('demo student journey updates the dashboard', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /try demo/i }).first().click();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

  const readinessBefore = await page.getByTestId('readiness-score').innerText();
  await page.goto('/roadmap');
  await page.getByRole('button', { name: /mark complete/i }).first().click();
  await page.goto('/dashboard');
  await expect(page.getByTestId('readiness-score')).not.toHaveText(readinessBefore);
});

test('layout remains usable at 320px mobile width', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);
  expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 2);
});
