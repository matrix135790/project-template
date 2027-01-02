// The gates are files, so the files can be broken by an edit that looks harmless. This test reads
// them and refuses the change that quietly takes a gate away.
//
// It is not a test of the site. It is the reason a change to the gate itself carries a test, which
// is what the review gate asks for.
const { test, expect } = require('@playwright/test');
const fs = require('fs');

const read = (p) => fs.readFileSync(p, 'utf8');

test('the review gate still judges the review events and the pull request events', () => {
  const gate = read('.github/workflows/review-gate.yml');
  const review = read('.github/workflows/review-gate-review.yml');

  // The test-or-reason rule runs on pull request events, and says why in the file.
  expect(gate).toContain('pull_request:');
  expect(gate).toContain("grep -qiE '^no test:'");
  expect(gate).toContain('^tests/');

  // The review rule runs on review events only, under its own check name, and counts only a
  // review of the current commit. Removing the commit comparison is the bug CodeRabbit found.
  expect(review).toContain('pull_request_review:');
  expect(review).toContain('name: Review of current commit');
  expect(review).toContain('"$sha" = "$HEAD"');
});

test('the rollback still needs the word, and the health check still has its two conditions', () => {
  const rollback = read('.github/workflows/rollback.yml');
  const health = read('.github/workflows/health-check.yml');

  // Nothing publishes an older version without the typed word.
  expect(rollback).toContain('ROLLBACK');
  expect(rollback).toContain('if [ "$CONFIRM" != "ROLLBACK" ]');

  // Down rolls back, slow does not, and one failed check is not down.
  expect(health).toContain('simulate_down');
  expect(health).toContain('--max-time 10');
  expect(health).toContain('That is slow, not down');
  expect(health).toContain('git merge-base --is-ancestor');

  // A workflow cannot dispatch another workflow with the token GitHub gives it, so the rollback is
  // a reusable-workflow call and the typed word is passed by the caller. Losing either half is the
  // failure that a simulated outage found.
  expect(rollback).toContain('workflow_call:');
  expect(health).toContain('uses: ./.github/workflows/rollback.yml');
  expect(health).toContain('confirm: ROLLBACK');
});

test('the rollback job fires on errors as well as on a down site', () => {
  const health = read('.github/workflows/health-check.yml');

  // The condition that starts the rollback and the condition that writes the issue have to name
  // the same two outputs. #31 added the error-rate half and the job kept testing only `down`, so
  // the break run said the error count was over the limit and then skipped the rollback.
  expect(health).toContain("steps.check.outputs.down == 'true'");
  expect(health).toContain("steps.errors.outputs.errors == 'true'");
  expect(health).toContain(
    "if: needs.health.outputs.down == 'true' || needs.health.outputs.errors == 'true'"
  );
});
