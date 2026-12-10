import { test, expect } from '@playwright/test';

test('Welcome opens the splash page, and the logo always goes Home', async ({ page }) => {
  await page.goto('http://localhost:3000/browse');
  await page.waitForLoadState('networkidle');

  // the Welcome link comes before Home in the navbar
  const links = page.locator('.laf-navbar .navbar-nav > .nav-link');
  await expect(links.nth(0)).toHaveText('Welcome');
  await expect(links.nth(1)).toHaveText('Home');

  await page.locator('#welcome-nav').click();
  await expect(page).toHaveURL('http://localhost:3000/welcome');
  await expect(page.getByRole('heading', { name: 'UH Mānoa Lost & Found' })).toBeVisible();

  // Enter the site goes to Home
  await page.locator('#splash-enter').click();
  await expect(page).toHaveURL('http://localhost:3000/');
  await expect(page.getByRole('heading', { name: 'How It Works' })).toBeVisible();

  // the logo goes Home from any page, including the splash page
  await page.goto('http://localhost:3000/welcome');
  await page.getByRole('link', { name: 'UH Manoa Lost & Found' }).click();
  await expect(page).toHaveURL('http://localhost:3000/');
});
