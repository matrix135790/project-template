// The page is usable on a slow connection, not only on the connection the office has.
//
// Chromium is asked to emulate a slow phone link: 400 ms of latency and about 400 kbit/s down, the
// shape of a busy 3G cell. The test does not measure a score; it asks whether a person on that link
// can see the page and use the one thing it does.
const { test, expect } = require('@playwright/test');

test('the page is usable on a slow connection', async ({ page }) => {
  test.slow();
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 400,
    downloadThroughput: (400 * 1024) / 8,
    uploadThroughput: (400 * 1024) / 8,
  });

  const started = Date.now();
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  const firstPaint = Date.now() - started;

  await page.getByRole('button', { name: 'Add one' }).click();
  await expect(page.locator('#count')).toHaveText('1');

  expect(firstPaint, 'the page is readable on a slow link in under 15 seconds').toBeLessThan(15000);
});
