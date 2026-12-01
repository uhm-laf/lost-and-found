import { test, expect } from './auth-utils';

test.slow();
test('logged-in user can post an item from the Report page', async ({ getUserPage }) => {
  const page = await getUserPage('john@foo.com', 'changeme');
  await page.goto('http://localhost:3000/report');
  await expect(page.getByRole('heading', { name: 'Report a Lost or Found Item' })).toBeVisible({ timeout: 10000 });

  const title = `Test Umbrella ${Date.now()}`;
  await page.getByRole('button', { name: 'I Found an Item' }).click();
  await page.locator('#itemTitle').fill(title);
  await page.locator('#category').selectOption('Other');
  await page.locator('#location').selectOption('Campus Center');
  await page.locator('#description').fill('Black umbrella left by the front doors.');
  await page.locator('#report-submit').click();

  // After posting, the user is taken to the new item's page
  await expect(page).toHaveURL(/\/items\/\d+$/, { timeout: 10000 });
});
