// The lines the second reviewer refuses on its own, whatever the model says. Each one is a thing
// the repository's standards already forbid, and each one is visible in a diff without any
// judgement. They live in their own file so a test can feed them a diff and check the answer.
// The lines this reviewer refuses on its own, whatever the model says. Each one is a thing the
// repository's standards already forbid, and each one is visible in the diff without any judgement.
const RULES = [
  { re: /console\.(log|debug)\(/, what: 'Debug output left in the code.' },
  { re: /\bdebugger\b/, what: 'A debugger statement left in the code.' },
  // A TODO only counts where it is a comment in code. The word in a document is prose, and a
  // standards file that describes a planted TODO must not be read as one.
  {
    re: /(\/\/|#|\/\*|<!--)\s*(TODO|FIXME)\b/,
    what: 'A TODO or FIXME comment was added rather than done.',
    codeOnly: true,
  },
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
    const isDoc = /\.(md|markdown|txt|rst)$/i.test(file);
    const body = line.slice(1);
    for (const rule of RULES) {
      if (rule.codeOnly && isDoc) continue;
      if (rule.re.test(body)) {
        found.push({ file, line: body.trim().slice(0, 120), what: rule.what });
      }
    }
  }
  return found;
}

module.exports = { RULES, addedLines };
