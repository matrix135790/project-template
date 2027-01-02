// The second reviewer: the judgement layer that refuses a diff on its own, and the wiring that lets
// it satisfy the review gate when CodeRabbit does not answer. These read files, so they catch the
// change that quietly removes the second path - the same reason tests/workflows.spec.js exists.
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const { addedLines } = require('../scripts/review-rules');

const read = (p) => fs.readFileSync(p, 'utf8');

test('the second reviewer refuses the lines the standards forbid', () => {
  const bad = [
    '+++ b/app.js',
    '+console.log("token", t)',
    '+try { x() } catch (e) {}',
    '+const k = "ghp_abcdefghijklmnopqrstuvwx"',
    '+el.innerHTML = user.name',
  ].join('\n');
  const found = addedLines(bad);
  expect(found.length).toBeGreaterThanOrEqual(4);
  expect(found.map((f) => f.what).join(' ')).toContain('Debug output');
  expect(found.every((f) => f.file === 'app.js')).toBe(true);
});

test('a clean diff has nothing to answer', () => {
  expect(addedLines('+++ b/app.js\n+const total = items.length;')).toEqual([]);
});

test('the fallback reads the diff, can refuse, and never approves', () => {
  const script = read('scripts/second-reviewer.js');
  const flow = read('.github/workflows/review-fallback.yml');
  expect(flow).toContain('node scripts/second-reviewer.js');
  expect(flow).toContain('ollama pull "$MODEL"');
  expect(flow).toContain('pull-requests: write');
  expect(flow).toContain('checks: write');
  expect(script).toContain("verdict === 'changes' ? 'REQUEST_CHANGES' : 'COMMENT'");
  // The review cannot start the gate workflow from here, so the check is reported directly.
  expect(script).toContain("const REQUIRED_CHECK = 'Review of current commit'");
  expect(script).toContain('repos/${REPO}/check-runs');
  // A clean review withdraws this reviewer's own earlier change request, and still never approves.
  expect(script).toContain('reviews/${review.id}/dismissals');
  // gh --slurp wraps pages in an outer array; reading it unflattened is how the reviewer once saw no
  // reviews at all. The flatten is load-bearing, so it is held here.
  expect(script).toContain('pages.flat()');
  // A TODO only counts as a comment in code: the word in a document is prose, not a leftover.
  const docs = [
    '+++ b/ENGINEERING-STANDARDS.md',
    '+- Proven: a planted TODO got a change request',
  ].join('\n');
  expect(addedLines(docs)).toEqual([]);
  const comment = ['+++ b/app.js', '+// TODO: fix this before merging'].join('\n');
  expect(addedLines(comment).length).toBe(1);
  // The model runs in the runner, on the loopback address: GitHub Models was retired on 30 July 2026.
  expect(script).toContain('http://127.0.0.1:11434/v1/chat/completions');
  expect(script).not.toContain('models.github.ai');
  expect(script).not.toContain("'APPROVE'");
  // Silence is not a pass: no verdict means nothing is posted and the run fails.
  expect(script).toContain("return 'failed'");
});

test('the review gate still asks for a non-author review of this commit, and says who gave it', () => {
  const gate = read('.github/workflows/review-gate-review.yml');
  expect(gate).toContain('if [ "$who" = "$AUTHOR" ]; then continue; fi');
  expect(gate).toContain('if [ "$sha" = "$HEAD" ]');
  expect(gate).toContain('<!-- review-gate -->');
  expect(gate).toContain('pull-requests: write');
});
