import { test, expect } from './auth-utils';

test.slow();
test('search box finds a building and drops the pin on it', async ({ getUserPage }) => {
  const page = await getUserPage('john@foo.com', 'changeme');
  // keep the test offline: the map search service returns nothing
  await page.route('https://photon.komoot.io/**', (route) => route.fulfill({ json: { features: [] } }));

  await page.goto('http://localhost:3000/report');
  await expect(page.locator('#location-picker')).toBeVisible({ timeout: 10000 });

  await page.locator('#place-search').fill('hamil');
  await page.locator('#place-results').getByRole('option', { name: /Hamilton Library/ }).click();

  await expect(page.locator('#location-picker .laf-map-pin')).toHaveCount(1);
  await expect(page.locator('#pin-place')).toContainText('Hamilton Library');
});

test('typing a parking zone finds the parking structure', async ({ getUserPage }) => {
  const page = await getUserPage('john@foo.com', 'changeme');
  // pretend the map search service knows the structure only as "UH Parking Structure"
  await page.route('https://photon.komoot.io/**', (route) => {
    const q = new URL(route.request().url()).searchParams.get('q') ?? '';
    const features = /uh parking structure/i.test(q) ? [{
      geometry: { coordinates: [-157.8175, 21.2950] },
      properties: { name: 'UH Parking Structure', street: 'Dole Street' },
    }] : [];
    return route.fulfill({ json: { features } });
  });

  let createdItemId: number | null = null;
  try {
    await page.goto('http://localhost:3000/report');
    await expect(page.locator('#location-picker')).toBeVisible({ timeout: 10000 });
    await page.locator('#itemTitle').fill(`Parking Test Keys ${Date.now()}`);
    await page.locator('#category').selectOption('Other');
    await page.locator('#description').fill('Keys on a red lanyard.');

    await page.locator('#place-search').fill('zone 20');
    await page.locator('#place-results')
      .getByRole('option', { name: /Lower Campus Parking Structure \(Zone 20\)/ }).click();
    await expect(page.locator('#location-picker .laf-map-pin')).toHaveCount(1);
    await expect(page.locator('#pin-place')).toContainText('Lower Campus Parking Structure (Zone 20)');

    await page.locator('#report-submit').click();
    await expect(page).toHaveURL(/\/items\/\d+$/, { timeout: 10000 });
    const itemId = page.url().match(/\/items\/(\d+)$/);
    if (!itemId) throw new Error('Could not identify the new test item.');
    createdItemId = Number(itemId[1]);
    await expect(page.getByText('Lower Campus Parking Structure (Zone 20)')).toBeVisible();
  } finally {
    if (createdItemId !== null) {
      const response = await page.request.delete(`http://localhost:3000/api/my-items/${createdItemId}`);
      if (!response.ok()) {
        throw new Error(`Could not clean up test item ${createdItemId}: ${response.status()}`);
      }
    }
  }
});

test('zone numbers and lot names find parking lots', async ({ getUserPage }) => {
  const page = await getUserPage('john@foo.com', 'changeme');
  await page.route('https://photon.komoot.io/**', (route) => {
    const q = new URL(route.request().url()).searchParams.get('q') ?? '';
    const features = /kennedy theatre/i.test(q) ? [{
      geometry: { coordinates: [-157.8152, 21.2990] },
      properties: { name: 'Kennedy Theatre' },
    }] : [];
    return route.fulfill({ json: { features } });
  });
  await page.goto('http://localhost:3000/report');
  await expect(page.locator('#location-picker')).toBeVisible({ timeout: 10000 });

  // "zone" by itself lists every parking zone
  const results = page.locator('#place-results');
  await page.locator('#place-search').fill('zone');
  await expect(results.getByRole('option', { name: /College of Education lot \(Zone 1\)/ })).toBeVisible();
  await expect(results.getByRole('option', { name: /Institute for Astronomy lot \(Zone 25\)/ })).toBeVisible();

  // "zone 1" puts Zone 1 first, then the zones that start with 1
  await page.locator('#place-search').fill('zone 1');
  await expect(results.getByRole('option').first()).toContainText('Zone 1)');
  await expect(results.getByRole('option', { name: /Bachman lot \(Zone 12\)/ })).toBeVisible();

  // "zone 13" narrows to that zone's lots
  await page.locator('#place-search').fill('zone 13');
  await expect(results.getByRole('option', { name: /Campus Center lot \(Zone 13\)/ })).toBeVisible();
  await expect(results.getByRole('option', { name: /Kennedy Theatre lot \(Zone 13\)/ })).toBeVisible();
  await expect(results.getByRole('option', { name: /Bachman/ })).toHaveCount(0);

  // a lot name finds its zone too
  await page.locator('#place-search').fill('kennedy');
  await results.getByRole('option', { name: /Kennedy Theatre lot \(Zone 13\)/ }).click();
  await expect(page.locator('#pin-place')).toContainText('Kennedy Theatre lot (Zone 13)');
});
