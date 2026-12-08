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
  // tap the campus map to mark the location (replaces the old building dropdown)
  await expect(page.locator('#location-picker')).toBeVisible({ timeout: 10000 });
  await page.locator('#location-picker').click({ position: { x: 200, y: 150 } });
  await page.locator('#description').fill('Black umbrella left by the front doors.');

  // Attach a small photo (a 64x48 green PNG)
  const png = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAEAAAAAwCAIAAAAuKetIAAAAZUlEQVR4nO3PUQkAIBTAwNfCJnawfyFD+HEIgwW4zTr764YLGtCCBrSgAS1oQAsa0IIGtKABLWhACxrQgga0oAEtaEALGtCCBrSgAS1oQAsa0IIGtKABLWhACxrQgga0oAEteOwC5NIIakIGUrwAAAAASUVORK5CYII=',
    'base64',
  );
  await page.locator('#photoInput').setInputFiles({ name: 'umbrella.png', mimeType: 'image/png', buffer: png });
  await page.locator('#report-submit').click();

  // After posting, the user is taken to the new item's page, and the photo loads
  await expect(page).toHaveURL(/\/items\/\d+$/, { timeout: 10000 });
  const photo = page.locator('img[src^="/images/items/uploads/"]').first();
  await expect(photo).toBeVisible({ timeout: 10000 });
  await expect.poll(() => photo.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
});
