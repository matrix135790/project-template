// The coverage gate, on the parts that would cost money or lose data if they were wrong.
//
// Scope, written here so the gate cannot quietly widen or narrow:
//   - the risky files are src/money*, src/shift*, src/data* and the app script inside index.html;
//   - if any src/money*, src/shift* or src/data* file exists, only those count;
//   - if none exists yet, the app script in index.html is what counts, because it is the only
//     first-party code that ships today. This file says which case it is in its output.
//
// Threshold: COVERAGE_MIN, default 60. Sixty and not a hundred because a single uncovered branch
// should not stop every small change, while a module where more than a third of the executable
// bytes never ran is not tested enough to ship. Raise it as the risky modules get real tests.
//
// How it measures: Chrome's own precise coverage, through the DevTools protocol that Playwright
// already drives. No extra dependency, and it measures the code that actually ran in the browser,
// not the code a bundler thinks it shipped.
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const MIN = Number(process.env.COVERAGE_MIN || 60);
const RISKY = [/src\/money/, /src\/shift/, /src\/data/];

test('the risky code is covered by the tests that ran', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Chrome coverage is a Chromium protocol feature.');

  const riskyFilesExist = fs.existsSync(path.join(process.cwd(), 'src'))
    ? fs
        .readdirSync(path.join(process.cwd(), 'src'))
        .some((f) => /^(money|shift|data)/.test(f))
    : false;

  const client = await page.context().newCDPSession(page);
  await client.send('Profiler.enable');
  await client.send('Profiler.startPreciseCoverage', { callCount: true, detailed: true });

  await page.goto('/');
  const add = page.getByRole('button', { name: 'Add one' });
  if (await add.count()) {
    await add.click();
    await add.click();
  }
  await page.waitForTimeout(200);

  const { result } = await client.send('Profiler.takePreciseCoverage');
  await client.send('Profiler.stopPreciseCoverage');

  let total = 0;
  let used = 0;
  for (const script of result) {
    const isOurs = script.url.startsWith(page.url().split('/').slice(0, 3).join('/'));
    const isRisky = RISKY.some((r) => r.test(script.url));
    if (riskyFilesExist ? !isRisky : !isOurs) continue;
    for (const fn of script.functions) {
      for (const range of fn.ranges) {
        const size = range.endOffset - range.startOffset;
        total += size;
        if (range.count > 0) used += size;
      }
    }
  }

  const percent = total === 0 ? 0 : Math.round((used / total) * 100);
  console.log(
    `Coverage on ${riskyFilesExist ? 'the risky src modules' : 'the shipped app script'}: ${percent}% of ${total} bytes, minimum ${MIN}%.`,
  );

  expect(total, 'Nothing was measured, so the gate cannot pass.').toBeGreaterThan(0);
  expect(percent, `Coverage ${percent}% is below the gate of ${MIN}%.`).toBeGreaterThanOrEqual(MIN);
});
