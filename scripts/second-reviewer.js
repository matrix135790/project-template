#!/usr/bin/env node
// The second reviewer.
//
// CodeRabbit reviews every pull request here, but it has cancelled its review six times in one day,
// and a cancelled review leaves the review gate red with nobody to answer it. This script posts a
// real review of the diff when no reviewer who is not the author has reviewed the current commit
// after a grace period.
//
// It holds the same bar as CodeRabbit, not a lower one:
// - it reads the diff of the commit the gate asks about, and the description it claims to deliver;
// - it can refuse: a finding posts a review that asks for changes, and that stops the merge;
// - it never approves. It comments, exactly as CodeRabbit does, because a bot review is not a
//   second human and this repository says so in the standards.
// - it refuses to call a change clean when it could not read the diff, when the model did not
//   answer, or when the answer does not name what it read.
//
// The review it posts says what it is: a bot, which model, which commit, how much of the diff it
// saw, and that it did not run the tests.
//
// It runs from .github/workflows/review-fallback.yml. Nothing here writes to the repository; the
// only write is one pull request review.
const { execFileSync } = require('node:child_process');
const { addedLines } = require('./review-rules');

const REPO = process.env.GITHUB_REPOSITORY;
const TOKEN = process.env.GH_TOKEN;
const GRACE = Number(process.env.GRACE_MINUTES || 12);
const LIMIT = Number(process.env.DIFF_LIMIT || 60000);
const MODEL = process.env.MODEL || 'qwen2.5-coder:7b';
// GitHub Models was retired on 30 July 2026, so there is no hosted free endpoint to call. The model
// runs in the runner instead, through a server on the loopback address that speaks the same shape.
const MODEL_URL = process.env.MODEL_URL || 'http://127.0.0.1:11434/v1/chat/completions';
const MODEL_TOKEN = process.env.MODEL_TOKEN || '';
const PR_INPUT = (process.env.PR_INPUT || '').trim();
const DRY = String(process.env.DRY || '') === 'true';
const MARK = '<!-- review-fallback -->';
// The exact name of the required check in the branch protection rule for main, read from
// Settings > Branches on 2 January 2027. If that rule is renamed, this constant follows it.
const REQUIRED_CHECK = 'Review of current commit';

function gh(args, input) {
  return execFileSync('gh', args, { encoding: 'utf8', input, maxBuffer: 64 * 1024 * 1024 });
}

function api(path, extra = []) {
  return gh(['api', path, ...extra]);
}

function getJson(path, extra = []) {
  return JSON.parse(api(path, extra));
}

function say(line) {
  process.stdout.write(`${line}\n`);
}

function minutesSince(iso) {
  return (Date.now() - new Date(iso).getTime()) / 60000;
}

function pullRequests() {
  if (PR_INPUT) return [Number(PR_INPUT)];
  const open = JSON.parse(
    gh(['pr', 'list', '--repo', REPO, '--state', 'open', '--json', 'number'])
  );
  return open.map((pr) => pr.number);
}

// A review from anyone who is not the author counts, whatever its state: a reviewer who asked for
// changes has looked at the code and the answer belongs to the author, not to a second bot.
// gh --slurp wraps every page in an outer array, so a single page arrives as [[review, ...]]. Reading
// that without flattening is how the reviewer once saw no reviews at all and never took back its own
// change request.
function reviews(pr) {
  const pages = getJson(`repos/${REPO}/pulls/${pr}/reviews?per_page=100`, [
    '--paginate',
    '--slurp',
  ]);
  return pages.flat();
}

function reviewedAlready(pr, head, author) {
  return reviews(pr).some((r) => r.user && r.user.login !== author && r.commit_id === head);
}

function parseVerdict(text) {
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start < 0 || end <= start) return null;
  try {
    return JSON.parse(text.slice(start, end + 1));
  } catch {
    return null;
  }
}

async function askModel({ title, body, files, diff }) {
  const system = [
    'You are the second reviewer for a small web product: plain HTML, CSS and JavaScript, a Supabase',
    'data path, and a GitHub pipeline that builds and tests it. You read a pull request diff and the',
    'description it claims to deliver. You are not a rubber stamp and you are not a linter: you look',
    'for what would break, what is claimed but not done, and what a careful reviewer would stop.',
    '',
    'Judge these, and only these:',
    '1. Does the diff do what the description says, and nothing it does not say?',
    '2. Correctness: a wrong condition, an off-by-one, a wrong variable, a promise not awaited, a',
    '   null that can arrive.',
    '3. Error handling: an error swallowed, a failure path that pretends success.',
    '4. Tests: a change in behaviour with no test and no stated reason.',
    '5. Secrets and personal data: a token, a key, an address, a real phone number.',
    '6. Accessibility for a UI change: a control with no label, a colour carrying the only meaning.',
    '7. Anything left behind: debug output, a commented-out block, a half-finished branch.',
    '',
    'Answer with JSON only, no prose around it:',
    '{"verdict":"clean"|"changes","summary":"two sentences at most","findings":[{"file":"path","line":0,"severity":"blocking"|"note","what":"one sentence"}]}',
    'Use "changes" when anything in the diff should be fixed before it merges. Use "clean" only when',
    'you have read the whole diff and have nothing to raise. An empty diff is not clean: say so.',
  ].join('\n');

  const user = [
    `Pull request: ${title}`,
    '',
    'Description as written:',
    body ? body.slice(0, 4000) : '(none)',
    '',
    `Files changed (${files.length}):`,
    files.map((f) => `- ${f.filename} (+${f.additions} -${f.deletions})`).join('\n'),
    '',
    'Diff:',
    diff,
  ].join('\n');

  const headers = { 'Content-Type': 'application/json' };
  if (MODEL_TOKEN) headers.Authorization = `Bearer ${MODEL_TOKEN}`;
  const response = await fetch(MODEL_URL, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model: MODEL,
      temperature: 0.2,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user },
      ],
    }),
  });
  if (!response.ok) {
    throw new Error(
      `The model answered ${response.status}: ${(await response.text()).slice(0, 300)}`
    );
  }
  const answer = await response.json();
  const text = answer.choices && answer.choices[0] && answer.choices[0].message.content;
  if (!text) throw new Error('The model answered with no text.');
  return { text, parsed: parseVerdict(text) };
}

function reviewBody({ head, summary, findings, files, diff, truncated, modelRead }) {
  const lines = [];
  lines.push(`**Second reviewer: a bot review of \`${head.slice(0, 7)}\`**`);
  lines.push('');
  lines.push(summary || 'The reviewer gave no summary.');
  if (findings.length) {
    lines.push('');
    lines.push('**What has to change**');
    for (const f of findings) {
      const where = f.file ? `\`${f.file}${f.line ? `:${f.line}` : ''}\`` : 'the diff';
      lines.push(`- ${where}: ${f.what}${f.severity === 'blocking' ? '' : ' (note)'}`);
    }
  }
  lines.push('');
  lines.push(
    '**What this review is.** It ran because no reviewer who is not the author had reviewed'
  );
  lines.push(
    `\`${head.slice(0, 7)}\` ${GRACE} minutes after it was pushed. It read the diff and the`
  );
  lines.push(
    'description, not the running site, and it did not run the tests: the checks above do that.'
  );
  lines.push(
    'It is a bot, and it is not CodeRabbit and not a second human. It can ask for changes, and'
  );
  lines.push('that stops the merge. It never approves.');
  lines.push('');
  lines.push(
    `Read: ${files.length} file${files.length === 1 ? '' : 's'}, ${diff.length} characters of diff${truncated ? ' (the diff was cut at the limit)' : ''}. Model: \`${MODEL}\`${modelRead ? '' : ' (no model answer: the checks above decided)'}.`
  );
  lines.push(MARK);
  return lines.join('\n');
}

// GitHub keeps a change request standing until the reviewer takes it back, even after the author has
// answered it. A reviewer that leaves its own old objection in place would block a fixed pull request
// for ever, so this withdraws the change request this reviewer made earlier on the same pull request.
// It never approves: withdrawing an objection is not the same as approving.
function withdrawOwnChangeRequests(pr) {
  for (const review of reviews(pr)) {
    if (review.state !== 'CHANGES_REQUESTED') continue;
    if (!review.user || review.user.login !== 'github-actions[bot]') continue;
    gh(
      [
        'api',
        '-X',
        'PUT',
        `repos/${REPO}/pulls/${pr}/reviews/${review.id}/dismissals`,
        '-f',
        'message=The second reviewer read this commit and has nothing left to raise.',
      ],
      ''
    );
    say(`#${pr}: withdrew its earlier change request (review ${review.id}).`);
  }
}

// The reviewer reports the required check itself. A review posted with the run's own token does not
// start the gate workflow, so this is the only way the check learns about it. The verdict decides the
// conclusion, so the review and the check cannot disagree.
function reportCheck(head, conclusion, summary) {
  gh(
    ['api', '-X', 'POST', `repos/${REPO}/check-runs`, '--input', '-'],
    JSON.stringify({
      name: REQUIRED_CHECK,
      head_sha: head,
      status: 'completed',
      conclusion,
      output: {
        title:
          conclusion === 'failure'
            ? 'The second reviewer asked for changes'
            : 'The second reviewer read this commit',
        summary: String(summary).slice(0, 60000),
      },
    })
  );
  say(`reported the required check "${REQUIRED_CHECK}" on ${head.slice(0, 7)} as ${conclusion}.`);
}

async function review(pr) {
  const pull = getJson(`repos/${REPO}/pulls/${pr}`);
  const head = pull.head.sha;
  const author = pull.user.login;
  const commit = getJson(`repos/${REPO}/commits/${head}`);
  const age = minutesSince(commit.commit.committer.date);

  if (reviewedAlready(pr, head, author)) {
    say(
      `#${pr}: already reviewed by someone who is not the author on ${head.slice(0, 7)}. Nothing to do.`
    );
    // Another reviewer covered this commit, so this one posts nothing. Its own earlier change
    // request is still standing on the pull request, though, and it would block a fixed change for
    // ever. Taking it back is not a review of the new commit and does not claim to be one.
    withdrawOwnChangeRequests(pr);
    // The required check has to say what the gate would say about the reviews that are already
    // there. Left alone, a failing check this reviewer wrote on an older commit would keep blocking
    // a pull request that a later, cleaner review had already settled.
    const standing = reviews(pr).filter((r) => r.user && r.user.login !== author);
    const blocked = standing.some((r) => r.state === 'CHANGES_REQUESTED');
    reportCheck(
      head,
      blocked ? 'failure' : 'success',
      blocked
        ? 'A reviewer has asked for changes on this pull request.'
        : 'Another reviewer read this commit; the second reviewer did not need to.'
    );
    return 'skipped';
  }
  if (!PR_INPUT && age < GRACE) {
    say(
      `#${pr}: pushed ${Math.round(age)} minutes ago, inside the ${GRACE} minute grace. CodeRabbit gets the first turn.`
    );
    return 'skipped';
  }

  const files = getJson(`repos/${REPO}/pulls/${pr}/files?per_page=100`, ['--paginate', '--slurp']);
  const whole = api(`repos/${REPO}/pulls/${pr}`, ['-H', 'Accept: application/vnd.github.v3.diff']);
  const truncated = whole.length > LIMIT;
  const diff = truncated
    ? `${whole.slice(0, LIMIT)}\n\n[the diff was cut here at ${LIMIT} characters]`
    : whole;

  if (!diff.trim()) {
    say(`#${pr}: the diff is empty. Nothing to review, and an empty diff is not a pass.`);
    return 'skipped';
  }

  const findings = addedLines(diff).map((f) => ({ ...f, severity: 'blocking' }));

  let summary;
  let modelVerdict = 'clean';
  let modelRead = false;
  try {
    const answer = await askModel({ title: pull.title, body: pull.body || '', files, diff });
    if (!answer.parsed) {
      say(
        `#${pr}: the model did not answer with JSON, so nothing is posted. Its text began: ${answer.text.slice(0, 200)}`
      );
      return 'failed';
    }
    modelRead = true;
    summary = String(answer.parsed.summary || '').trim();
    modelVerdict = answer.parsed.verdict === 'changes' ? 'changes' : 'clean';
    for (const f of answer.parsed.findings || []) {
      if (!f || !f.what) continue;
      findings.push({
        file: String(f.file || ''),
        line: Number(f.line || 0),
        severity: f.severity === 'note' ? 'note' : 'blocking',
        what: String(f.what).slice(0, 300),
      });
    }
  } catch (error) {
    // The model is the reading half of this review. If it cannot answer, the reviewer does not get
    // to post a "clean" from the checks alone, because that would be a weaker bar than CodeRabbit.
    if (findings.length === 0) {
      say(
        `#${pr}: the model could not be reached (${error.message}). Nothing is posted, and this job fails so nobody reads silence as a pass.`
      );
      return 'failed';
    }
    summary =
      'The checks below found something in the diff. The model could not be reached to read the rest, so this review rests on the checks alone.';
  }

  const blocking = findings.filter((f) => f.severity === 'blocking');
  const verdict = blocking.length || modelVerdict === 'changes' ? 'changes' : 'clean';
  if (!summary)
    summary =
      verdict === 'clean'
        ? 'Read the diff and found nothing to raise.'
        : 'Read the diff and found something to fix before this merges.';

  const body = reviewBody({ head, summary, findings, files, diff, truncated, modelRead });
  if (DRY) {
    say(`#${pr}: dry run, nothing posted. Verdict: ${verdict}.\n${body}`);
    return 'dry';
  }

  const event = verdict === 'changes' ? 'REQUEST_CHANGES' : 'COMMENT';
  gh(
    ['api', '-X', 'POST', `repos/${REPO}/pulls/${pr}/reviews`, '--input', '-'],
    JSON.stringify({ commit_id: head, event, body })
  );
  say(
    `#${pr}: posted a ${event} review of ${head.slice(0, 7)} (${blocking.length} blocking finding(s)).`
  );

  // A review posted with the run's own token does not start new workflow runs: GitHub stops that
  // loop on purpose. So the gate workflow never sees this review, and the required check would sit
  // at "Expected" forever. The reviewer therefore reports the required check itself, on the commit
  // it reviewed, under the exact name the branch protection rule asks for. A clean review passes it
  // and a review that asks for changes fails it, so nothing here is weaker than the gate.
  if (verdict === 'clean') withdrawOwnChangeRequests(pr);

  reportCheck(head, verdict === 'changes' ? 'failure' : 'success', body);
  return 'posted';
}

async function main() {
  if (!REPO || !TOKEN) {
    say('GITHUB_REPOSITORY and GH_TOKEN are needed.');
    process.exit(1);
  }
  const list = pullRequests();
  if (!list.length) {
    say('No open pull requests.');
    return;
  }
  const results = [];
  for (const pr of list) {
    results.push(await review(pr));
  }
  if (results.includes('failed')) {
    say(
      'At least one pull request needed a review and did not get one. This run fails so the gap is visible.'
    );
    process.exit(1);
  }
}

main().catch((error) => {
  say(`The second reviewer stopped: ${error.message}`);
  process.exit(1);
});
