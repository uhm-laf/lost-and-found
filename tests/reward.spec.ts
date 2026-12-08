import { test, expect } from './auth-utils';

test.slow();
test('owner can offer a reward on a lost item and it stands out', async ({ getUserPage }) => {
  const page = await getUserPage('john@foo.com', 'changeme');

  // track the new item so it can be removed after testing
  let createdItemId: number | null = null;

  try {
    await page.goto('http://localhost:3000/report');
    await expect(page.getByRole('heading', { name: 'Report a Lost or Found Item' })).toBeVisible({ timeout: 10000 });

    const title = `Reward Test Wallet ${Date.now()}`;
    await page.getByRole('button', { name: 'I Lost an Item' }).click();
    await page.locator('#itemTitle').fill(title);
    await page.locator('#category').selectOption('Wallets & IDs');
    // tap the campus map to mark the location
    await expect(page.locator('#location-picker')).toBeVisible({ timeout: 10000 });
    await page.locator('#location-picker').click({ position: { x: 200, y: 150 } });
    await page.locator('#description').fill('Brown leather wallet with a UH ID inside.');
    await page.locator('#reward').fill('25');
    await page.locator('#report-submit').click();

    // The item page shows the reward
    await expect(page).toHaveURL(/\/items\/\d+$/, { timeout: 10000 });
    const itemId = page.url().match(/\/items\/(\d+)$/);
    if (!itemId) throw new Error('Could not identify the new test item.');
    createdItemId = Number(itemId[1]);
    await expect(page.locator('.laf-reward-badge', { hasText: '$25 Reward' })).toBeVisible({ timeout: 10000 });
    await expect(page.getByText('paid in person when the item is returned')).toBeVisible();

    // Browse shows the reward badge on the card
    await page.goto('http://localhost:3000/browse');
    await page.getByLabel('Search items').fill(title);
    await expect(page.getByRole('link', { name: `View ${title}` })).toBeVisible({ timeout: 10000 });
    const card = page.locator('.card', { has: page.getByRole('link', { name: `View ${title}` }) });
    await expect(card.locator('.laf-reward-badge', { hasText: '$25 Reward' })).toBeVisible();

    // Found items cannot offer a reward
    await page.goto('http://localhost:3000/report');
    await page.getByRole('button', { name: 'I Found an Item' }).click();
    await expect(page.locator('#reward')).toHaveCount(0);
  } finally {
    // remove the test listing even if a later check fails
    if (createdItemId !== null) {
      const response = await page.request.delete(`http://localhost:3000/api/my-items/${createdItemId}`);
      if (!response.ok()) {
        throw new Error(`Could not clean up test item ${createdItemId}: ${response.status()}`);
      }
    }
  }
});
