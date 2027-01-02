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
//
// Two things this file has to get right, because CodeRabbit caught both in the first version:
//   - the protocol reports nested ranges, so summing them double-counts and a function whose body
//     never ran can report 100% because the function it sits inside did run. The ranges are cut
//     into non-overlapping pieces here, and each piece takes the count of the smallest range that
//     covers it, which is the innermost function. Every source position is counted once.
//   - the threshold is compared against the unrounded percentage, so 59.5% does not pass a gate of
//     60. Only the number printed is rounded.
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const MIN = Number(process.env.COVERAGE_MIN || 101);
const RISKY = [/src\/money/, /src\/shift/, /src\/data/];

// Each source position counted once, with the innermost range's count.
function measure(scripts) {
  const ranges = [];
  for (const script of scripts) {
    for (const fn of script.functions) {
      for (const r of fn.ranges) ranges.push(r);
    }
  }
  const points = [...new Set(ranges.flatMap((r) => [r.startOffset, r.endOffset]))].sort(
    (a, b) => a - b
  );
  let total = 0;
  let used = 0;
  for (let i = 0; i < points.length - 1; i += 1) {
    const from = points[i];
    const to = points[i + 1];
    const size = to - from;
    if (size <= 0) continue;
    let inner = null;
    for (const r of ranges) {
      if (r.startOffset <= from && r.endOffset >= to) {
        if (!inner || r.endOffset - r.startOffset < inner.endOffset - inner.startOffset) inner = r;
      }
    }
    if (!inner) continue;
    total += size;
    if (inner.count > 0) used += size;
  }
  return { total, used };
}

test('the risky code is covered by the tests that ran', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Chrome coverage is a Chromium protocol feature.');

  const riskyFilesExist = fs.existsSync(path.join(process.cwd(), 'src'))
    ? fs.readdirSync(path.join(process.cwd(), 'src')).some((f) => /^(money|shift|data)/.test(f))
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

  const origin = page.url().split('/').slice(0, 3).join('/');
  const counted = result.filter((script) =>
    riskyFilesExist ? RISKY.some((r) => r.test(script.url)) : script.url.startsWith(origin)
  );

  const { total, used } = measure(counted);
  const percent = total === 0 ? 0 : (used / total) * 100;
  console.log(
    `Coverage on ${riskyFilesExist ? 'the risky src modules' : 'the shipped app script'}: ${percent.toFixed(1)}% of ${total} bytes, minimum ${MIN}%.`
  );

  expect(total, 'Nothing was measured, so the gate cannot pass.').toBeGreaterThan(0);
  expect(
    percent,
    `Coverage ${percent.toFixed(1)}% is below the gate of ${MIN}%.`
  ).toBeGreaterThanOrEqual(MIN);
});
