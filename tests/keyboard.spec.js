// The page works without a finger and without a mouse.
//
// A phone app is used with a thumb, but a person with a keyboard, a switch or a screen reader is
// still a person the client sells to. This walks to the control with Tab alone and works it with
// Enter, which is the same path a screen reader's user takes.
const { test, expect } = require('@playwright/test');

test('the page can be used with the keyboard alone', async ({ page }) => {
  await page.goto('/');

  const add = page.getByRole('button', { name: 'Add one' });
  const count = page.locator('#count');

  // Tab until the button has focus, and fail if it never does.
  let reached = false;
  for (let i = 0; i < 15; i += 1) {
    await page.keyboard.press('Tab');
    if (await add.evaluate((el) => el === document.activeElement)) {
      reached = true;
      break;
    }
  }
  expect(reached, 'the Add one button is reachable with Tab alone').toBe(true);

  await page.keyboard.press('Enter');
  await expect(count).toHaveText('1');
});
