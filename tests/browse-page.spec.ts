
import { test, expect } from './auth-utils';

test.slow();

test('Browse page shows items from the database, including new posts', async ({ getUserPage }) => {
  const page = await getUserPage('john@foo.com', 'changeme');

  // track the new item so it can be removed after testing
  let createdItemId: number | null = null;

  try {
    // check that the browse page loads database items
    await page.goto('http://localhost:3000/browse');

    await expect(
      page.getByRole('heading', {
        name: 'Browse Lost & Found Items',
      }),
    ).toBeVisible({ timeout: 10000 });

    await expect(
      page.getByRole('link', {
        name: 'View Wallet',
      }),
    ).toBeVisible({ timeout: 10000 });

    // create a unique test listing
    const title = `Browse Test Keys ${Date.now()}`;

    await page.goto('http://localhost:3000/report');

    await page.locator('#itemTitle').fill(title);
    await page.locator('#category').selectOption('Keys');
    // tap the campus map to mark the location (replaces the old building dropdown)
    await expect(page.locator('#location-picker')).toBeVisible({ timeout: 10000 });
    await page.locator('#location-picker').click({ position: { x: 200, y: 150 } });
    await page.locator('#description').fill('Silver keys on a blue ring.');

    await page.locator('#report-submit').click();

    // wait until the new item details page loads
    await expect(page).toHaveURL(/\/items\/\d+$/, {
      timeout: 10000,
    });

    // save the new item's id for cleanup
    const itemId = page.url().match(/\/items\/(\d+)$/);

    if (!itemId) {
      throw new Error('Could not identify the new test item.');
    }

    createdItemId = Number(itemId[1]);

    // verify the new item appears on browse
    await page.goto('http://localhost:3000/browse');

    await page.getByLabel('Search items').fill(title);

    await expect(
      page.getByRole('link', {
        name: `View ${title}`,
      }),
    ).toBeVisible({ timeout: 10000 });
  } finally {
    // remove the test listing even if a later assertion fails
    if (createdItemId !== null) {
      const response = await page.request.delete(
        `http://localhost:3000/api/my-items/${createdItemId}`,
      );

      if (!response.ok()) {
        throw new Error(
          `Could not clean up test item ${createdItemId}: ${response.status()}`,
        );
      }
    }
  }
});
