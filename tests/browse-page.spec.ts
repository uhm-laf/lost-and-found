import { test, expect } from './auth-utils';

test.slow();
test('Browse page shows items from the database, including new posts', async ({ getUserPage }) => {
  const page = await getUserPage('john@foo.com', 'changeme');

  // Sample item from the database seed
  await page.goto('http://localhost:3000/browse');
  await expect(page.getByRole('heading', { name: 'Browse Lost & Found Items' })).toBeVisible({ timeout: 10000 });
  await expect(page.getByRole('link', { name: 'View Wallet' })).toBeVisible({ timeout: 10000 });

  // Post a new item, then find it on Browse with the search box
  const title = `Browse Test Keys ${Date.now()}`;
  await page.goto('http://localhost:3000/report');
  await page.locator('#itemTitle').fill(title);
  await page.locator('#category').selectOption('Keys');
  await page.locator('#location').selectOption('Holmes Hall');
  await page.locator('#description').fill('Silver keys on a blue ring.');
  await page.locator('#report-submit').click();
  await expect(page).toHaveURL(/\/items\/\d+$/, { timeout: 10000 });

  await page.goto('http://localhost:3000/browse');
  await page.getByLabel('Search items').fill(title);
  await expect(page.getByRole('link', { name: `View ${title}` })).toBeVisible({ timeout: 10000 });
});
