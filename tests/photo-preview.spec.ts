import { test, expect } from './auth-utils';

test.slow();
test('chosen photos show as previews before posting, and can be removed', async ({ getUserPage }) => {
  const page = await getUserPage('john@foo.com', 'changeme');
  await page.goto('http://localhost:3000/report');
  await page.waitForLoadState('networkidle');

  await page.locator('#photoInput').setInputFiles(['public/images/items/wallet.jpg', 'public/images/items/keys.jpg']);

  const previews = page.locator('#photo-previews img');
  await expect(previews).toHaveCount(2);
  await expect(page.getByRole('img', { name: 'Preview of photo 1: wallet.jpg' })).toBeVisible();
  await expect(page.getByText('Cover photo')).toBeVisible();

  // the previews really show the pictures (the browser loaded them)
  const loaded = await previews.first().evaluate((img) => (img as HTMLImageElement).naturalWidth > 0);
  expect(loaded).toBe(true);

  // remove the first one: the second becomes the cover photo
  await page.getByRole('button', { name: 'Remove photo 1' }).click();
  await expect(previews).toHaveCount(1);
  await expect(page.getByRole('img', { name: 'Preview of photo 1: keys.jpg' })).toBeVisible();

  // adding the same photo again still works after removing it
  await page.locator('#photoInput').setInputFiles(['public/images/items/wallet.jpg']);
  await expect(previews).toHaveCount(2);
});
