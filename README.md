# project-template

A starting point for client projects. One page, one test, and the checks that keep a project honest
from its first commit: tests in a real browser at phone sizes, an accessibility scan, a secret scan, a
speed gate, and an automatic deploy. A new project starts ready instead of from zero.

Use it as a GitHub template: **Use this template → Create a new repository**. The first push runs the
whole pipeline on the new repository without a single edit.

## Start a project from it

1. On GitHub: **Use this template → Create a new repository**. Public unless the client's work has to
   stay private.
2. Clone it and install:

   ```
   git clone https://github.com/matrix135790/<new-project>.git
   cd <new-project>
   npm ci
   npx playwright install chromium
   ```

3. Run it: `npm start` opens the page at http://127.0.0.1:4173, `npm test` runs the checks.
4. Work through [Make it yours](#make-it-yours) before the first client sees anything.
5. Turn on the deploy: the `deploy` workflow enables GitHub Pages itself on the first push to `main`.
   The site lands at `https://<owner>.github.io/<new-project>/`.

## What is in the box

| Path                           | What it is                                                            |
| ------------------------------ | --------------------------------------------------------------------- |
| `index.html`                   | One page, with the styles and script inline. Replace it with the app. |
| `serve.js`                     | Static server with no dependencies, so `npm test` runs anywhere.      |
| `tests/app.spec.js`            | A test that drives the page the way a person does.                    |
| `tests/a11y.spec.js`           | axe-core scan; serious and critical findings fail the run.            |
| `playwright.config.js`         | Two phone projects: Pixel 7 and iPhone 13.                            |
| `playwright.site.config.js`    | The same tests against the built site in `_site`.                     |
| `scripts/build.js`             | Minifies the page and renders the docs into `_site`.                  |
| `scripts/lighthouse-scores.js` | Prints the measured scores into the CI log.                           |
| `scripts/setup-labels.sh`      | Creates the label set in a new project.                               |
| `.github/workflows/`           | `test`, `secrets`, `lighthouse`, `deploy`.                            |
| `.github/ISSUE_TEMPLATE/`      | Client request and bug forms.                                         |
| `.github/LABELS.md`            | The labels and how an issue moves.                                    |
| `.github/dependabot.yml`       | Weekly updates for npm packages and actions.                          |
| `DEFINITION-OF-DONE.md`        | What must be true before anything ships.                              |
| `RELEASES.md`                  | Version tags, and what a release contains.                            |
| `GUIDE.md`                     | Day-to-day: run it, change it, what to do when a check fails.         |

## The pipeline

Every workflow runs on the template itself and on every project made from it.

| Workflow     | Runs on                      | Fails when                                                                                 |
| ------------ | ---------------------------- | ------------------------------------------------------------------------------------------ |
| `test`       | push to `main`, pull request | a test fails on the sources or on the built site, or the formatting is off                 |
| `secrets`    | every push and pull request  | gitleaks finds a credential anywhere in the history                                        |
| `lighthouse` | push to `main`, pull request | performance < 0.90, accessibility < 0.95, best practices < 0.95, or the page passes 300 KB |
| `deploy`     | push to `main`, manual       | the tests fail, the build fails, or Pages cannot be published                              |

No workflow needs a secret or a paid plan. `deploy` publishes to GitHub Pages, which is free for
public repositories; `configure-pages` turns Pages on the first time, so nobody has to change a
setting by hand.

The pipeline is the point: a change that breaks a test, leaks a secret or makes the page slower does
not reach `main`. Keep it that way. If a check is wrong, fix the check in its own pull request and say
why in the description, instead of turning it off.

## Make it yours

Work through this list in the first hour of a new project. Nothing here is automatic.

- [ ] Replace "Project name" in `index.html` (title, description, header, heading) and in
      `tests/app.spec.js`, and delete the demo counter once the app has a real first screen.
- [ ] Set the repository description and topics on GitHub.
- [ ] Add the deploy address to this README and to `GUIDE.md`.
- [ ] Fill in `PRIVACY.md` and `TERMS.md` with the client's real details: what is stored, where, who
      to contact, and what the client is responsible for. Do not ship the placeholders.
- [ ] Decide on analytics, error reporting and cookies. If any is added, `PRIVACY.md` has to say so
      before the change ships.
- [ ] Add the client's icons (`icon-192.png`, `icon-512.png`, `apple-touch-icon.png`) and a
      `manifest.webmanifest` if the app is installable.
- [ ] Run `npm run labels` once, with the GitHub CLI signed in.
- [ ] Add the client's own screens to `SCREENS` in `tests/a11y.spec.js` as they are built, so the
      scan keeps covering the app.
- [ ] Give the project its own first version in `CHANGELOG.md` and cut `v0.1.0` (see
      [RELEASES.md](RELEASES.md)).

## Local setup

The same toolchain on every machine, installed from one script, so a new machine is not a day of
setup: **https://github.com/matrix135790/matrix-dev-setup**. Run it once, then the commands above work
as written. Node 22 is what CI uses; the toolchain installs that.

## Conventions

- **What "done" means** before anything ships: [DEFINITION-OF-DONE.md](DEFINITION-OF-DONE.md).
- **Releases**: version tags and what a release contains: [RELEASES.md](RELEASES.md).
- **Issues and labels**: [.github/LABELS.md](.github/LABELS.md).
- **History**: [CHANGELOG.md](CHANGELOG.md) gets a line for every change, in the same commit that
  makes it.

## Docs

- [GUIDE.md](GUIDE.md): run the project, change it, and what to do when a check fails.
- [DEFINITION-OF-DONE.md](DEFINITION-OF-DONE.md): what must be true before anything ships.
- [RELEASES.md](RELEASES.md): how a version is tagged and released.
- [CHANGELOG.md](CHANGELOG.md): what changed, and when.
- [PRIVACY.md](PRIVACY.md) and [TERMS.md](TERMS.md): the client-facing pages, to be filled in.
