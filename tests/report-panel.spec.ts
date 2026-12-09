import { test, expect } from './auth-utils';

test.slow();
test('Report slides out over any page and posts without leaving it', async ({ getUserPage }) => {
  const page = await getUserPage('john@foo.com', 'changeme');
  const title = `Panel Test Water Bottle ${Date.now()}`;
  let createdItemId: number | null = null;

  try {
    await page.goto('http://localhost:3000/browse');
    await page.waitForLoadState('networkidle');
    // the Report link is gone from the navbar; the floating button opens the panel
    await expect(page.locator('#report-nav')).toHaveCount(0);
    await page.locator('#report-fab').click();

    const panel = page.locator('#report-panel');
    await expect(panel).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Report a Lost or Found Item' })).toBeVisible();
    await expect(page).toHaveURL('http://localhost:3000/browse');
    await expect(page.locator('#report-fab')).toBeHidden(); // tucked away while the panel is open

    await panel.locator('#itemTitle').fill(title);
    await panel.locator('#category').selectOption('Other');
    await expect(panel.locator('#location-picker')).toBeVisible({ timeout: 10000 });
    await panel.locator('#location-picker').click({ position: { x: 200, y: 150 } });
    await panel.locator('#description').fill('Green bottle with a plumeria sticker.');
    await panel.locator('#report-submit').click();

    // the panel flies off, a "Posted!" card shows up, and we're still on Browse
    const posted = page.locator('#report-posted');
    await expect(posted).toBeVisible({ timeout: 10000 });
    await expect(panel).toBeHidden();
    await expect(page).toHaveURL('http://localhost:3000/browse');
    await expect(page.locator('#report-fab')).toBeVisible();

    const href = await page.locator('#report-posted-link').getAttribute('href');
    const match = href?.match(/\/items\/(\d+)$/);
    if (!match) throw new Error(`Unexpected link on the Posted card: ${href}`);
    createdItemId = Number(match[1]);

    // Browse refreshes in the background, so the new post is already listed
    await expect(page.getByText(title)).toBeVisible({ timeout: 10000 });

    await page.locator('#report-posted-link').click();
    await expect(page.getByRole('heading', { name: title })).toBeVisible({ timeout: 10000 });
  } finally {
    if (createdItemId !== null) {
      const response = await page.request.delete(`http://localhost:3000/api/my-items/${createdItemId}`);
      if (!response.ok()) {
        throw new Error(`Could not clean up test item ${createdItemId}: ${response.status()}`);
      }
    }
  }
});
