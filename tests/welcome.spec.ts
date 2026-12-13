import { test, expect } from '@playwright/test';

test('the site opens on the splash page, Welcome goes back to it, and the logo always goes Home', async ({ page }) => {
  // opening the site shows the splash page
  await page.goto('http://localhost:3000/');
  await expect(page.locator('#welcome-page')).toBeVisible();

  await page.goto('http://localhost:3000/browse');
  await page.waitForLoadState('networkidle');

  // the Welcome link comes before Home in the navbar
  const links = page.locator('.laf-navbar .navbar-nav > .nav-link');
  await expect(links.nth(0)).toHaveText('Welcome');
  await expect(links.nth(1)).toHaveText('Home');

  await page.locator('#welcome-nav').click();
  await expect(page).toHaveURL('http://localhost:3000/');
  await expect(page.getByRole('heading', { name: 'UH Mānoa Lost & Found' })).toBeVisible();

  // Enter the site goes to Home
  await page.locator('#splash-enter').click();
  await expect(page).toHaveURL('http://localhost:3000/home');
  await expect(page.getByRole('heading', { name: 'How It Works' })).toBeVisible();

  // the logo goes Home from any page, including the splash page
  await page.goto('http://localhost:3000/');
  await page.getByRole('link', { name: 'UH Manoa Lost & Found' }).click();
  await expect(page).toHaveURL('http://localhost:3000/home');

  // old /welcome links still land on the splash page
  await page.goto('http://localhost:3000/welcome');
  await expect(page).toHaveURL('http://localhost:3000/');
});
