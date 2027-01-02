// The lines the second reviewer refuses on its own, whatever the model says. Each one is a thing
// the repository's standards already forbid, and each one is visible in a diff without any
// judgement. They live in their own file so a test can feed them a diff and check the answer.
// The lines this reviewer refuses on its own, whatever the model says. Each one is a thing the
// repository's standards already forbid, and each one is visible in the diff without any judgement.
const RULES = [
  { re: /console\.(log|debug)\(/, what: 'Debug output left in the code.' },
  { re: /\bdebugger\b/, what: 'A debugger statement left in the code.' },
  { re: /\b(TODO|FIXME)\b/, what: 'A TODO or FIXME was added rather than done.' },
  { re: /\beval\s*\(/, what: 'eval() runs whatever string it is handed.' },
  {
    re: /dangerouslySetInnerHTML|\.innerHTML\s*=/,
    what: 'HTML is written straight into the page.',
  },
  { re: /catch\s*(\([^)]*\))?\s*\{\s*\}/, what: 'An empty catch swallows the error.' },
  { re: /-----BEGIN [A-Z ]*PRIVATE KEY-----/, what: 'A private key is in the diff.' },
  {
    re: /\b(ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|sntryu_[A-Za-z0-9]{20,})/,
    what: 'Something shaped like an access token is in the diff.',
  },
];

// Every added line of the diff, checked against the rules. The file comes from the "+++ b/" header
// that git writes above each file's lines.
function addedLines(diff) {
  const found = [];
  let file = '';
  for (const line of diff.split('\n')) {
    const header = line.match(/^\+\+\+ b\/(.+)$/);
    if (header) {
      file = header[1];
      continue;
    }
    if (!line.startsWith('+') || line.startsWith('+++')) continue;
    for (const rule of RULES) {
      if (rule.re.test(line)) {
        found.push({ file, line: line.slice(1).trim().slice(0, 120), what: rule.what });
      }
    }
  }
  return found;
}

module.exports = { RULES, addedLines };
