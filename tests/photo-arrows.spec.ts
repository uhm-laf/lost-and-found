import { test, expect } from './auth-utils';

test.slow();
test('posts with several photos have arrow buttons to flip through them', async ({ getUserPage }) => {
  const page = await getUserPage('john@foo.com', 'changeme');
  let createdItemId: number | null = null;

  try {
    await page.goto('http://localhost:3000/report');
    const title = `Test Jacket ${Date.now()}`;
    await page.locator('#itemTitle').fill(title);
    await page.locator('#category').selectOption('Clothing');
    await expect(page.locator('#location-picker')).toBeVisible({ timeout: 10000 });
    await page.locator('#location-picker').click({ position: { x: 200, y: 150 } });
    await page.locator('#description').fill('Gray hoodie, three photos.');

    // three photos from the sample images
    await page.locator('#photoInput').setInputFiles([
      'public/images/items/wallet.jpg',
      'public/images/items/keys.jpg',
      'public/images/items/backpack.jpg',
    ]);
    await page.locator('#report-submit').click();
    await expect(page).toHaveURL(/\/items\/\d+$/, { timeout: 15000 });
    createdItemId = Number(page.url().match(/\/items\/(\d+)$/)?.[1]);

    const count = page.getByText('1 / 3');
    await expect(count).toBeVisible({ timeout: 10000 });

    // next, next, then next again wraps back to the first photo
    await page.getByRole('button', { name: 'Next photo' }).click();
    await expect(page.getByText('2 / 3')).toBeVisible();
    await expect(page.getByRole('img', { name: `${title}, photo 2 of 3` })).toBeVisible();
    await page.getByRole('button', { name: 'Next photo' }).click();
    await page.getByRole('button', { name: 'Next photo' }).click();
    await expect(page.getByText('1 / 3')).toBeVisible();

    // previous on the first photo wraps to the last one
    await page.getByRole('button', { name: 'Previous photo' }).click();
    await expect(page.getByText('3 / 3')).toBeVisible();
  } finally {
    if (createdItemId) {
      const response = await page.request.delete(`http://localhost:3000/api/my-items/${createdItemId}`);
      if (!response.ok()) throw new Error(`Could not clean up test item ${createdItemId}: ${response.status()}`);
    }
  }
});
