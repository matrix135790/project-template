# Changelog

Every change to this project gets a line here, in the same pull request that makes it. Newest first.
The format is [Keep a Changelog](https://keepachangelog.com/en/1.1.0/); the versions are
[semantic](https://semver.org/), and [RELEASES.md](RELEASES.md) says how one is cut.

## [Unreleased]

### Added

- Thirteen more sources in the engineering standards, ES-77 to ES-113, and `COVERAGE.md`: the rules
  each source produced and the significant ideas no rule covers yet. With the four in the line below,
  seventeen sources were added today.
- Four more sources in the engineering standards, with rules ES-64 to ES-76: usability from _Don't
  Make Me Think_, performance from _High Performance Browser Networking_, security from the OWASP Top
  10, and test-first from _Test Driven Development_. Each rule names its check or says human review.
- `PRODUCTION.md` and the production gate: merging publishes to staging, and production moves only
  when a person runs the `deploy` workflow and types `PROMOTE`. A `rollback` workflow goes back to a
  tag or commit through the same publish path.
- Six phone profiles, a slow-3G profile and a keyboard-only test in the test suite.
- The fifteen company rules at the top of the engineering standards, in the owner's wording, and the
  six controls with what enforces each one, what has been proven, and what is still missing.
- `ENGINEERING-STANDARDS.md` and `ENGINEERING-STANDARDS.ar.md`: sixty engineering rules taken
  from the fifteen classic programming books, with the twelve review questions and a map from a
  problem to the book that answers it. `AGENTS.md` sends every agent to them before it touches code.
- `AGENTS.md` with the project rules for agents.
- The template itself: one page, one test, and the pipeline that checks both.
- markdownlint with a config for these docs, run as the `Markdown` check on every pull request.

## [0.1.0] - 2026-12-28

### Added

- The page (`index.html`), served locally by `serve.js`.
- Browser tests at two phone sizes, an accessibility scan with axe-core, and the same tests against
  the built site.
- Workflows: `test`, `secrets` (gitleaks), `lighthouse` (Lighthouse CI gate), `deploy` (GitHub Pages).
- Dependabot for npm packages and actions, Prettier, ESLint with the bug-catching rules,
  html-validate for the page's structure and accessibility, and a gitleaks config.
- Docs: this changelog, `GUIDE.md`, `DEFINITION-OF-DONE.md`, `RELEASES.md`, `PRIVACY.md`, `TERMS.md`.
- Issue templates for a client request and a bug, and the label set in `.github/LABELS.md`.

### Notes

- A project made from this template starts its own history here. Replace the `0.1.0` section with the
  project's first real entry.
- Pages is a repository setting: turn it on once per project (Settings → Pages → Source: GitHub
  Actions). The workflow token cannot create the Pages site, so the first deploy fails until it is on.
