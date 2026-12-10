import { test, expect } from './auth-utils';

test.slow();
test('user can pin an item on the campus map and see the pin on its page', async ({ getUserPage }) => {
  const page = await getUserPage('john@foo.com', 'changeme');

  // track the new item so it can be removed after testing
  let createdItemId: number | null = null;

  try {
    await page.goto('http://localhost:3000/report');
    await expect(page.getByRole('heading', { name: 'Report a Lost or Found Item' })).toBeVisible({ timeout: 10000 });

    await page.locator('#itemTitle').fill(`Map Test Umbrella ${Date.now()}`);
    await page.locator('#category').selectOption('Other');
    await page.locator('#description').fill('Blue umbrella left by the front steps.');

    // the map is required: submitting without a pin shows a message
    await page.locator('#report-submit').click();
    await expect(page.locator('#pin-required')).toBeVisible();

    // drop the pin with the "Drop pin here" button, then move it by tapping the map
    const map = page.locator('#location-picker');
    await page.locator('#pin-center').click();
    await expect(map.locator('.laf-map-pin')).toBeVisible();
    await expect(page.getByText('Pin placed.')).toBeVisible();
    await map.click({ position: { x: 200, y: 150 } });
    await expect(map.locator('.laf-map-pin')).toHaveCount(1);
    await expect(page.locator('#pin-place')).toBeVisible();

    await page.locator('#report-submit').click();

    // the item page shows a map with the pin
    await expect(page).toHaveURL(/\/items\/\d+$/, { timeout: 10000 });
    const itemId = page.url().match(/\/items\/(\d+)$/);
    if (!itemId) throw new Error('Could not identify the new test item.');
    createdItemId = Number(itemId[1]);
    await expect(page.getByRole('heading', { name: 'Last known location' })).toBeVisible({ timeout: 10000 });
    await expect(page.locator('#location-map .laf-map-pin')).toBeVisible({ timeout: 10000 });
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

test('older items with only a building name still show an approximate pin', async ({ getUserPage }) => {
  const page = await getUserPage('john@foo.com', 'changeme');

  // "Water Bottle" is a sample item at Campus Center with no exact pin
  await page.goto('http://localhost:3000/browse');
  await page.waitForLoadState('networkidle');
  await page.getByRole('link', { name: 'View photo of Water Bottle', exact: true }).first().click();
  // the item opens in the pop-up, on top of Browse
  const modal = page.locator('#item-modal');
  await expect(modal).toBeVisible({ timeout: 10000 });
  await expect(page).toHaveURL('http://localhost:3000/browse');
  await expect(modal.getByRole('heading', { name: 'Where it was found' })).toBeVisible({ timeout: 10000 });
  await expect(page.locator('#location-map .laf-map-pin')).toBeVisible({ timeout: 10000 });
  await expect(page.locator('#approximate-spot')).toBeVisible();
});
