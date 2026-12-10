import { test, expect } from './auth-utils';

test.slow();

test('clicking a post on Browse opens it in a pop-up instead of a new page', async ({ getUserPage }) => {
  const page = await getUserPage('john@foo.com', 'changeme');

  await page.goto('http://localhost:3000/browse');
  await page.waitForLoadState('networkidle');
  await page.getByRole('link', { name: 'View Wallet', exact: true }).first().click();

  const modal = page.locator('#item-modal');
  await expect(modal).toBeVisible({ timeout: 10000 });
  await expect(page).toHaveURL('http://localhost:3000/browse');
  await expect(modal.getByRole('heading', { name: 'Wallet', level: 1 })).toBeVisible();
  await expect(modal.locator('#item-modal-label')).toHaveText(/found/i);

  // the contact button works inside the pop-up
  await modal.getByRole('button', { name: 'Contact Finder' }).click();
  await expect(modal.getByText('Contact the finder:')).toBeVisible();

  // close it and you're still on Browse
  await page.locator('#item-modal-close').click();
  await expect(modal).toBeHidden({ timeout: 10000 });
  await expect(page.getByRole('heading', { name: 'Browse Lost & Found Items' })).toBeVisible();

  // the full page still works for shared links
  const href = await page.getByRole('link', { name: 'View Wallet', exact: true }).first().getAttribute('href');
  await page.goto(`http://localhost:3000${href}`);
  await expect(page.getByRole('heading', { name: 'Wallet', level: 1 })).toBeVisible({ timeout: 10000 });
  await expect(page.getByRole('link', { name: '← Back to Browse' })).toBeVisible();
});
