# Engineering standards

The rules this shop builds software by, taken from fifteen classic programming books and four more
sources, and turned into things a person can check. `AGENTS.md` sends every agent here before it touches code.

The rules are numbered so a pull request, a review or an issue can cite one: "this change breaks
ES-40". A rule carries its weight:

- **Must**: a pull request that breaks it does not merge.
- **Should**: a pull request that breaks it says why, in the description.
- **Never**: no exception. The pull request is closed.

Every rule ends with the check that blocks it, or with `Check: human review` when no automatic check
can see it. The checks are the ones this repository runs on every pull request:

- **Test**: Playwright in a real browser at two phone sizes, on the sources and on the build,
  then Prettier's format check and ESLint.
- **HTML**: html-validate, the page's structure and its accessibility.
- **Markdown**: markdownlint, these docs.
- **Lighthouse**: performance, accessibility, best practices and page weight.
- **ShellCheck**: the shell scripts.
- **Semgrep**: its default rule set over the whole repository.
- **Trivy**: dependency lockfiles, high and critical vulnerabilities that have a fix.
- **Scan history for secrets**: gitleaks twice, the incoming changes and then the whole history.

`Check: Test` means the behaviour is covered by the tests ES-32 requires. If a rule says Test and no
test covers it yet, the rule is not enforced yet: say so in the pull request instead of trusting the
label.

One honesty note: we do not hold the text of these books, only their principles, in our words. Where
a rule and its book disagree, the book wins. Open it.

## The fifteen company rules

The owner agreed these fifteen before the books were opened. They come first: everything numbered
below is the detail that carries them. Each one names the detailed rules behind it and the check
that blocks a merge.

- **1 · Understand before the code.** No change before someone has read the code and can say what it
  does. ES-01 to ES-06. Check: human review.
- **2 · Clear names and clear functions.** Every name says what the thing is, and every function does
  one thing. ES-16 to ES-19. Check: human review.
- **3 · No work without a test.** Nothing is called done before it has been tried. ES-32 to ES-37.
  Check: Test, on six phone profiles and a slow link.
- **4 · Review before merging.** New code is reviewed by a reviewer, and nobody merges alone. ES-55
  to ES-58. Check: human review today; the review gate is control C4 below and is not built yet.
- **5 · Every error gets fixed.** No known fault is left in place or worked around. ES-23, ES-29.
  Check: human review.
- **6 · Security.** No passwords or keys in the code, and an automatic check that blocks them.
  ES-30. Check: Scan history for secrets, both scans.
- **7 · Simplicity.** The least code that does the job, and extra complexity is refused. ES-05,
  ES-07, ES-12, ES-13, ES-17. Check: human review.
- **8 · Documentation and the log.** Every change is written down, and the rules themselves are a
  file in the project. ES-18, ES-58. Check: Markdown, and human review for the changelog line.
- **9 · Data.** A backup before any risky change, and no loss of the shop's work. ES-15, ES-38 to
  ES-43. Check: human review.
- **10 · Speed.** It opens fast and works on a weak phone and a bad connection. ES-44 to ES-47.
  Check: Lighthouse, and the slow-network test.
- **11 · Versions.** Every release has a number and a log, and any older release can be restored.
  ES-61. Check: the deploy and rollback workflows, and `RELEASES.md`.
- **12 · Compatibility.** It works on different screens and devices before we call it ready. ES-21,
  ES-33. Check: Test on six profiles, and HTML.
- **13 · The words inside the app.** Plain Egyptian Arabic, with no English or strange terms. ES-20.
  Check: human review.
- **14 · Privacy.** The shop's data belongs to the shop: no sharing and no other use. ES-62. Check:
  human review.
- **15 · When a customer has a problem.** Fix it fast, tell them, and write the cause down so it
  cannot repeat. ES-63. Check: human review.

## The six controls

Approved by the owner on 2 January 2027, at the maximum version, on free services only. Each one
says what enforces it and what has been proven. A control is not called working before a deliberate
break has shown it blocking.

**C1 · Staging before production.** Every change reaches staging first, and production moves only
when a person promotes it.

- Enforced by: the `matrix135790/project-template-staging` repository builds `main` every fifteen
  minutes and publishes it at <https://matrix135790.github.io/project-template-staging/>; the
  `deploy` workflow runs only when a person starts it and types `PROMOTE`.
- Proven: deploy run #23 was started with the wrong word and failed in six seconds with "Type
  PROMOTE to publish to production. Nothing was published"; the build and the publish were skipped.
- Limit: staging is about ten minutes behind a merge, because GitHub runs scheduled work late.

**C2 · Rollback.** One run back to a known-good version, and automatically when production is
unhealthy.

- Enforced by: the `rollback` workflow, which takes a tag or commit and the word `ROLLBACK` and
  publishes through the same path as a release; and the `health-check` workflow, which runs after
  every successful deploy, looks at the live site three times, and calls the rollback itself.
- Down, and therefore a rollback: an HTTP status of 400 or worse, or no answer at all within 10
  seconds, three checks in a row, 30 seconds apart. Slow (a 200 that takes over 2 seconds) is
  recorded and left to Lighthouse. One failed check rolls nothing back.
- The version it goes back to is the newest tag that is an ancestor of the commit the deploy
  recorded, and never that commit itself. If the record is missing, the job refuses and says a
  person has to decide, rather than guessing.
- Proven, the break: a run with `simulate_down=true` saw three checks with no answer, created the
  issue, called the rollback, and v0.1.0 was built, tested and published.
  <https://github.com/matrix135790/project-template/actions/runs/53284273940>
- Proven, the healthy path: a real deploy published, the health check ran on its own, found the site
  up, and rolled nothing back.
  <https://github.com/matrix135790/project-template/actions/runs/53281141124>
- Limit: the trigger is a check on the site's own address. It cannot see a site that answers 200
  while a feature is broken; that is what the tests and the error reporting are for.
- The error-rate half fires the same rollback. `health-check.yml` asks Sentry for the unresolved
  issues of the last hour and treats more than five as a rollback condition, and the job that starts
  the rollback now tests that output as well as `down`. Until #36 the job tested only `down`, so a
  break run reported the error count over the limit and then skipped the rollback; the condition and
  the issue text now read the same two outputs, and a test in `tests/workflows.spec.js` holds them
  together.

**C3 · Tests on real devices.** Several devices, screen sizes and Android versions, a slow network
and a screen reader.

- Enforced by: six phone profiles, a busy-3G profile, and a keyboard-only test, run on the sources
  and again on the built site.
- Proven: twenty-four tests green locally and in the pipeline.
- Limit: this is emulation, not physical devices. A fault that appears only on real hardware or in
  real Safari can still get through. The accessibility scan is not a screen reader, although the
  keyboard test walks the path a screen reader's user walks.

**C4 · Two approvals before merging.** A reviewer who is not the author, a check that the change
carries a test, and no self-merge.

- Enforced by: two required checks on `main`. `review-gate / Test or reason` fails a pull request
  that changes no file under `tests/` unless its description carries a line starting with
  `No test:` and the reason. `review-gate-review / Review of the current commit` fails unless
  someone who is not the author has reviewed the current commit, and a standing request for changes
  blocks the merge whatever commit it was made on.
- Proven, the break: a pull request with no review failed with "Nobody has reviewed this pull
  request", and the required check kept the merge button closed until a review arrived.
  <https://github.com/matrix135790/project-template/actions/runs/53266774693>
- Two reviewers can satisfy the review rule, and the pull request says which one did. CodeRabbit has
  the first turn. When it cancels, `review-fallback.yml` reviews the diff itself twelve minutes after
  a push: a model runs inside the runner (`qwen2.5-coder:7b`, pulled once and cached), reads the diff
  and the description, refuses on its own for the lines the standards forbid, can ask for changes,
  never approves, and posts nothing and fails when it cannot form a verdict. It reports the required
  check itself, because a review posted with the run's own token does not start the gate workflow.
- Proven, the fallback, on a pull request where CodeRabbit was paused: a planted TODO got a change
  request naming the file and the line, the corrected commit got a clean review, and that review
  satisfied the required check and let the merge through.
  <https://github.com/matrix135790/project-template/actions/runs/53340353027>
  <https://github.com/matrix135790/project-template/actions/runs/53341249289>
  <https://github.com/matrix135790/project-template/actions/runs/53344055558>
- Limit: the fallback reads a diff with a seven billion parameter model on a free runner. It is a
  second reading, not a better one than CodeRabbit's, and the run costs about three minutes.
- Limit, written plainly: the second approval is a **bot review, not a second human**. There is one
  GitHub account and the agents act as it, so GitHub cannot produce two human approvals. CodeRabbit
  is a reviewer that is not the author, and the workflow says so in its own comments.
- Limit: CodeRabbit submits comment reviews, not approvals, so a comment review is what qualifies.
  The gate does not pretend otherwise.

**C5 · Watching after a release.** An alert the moment something breaks, an alert when it slows
down, and every error traced to its cause.

- Enforced by: the status page at
  <https://matrix135790.github.io/project-template-staging/status/>, which refreshes every fifteen
  minutes with production's real state; and an uptime monitor on
  <https://matrix135790.github.io/project-template/> checking every five minutes, with one email to
  `matrix135790.m@gmail.com` when the site goes down and no repeat alerts.
  <https://dashboard.uptimerobot.com/monitors/805245509>
- Proven: the monitor was created and its first checks are recorded on the dashboard. The status page
  was read and shows the checks it runs.
- Sentry is connected. The project `project-template` exists, an auth token is in the vault, and
  `health-check.yml` asks Sentry for the unresolved issues of the last hour and treats more than five
  as a rollback condition (`ERROR_LIMIT`).
- Proven, the error-rate break: a run with `simulate_errors=true` forced the error count over the
  limit with `simulate_down` false, the rollback job ran, and v0.1.0 was built, tested and published
  again.
  <https://github.com/matrix135790/project-template/actions/runs/53297970796>
- Live, with the token in place: `SENTRY_AUTH_TOKEN` is a repository secret, and the check reads
  Sentry on every health run. A run that found nothing wrong says so and rolls nothing back:
  "Sentry answered 200. Unresolved issues seen in the last hour: 0 (limit 5)."
  <https://github.com/matrix135790/project-template/actions/runs/53350955419>
- The window is `firstSeen:-1h` in the search, not `statsPeriod`. The first live run answered 400
  "Invalid stats_period" with a perfectly good token, which is why the check now prints the status
  and the message Sentry gives instead of a bare -1.
- Limit: five-minute checks mean an outage can last five minutes before anyone is told.

**C6 · Coverage on the risky parts, and nothing else.** Money, the shift calculation and the data
path.

- Enforced by: `tests/coverage.spec.js`, run by the `Test` job on every pull request. It measures
  with Chrome's own precise coverage through the DevTools protocol Playwright already drives, counts
  each source position once using the innermost range, and compares the unrounded percentage with
  the floor.
- The floor is **60%**, not 100%. Sixty because one uncovered branch should not stop every small
  change, and because a module where more than a third of the executable bytes never ran is not
  tested enough to ship. It goes up as the risky modules get real tests. The file says the number
  and the reason, and `COVERAGE_MIN` changes it.
- The scope: `src/money*`, `src/shift*`, `src/data*` and the shipped app script. No such src file
  exists in this template yet, so today the gate measures the shipped script, and says so in its
  output. The scope narrows to the risky modules the moment they exist.
- Proven, the break: with the floor raised to 101, the Test job failed with "Coverage 100.0% is
  below the gate of 101%" and every step after it was skipped.
  <https://github.com/matrix135790/project-template/actions/runs/53284843618>
- Limit: this is line coverage, not proof of correctness. A line can run in a test that asserts
  nothing about it.

## 1. Before the first line

- **ES-01 · Must · Write the change in one sentence.** What the person does, and what changes. If the
  sentence needs "and", it is two changes. _Pragmatic Programmer._ Check: human review.
- **ES-02 · Must · Know why it works.** Code that passes by luck is a bug with a delay. If it works
  because of an order, a default or a timing, pin the reason with a test or make it explicit.
  _Pragmatic Programmer._ Check: human review.
- **ES-03 · Must · Tracer bullet first.** For anything new, get the thinnest end-to-end path working
  (screen, server, store, screen) before adding breadth. _Pragmatic Programmer._ Check: human review.
- **ES-04 · Should · A prototype is thrown away.** It may be merged only when the pull request says it
  is a prototype and names what replaces it. _Pragmatic Programmer_, _Mythical Man-Month._ Check:
  human review.
- **ES-05 · Never · Build the general case first.** Solve the case in front of you. The second real
  use is the signal to generalize, not the first imagined one. _Mythical Man-Month_ (second-system
  effect). Check: human review.
- **ES-06 · Should · Give an estimate as a range, and say what would change it.** _Mythical
  Man-Month._ Check: human review.

## 2. The shape of the code

- **ES-07 · Must · One module, one job.** If its description needs "and", it is two modules. _SICP_
  (abstraction barriers), _Code Complete_ (cohesion). Check: human review.
- **ES-08 · Must · Hide the decision that will change.** Where data lives, how it is sent, who signs a
  person in: one small interface in front, so a change lands in one place. _SICP_, _Design Patterns_
  (encapsulate what varies). Check: human review.
- **ES-09 · Must · A boundary takes and returns plain data.** Do not hand a caller a live object it
  can mutate behind your back. _Design Patterns_, _DDIA._ Check: human review.
- **ES-10 · Should · Compose, do not inherit.** No inheritance chain deeper than two. _Design
  Patterns._ Check: human review.
- **ES-11 · Must · A dependency is a written decision.** No new library without a line in the pull
  request saying what it does and why the code cannot do it in twenty lines. The other half: do not
  hand-write what a kept library does better, such as parsing, dates and cryptography. _Dragon Book._
  Check: Trivy blocks a dependency with a known fixable high or critical vulnerability; the written
  reason is human review.
- **ES-12 · Must · Duplicate knowledge, never rules.** Two copies of a rule become one. Two
  look-alike functions that will change for different reasons stay two. _Pragmatic Programmer_ (DRY),
  _Refactoring_ (rule of three). Check: human review.
- **ES-13 · Should · No pattern names in file names.** The vocabulary belongs in the pull request, not
  in `AbstractFactoryManager.js`. _Design Patterns._ Check: human review.
- **ES-14 · Must · Design every boundary for failure.** The network drops, storage is full, a response
  is slow. _DDIA_ (reliability), _OSTEP._ Check: human review.
- **ES-15 · Must · Data outlives code.** Choose the stored shape for the data, version it, and keep
  reading the old shape after the new one lands. _DDIA_ (schema evolution), _Database Internals._
  Check: human review.

## 3. Names and reading

- **ES-16 · Must · A name says what the thing is.** The same word at the definition and at the call
  site. No abbreviation except the ones the client uses, such as علبة and قريصة. _Clean Code_, _Code
  Complete._ Check: human review.
- **ES-17 · Must · One level of abstraction per function.** If describing it needs "and", split it.
  _Clean Code_, _Code Complete._ Check: human review.
- **ES-18 · Must · A comment explains why.** A comment that restates the code is deleted. A comment
  that records a constraint, a source or a surprise stays. _Clean Code_, _TAOCP_ (literate
  programming). Check: human review.
- **ES-19 · Should · Nesting stops at three.** Guard clauses instead of else-chains. _Code Complete._
  Check: human review.
- **ES-20 · Must · Arabic for the person, English for the machine.** Every word the client reads is
  plain Egyptian Arabic with no English mixed in; every name, comment and commit message is English.
  `AGENTS.md`. Check: human review.
- **ES-21 · Must · The page a screen reader meets has the same structure as the one a person sees.**
  A heading that is a heading, a label on every control, an image with real alt text. _SICP_ (a
  program is a thing people read), _Code Complete._ Check: HTML, and Test through the axe scan.
- **ES-22 · Never · Argue about formatting.** Prettier writes it. Check: Test.

## 4. Correctness

- **ES-23 · Must · Handle an error where you can act on it.** Never swallow one silently, and never
  leave a catch that only logs on a path the person is waiting on. _Clean Code_, _Pragmatic
  Programmer_ (broken windows). Check: human review.
- **ES-24 · Must · Validate at the edge, trust inside.** Input from the person, from storage and from
  the network is checked once, at the door. _Code Complete_, _DDIA._ Check: human review.
- **ES-25 · Should · An assertion is not error handling.** It states what must be true; it stays in
  production only where a wrong value has to stop the app. _Code Complete._ Check: human review.
- **ES-26 · Must · "Saved" means saved.** The app says the work is saved only after the write is
  durable, and reads it back once. _OSTEP_ (fsync), _DDIA_ (durability). Check: Test, when the test
  covers the save.
- **ES-27 · Must · Money and counts are integers.** Piasters and packs, never floats, and the unit is
  part of the name: `pricePiasters`, `packsPerCarton`. _CS:APP_ (representation), _CLRS._ Check:
  human review.
- **ES-28 · Must · Test the empty, the zero and the last one.** The empty list, the first shift, the
  last item, two edits in the same second. _CLRS_ (invariants), _Code Complete._ Check: Test.
- **ES-29 · Never · Ship around a known bug.** Report it and fix it. A workaround that hides a fault
  is a second fault. `DEFINITION-OF-DONE.md`. Check: human review.
- **ES-30 · Never · A secret in the code, a log or a commit.** Keys and passwords live in the vault.
  Check: Scan history for secrets, both scans.
- **ES-31 · Never · Build a command, a query or a page out of a string a person typed.** Pass the
  value, not the text of the value. _Code Complete_, _DDIA._ Check: Semgrep, and human review for
  what it does not see.

## 5. Tests

- **ES-32 · Must · A test that would have failed before.** Every behaviour change carries one, or the
  pull request says in one line why it cannot. `DEFINITION-OF-DONE.md`, _Refactoring._ Check: human
  review, then Test runs it.
- **ES-33 · Must · Test through the door the person uses.** The real screen, at the size the client
  holds. _Working Effectively with Legacy Code._ Check: Test.
- **ES-34 · Must · A test names the behaviour, not the function.** When it fails, its message says
  what the person saw. _Code Complete._ Check: human review.
- **ES-35 · Never · Weaken an assertion to go green.** If the behaviour really changed, change the
  test in the same pull request and say why. `GUIDE.md`. Check: human review.
- **ES-36 · Must · No test depends on another test, on the clock or on the network.** Fix the clock
  and the fixture instead. _Code Complete_, _DDIA._ Check: Test, which fails on the flake it causes.
- **ES-37 · Must · Pin old code before you change it.** Untested code gets a characterization test
  first: what it does today, recorded, then the change. _Working Effectively with Legacy Code._ Check:
  human review.

## 6. Data

- **ES-38 · Must · Read the guarantee before you lean on it.** Isolation level, write path, and what a
  failed write leaves behind, before adding a retry or a cache. _DDIA_, _Database Internals._ Check:
  human review.
- **ES-39 · Must · A write that can repeat must be safe to repeat.** An idempotency key or a natural
  id on every create a person can double-submit. _DDIA_, _OSTEP._ Check: human review.
- **ES-40 · Must · One source of truth per fact.** A copy is derived, named as a copy, and rebuilt
  rather than edited. _Pragmatic Programmer_, _DDIA._ Check: human review.
- **ES-41 · Should · An index exists for a query that exists.** Never a speculative one, and never a
  full scan of a list that grows. _Database Internals_, _CLRS._ Check: human review.
- **ES-42 · Must · A backup is a restore that was tried.** An untested backup is a hope. _DDIA_,
  _OSTEP._ Check: human review.
- **ES-43 · Must · The client's data leaves in a file a person can open.** _DDIA_ (maintainability).
  Check: human review.

## 7. Speed

- **ES-44 · Must · Measure before and after.** A change made for speed carries both numbers in the
  pull request. _TAOCP_ (premature optimization), _CS:APP._ Check: human review.
- **ES-45 · Must · The right algorithm before fast code.** Say the cost out loud when it is not
  obviously small: "this reads every shift for every item". _CLRS_, _TAOCP._ Check: human review.
- **ES-46 · Must · The phone is the target.** Weight, first paint and locality beat clever code. The
  Lighthouse gate is the floor, not the goal. _CS:APP_ (memory hierarchy), _DDIA._ Check: Lighthouse.
- **ES-47 · Never · Trade reading for speed without the number.** _TAOCP._ Check: human review.

## 8. Concurrency and the machine

- **ES-48 · Must · Any two things can happen at once.** A second tab, a double tap, a retry from the
  network: the operation stays correct when it runs twice. _OSTEP_, _DDIA._ Check: Test.
- **ES-49 · Should · Know what a call costs.** A synchronous write, a round trip, a read of a whole
  table: say which one the code is doing. _CS:APP_, _OSTEP._ Check: human review.
- **ES-50 · Should · Wait on events, not on timers.** A poll loop is a last resort and says so in a
  comment. _OSTEP_ (scheduling). Check: human review.

## 9. Changing what exists

- **ES-51 · Must · One hat at a time.** A refactor commit changes no behaviour and says so; a
  behaviour change does not refactor. _Refactoring._ Check: human review.
- **ES-52 · Must · Small steps, green after each.** _Refactoring._ Check: Test, on every push.
- **ES-53 · Must · Find the seam first.** Before touching old code, name where a test can enter.
  _Working Effectively with Legacy Code._ Check: human review.
- **ES-54 · Should · Leave the file better, inside this change.** Unrelated cleanup gets its own pull
  request. _Clean Code_ (Boy Scout rule). Check: human review.

## 10. Working together

- **ES-55 · Must · One pull request, one reason.** A reviewer reads a reason, not a diff. _Mythical
  Man-Month._ Check: human review.
- **ES-56 · Must · One way to do a thing.** Conceptual integrity: a second way to save, sign in or
  count is a defect unless the first is removed. _Mythical Man-Month._ Check: human review.
- **ES-57 · Should · Fewer, sharper reviewers.** Adding people to a late change makes it later.
  _Mythical Man-Month_ (Brooks's law). Check: human review.
- **ES-58 · Must · Write the decision where the next person looks.** Pull request description first,
  then the doc, then the code comment. _Mythical Man-Month_, _Pragmatic Programmer._ Check: human
  review.
- **ES-59 · Should · Anything done twice becomes a script, and the script is checked.** _Pragmatic
  Programmer_ (automate). Check: ShellCheck.
- **ES-60 · Never · Expect a tool to save a weak process.** There is no silver bullet: quality is the
  checks and the discipline behind them. _Mythical Man-Month_ (No Silver Bullet). Check: human
  review.

## 11. The review questions

Twelve questions, asked of every pull request, in this order. The first "no" stops it.

1. Is it one change, described in one sentence?
2. Does a test fail before it and pass after?
3. Does it read as if one person wrote it, in names the client uses?
4. Is every new dependency explained?
5. Are the error paths handled where they can be acted on?
6. Is the stored data still readable by the old code, or is the migration written?
7. Does it hold on a phone, on the slowest connection we support?
8. Can it run twice without harm?
9. Is the client's text plain Egyptian Arabic, with no English in it?
10. Was anything turned off or weakened to make a check pass?
11. Is `CHANGELOG.md` updated in this pull request?
12. Would the next person know why, from what is written here?

## 12. Which book for which problem

- **"I do not know where to start"**: The Pragmatic Programmer.
- **"The design feels wrong"**: Code Complete, then SICP.
- **"This function is unreadable"**: Clean Code.
- **"It is slow"**: CLRS first, then CS:APP.
- **"It is slow, and I have measured"**: TAOCP.
- **"The data model is fighting me"**: Designing Data-Intensive Applications.
- **"The database is the bottleneck"**: Database Internals.
- **"It breaks only sometimes"**: OSTEP, then CS:APP.
- **"Nobody can change this code"**: Working Effectively with Legacy Code, then Refactoring.
- **"I need a parser or a small language"**: Compilers (the Dragon Book).
- **"Two of us built it two ways"**: The Mythical Man-Month.
- **"Which pattern is this?"**: Design Patterns.

## 13. What these books do not license

Four habits people take from these books by mistake, and the rule against each.

- **Abstraction nobody asked for.** A pattern, an interface or a factory added for a second use that
  does not exist yet. ES-05, ES-13.
- **Gold plating.** An optimization, a feature or a test for a case the client will not meet this
  year. ES-44, ES-47.
- **Rewriting instead of changing.** A rewrite throws away the tests and the knowledge with the code.
  ES-51, ES-52, ES-53.
- **Testing the inside.** A test that breaks when a private function is renamed tests the wrong thing.
  ES-34.

## 14. Releases, privacy and the customer

- **ES-61 · Must · Every release has a number, a log line and a way back.** `RELEASES.md` says how
  the tag is cut; the deploy and rollback workflows are the way back. _Mythical Man-Month_,
  _Pragmatic Programmer._ Check: human review for the number, the workflows for the way back.
- **ES-62 · Must · The client's data is the client's.** Collected for the app's job only, never
  shared, never used for anything else. _DDIA_ (maintainability). Check: human review.
- **ES-63 · Must · A customer's problem is written down with its cause.** Fix it fast, tell them,
  and record why it happened so it cannot repeat. _Code Complete_ (postmortems), `AGENTS.md`.
  Check: human review.

## 15. The fifteen books

1. _The Pragmatic Programmer_, Hunt and Thomas.
2. _Code Complete_, McConnell.
3. _Clean Code_, Martin.
4. _Structure and Interpretation of Computer Programs_, Abelson and Sussman.
5. _The Mythical Man-Month_, Brooks.
6. _The Art of Computer Programming_, Knuth.
7. _Introduction to Algorithms_, Cormen, Leiserson, Rivest and Stein.
8. _Compilers: Principles, Techniques and Tools_, Aho, Lam, Sethi and Ullman.
9. _Design Patterns_, Gamma, Helm, Johnson and Vlissides.
10. _Refactoring_, Fowler.
11. _Designing Data-Intensive Applications_, Kleppmann.
12. _Computer Systems: A Programmer's Perspective_, Bryant and O'Hallaron.
13. _Operating Systems: Three Easy Pieces_, Arpaci-Dusseau.
14. _Working Effectively with Legacy Code_, Feathers.
15. _Database Internals_, Petrov.

## 16. Four more sources

Four sources the owner added on 2 January 2027, after the books. They are not books to read cover to
cover: three are references you check against, and one is a discipline. Their rules carry the same
weight, name the same kind of check, and sit alongside everything above.

### Usability, from _Don't Make Me Think_ (Steve Krug)

- **ES-64 · Must · A screen explains itself.** If a person has to be told how to use it, the screen is
  wrong, not the person. _Don't Make Me Think._ Check: human review.
- **ES-65 · Must · One obvious next action per screen.** Two equal buttons is a question, and a
  question at the wrong moment is a lost sale. _Don't Make Me Think._ Check: human review.
- **ES-66 · Should · Cut the words, then cut them again.** Every word the client reads has to earn the
  space it takes. _Don't Make Me Think._ Check: human review.

### Performance, from _High Performance Browser Networking_ (Ilya Grigorik)

- **ES-67 · Must · Fewer bytes and fewer requests before clever code.** The budget is the page's
  weight, not the profiler's opinion. _High Performance Browser Networking._ Check: Lighthouse.
- **ES-68 · Must · Design for the slow link, not the office link.** A page is ready when it is usable
  at 3G latency on a weak phone. _High Performance Browser Networking._ Check: Test, the slow-network
  test.
- **ES-69 · Should · Cache what never changes, and never cache what does.** A stale file that cannot
  be refreshed is worse than a slow one. _High Performance Browser Networking._ Check: human review.

### Security, from the OWASP Top 10

- **ES-70 · Never · Trust input from a person or from the network.** Validate it, encode it on the way
  out, and pass it as a parameter rather than as text. _OWASP Top 10_ (injection, cross-site
  scripting). Check: Semgrep, and human review for what it does not see.
- **ES-71 · Never · Check access only in the screen.** Every action is authorised where it is
  performed, not only where it is drawn. _OWASP Top 10_ (broken access control). Check: human review.
- **ES-72 · Never · Let a secret or a stack trace reach the page.** The error the person sees is a
  sentence; the detail goes to the log. _OWASP Top 10_ (security misconfiguration). Check: Scan
  history for secrets, and human review.
- **ES-73 · Must · Keep dependencies current.** A known vulnerable version blocks the merge instead of
  waiting for a review to notice it. _OWASP Top 10_ (vulnerable and outdated components). Check:
  Trivy, and Dependabot's weekly pull requests.

### Test-first, from _Test Driven Development: By Example_ (Kent Beck)

- **ES-74 · Must · Write the failing test first.** Red, green, refactor, in that order. A test written
  afterwards proves the code does what it does, not that it does what was wanted. _Test Driven
  Development._ Check: human review.
- **ES-75 · Must · Take the smallest step that turns the test green, then clean up.** _Test Driven
  Development._ Check: human review.
- **ES-76 · Must · A bug gets a test that reproduces it before the fix.** The test is the proof the
  bug was understood, and the reason it cannot come back quietly. _Test Driven Development._ Check:
  human review, then Test runs it.

These four are references, not reading: the OWASP list is checked against every form and every
endpoint, the performance book is the reason behind the byte budget, Krug is the reason a screen is
allowed to be simple, and Beck is the order the work is done in.

## 17. Ten more sources

Ten more sources the owner added on 2 January 2027, in two batches of five. They are about the business
around the code as much as the code: what to build, what to charge, what to sign, what to write, and
how to keep people from burning out. Same shape as everything above: weight, source, check.

### Estimating, from _Software Estimation_ (Steve McConnell)

- **ES-77 · Must · An estimate is a range with a confidence, never a single date.** "Three to five
  weeks, most likely four" is an estimate; "four weeks" is a promise nobody can keep. _Software
  Estimation._ Check: human review.
- **ES-78 · Should · Estimate from what happened before, not from what you hope.** The last three
  projects are the evidence; write the number down when the work ends. _Software Estimation._ Check:
  human review.
- **ES-79 · Must · An estimate only becomes a commitment when the person who carries the risk says
  so.** _Software Estimation._ Check: human review.

### Negotiating, from _Never Split the Difference_ (Chris Voss)

- **ES-80 · Must · Ask a calibrated question instead of arguing.** "How am I supposed to do that at
  that price?" invites a real answer; "that is too cheap" invites a fight. _Never Split the
  Difference._ Check: human review.
- **ES-81 · Should · Let the other side say no first.** A no is the beginning of a negotiation, not
  the end of it. _Never Split the Difference._ Check: human review.
- **ES-82 · Never · Split the difference on price.** Half of a wrong price is still a wrong price.
  _Never Split the Difference._ Check: human review.

### Mobile first, from _Mobile First_ (Luke Wroblewski)

- **ES-83 · Must · Design the smallest screen first.** What survives 320 pixels is what the app is
  really about; everything else is added back deliberately. _Mobile First._ Check: Test, on the
  smallest profile.
- **ES-84 · Must · One primary action per screen.** The second action is smaller, or it waits.
  _Mobile First._ Check: human review.
- **ES-85 · Should · Content before decoration.** Decide what the screen says before how it looks.
  _Mobile First._ Check: human review.

### Documentation, from _Docs for Developers_

- **ES-86 · Must · A guide answers the question the reader actually has.** Written in the reader's
  words, not in the system's. _Docs for Developers._ Check: human review.
- **ES-87 · Must · Every code sample runs as written.** A sample that needs a fix before it works
  teaches the reader to distrust the docs. _Docs for Developers._ Check: human review, and Markdown
  for the file itself.
- **ES-88 · Should · The quickstart takes under five minutes.** _Docs for Developers._ Check: human
  review.

### People, from _Peopleware_

- **ES-89 · Must · Protect the maker's focus time.** An interruption costs more than the minutes it
  takes. _Peopleware._ Check: human review.
- **ES-90 · Never · Plan on overtime.** A plan that only works with long hours is a plan that does
  not work. _Peopleware._ Check: human review.
- **ES-91 · Should · Quality is the team's decision, not a slogan from above.** _Peopleware._ Check:
  human review.

### Positioning, from _The Business of Expertise_ (David C. Baker)

- **ES-92 · Must · Be narrow on purpose.** A firm that does everything is compared on price; a firm
  known for one thing is compared on nothing. _The Business of Expertise._ Check: human review.
- **ES-93 · Must · Price the outcome, not the hours.** Hours price the time it took; the client is
  buying what it changes. _The Business of Expertise._ Check: human review.
- **ES-94 · Should · Say no to the wrong client.** The wrong client costs more than the empty month.
  _The Business of Expertise._ Check: human review.

### Interface, from _Refactoring UI_ (Adam Wathan and Steve Schoger)

- **ES-95 · Must · Hierarchy before decoration.** One thing is the loudest on the screen, and it is
  the thing the person came to do. _Refactoring UI._ Check: human review.
- **ES-96 · Must · A small, fixed set of spacing and colour.** A scale used everywhere beats a
  decision made every time. _Refactoring UI._ Check: human review.
- **ES-97 · Never · Ship text that is hard to read.** Contrast, size and line length are not taste.
  _Refactoring UI._ Check: Lighthouse, and HTML.

### Contracts, from _The Tech Contracts Handbook_ (David W. Tollen)

- **ES-98 · Must · Write the contract in language the client can read.** A clause nobody understands
  is a clause that will be argued about. _The Tech Contracts Handbook._ Check: human review.
- **ES-99 · Must · Say who owns what, what is promised, and where the liability ends.** _The Tech
  Contracts Handbook._ Check: human review.
- **ES-100 · Should · The payment terms in the contract match what the invoice actually does.** _The
  Tech Contracts Handbook._ Check: human review.

### Clients through content, from _They Ask, You Answer_ (Marcus Sheridan)

- **ES-101 · Must · Answer the question the client is afraid to ask, price included.** The shop that
  answers it is the shop that gets the call. _They Ask, You Answer._ Check: human review.
- **ES-102 · Should · The person who does the work writes the answer.** _They Ask, You Answer._
  Check: human review.

### Support, from _The Effortless Experience_ (Matthew Dixon, Nick Toman and Rick DeLisi)

- **ES-103 · Must · Reduce the client's effort, not raise their delight.** A cheerful reply that
  still leaves them stuck is a failed reply. _The Effortless Experience._ Check: human review.
- **ES-104 · Must · A second contact about the same thing is a failure, and it is written down as
  one.** ES-63 records the cause; this records the repeat. _The Effortless Experience._ Check: human
  review.
- **ES-105 · Should · Let the client solve it themselves when they want to.** The answer, findable
  without asking, is the best support there is. _The Effortless Experience._ Check: human review.

## 18. Three more sources, and the list closes

The last three, added on 2 January 2027: accessibility, privacy, and a security book that is about
attacking the app rather than about a checklist. With them the list closes at thirty-two sources.

### Accessibility, from the Web Content Accessibility Guidelines (WCAG 2.2)

- **ES-106 · Must · Everything works without a mouse and without sight.** Every control is reachable
  with Tab, has a name a screen reader can say, and shows where the focus is. _WCAG 2.2_ (2.1, 2.4,
  4.1). Check: HTML, and Test through the keyboard test.
- **ES-107 · Must · Text is readable: contrast, size and line length.** _WCAG 2.2_ (1.4). Check:
  Lighthouse, and HTML.
- **ES-108 · Should · No meaning carried by colour alone.** An error is a sentence, not a red border.
  _WCAG 2.2_ (1.4.1). Check: human review.

### Privacy, from the GDPR and Privacy by Design

- **ES-109 · Must · Collect only what the app's job needs, and be able to say why for each field.**
  _GDPR_ (data minimisation), _Privacy by Design._ Check: human review.
- **ES-110 · Must · The person can see their data, take it out, and have it deleted.** _GDPR_ (access,
  portability, erasure). Check: human review.
- **ES-111 · Must · `PRIVACY.md` says what is stored, where, for how long and who can see it, before a
  client sees the app.** _GDPR_ (transparency), `DEFINITION-OF-DONE.md`. Check: human review.

### Attacking the app, from _The Web Application Hacker's Handbook_ (Stuttard and Pinto)

- **ES-112 · Never · Ship a debug page, an admin path or a test endpoint to production.** _The Web
  Application Hacker's Handbook._ Check: Semgrep, and human review.
- **ES-113 · Must · Break into the app on purpose before a client does: the login, the upload, the form
  that writes, and the address bar.** _The Web Application Hacker's Handbook._ Check: human review.

## Where the rest of the rules are

This file holds the operative rules, ES-01 to ES-113, and it stays the one a change is judged against.

- [ENGINEERING-STANDARDS-ADVANCED.md](ENGINEERING-STANDARDS-ADVANCED.md) continues the numbering from
  ES-114 with the deeper rules: narrower, slower or rarer ideas from the same thirty-two sources.
- [ENGINEERING-STANDARDS-REFERENCE.md](ENGINEERING-STANDARDS-REFERENCE.md) is not rules at all: it
  summarises the material from those sources that this product cannot use (other languages,
  compilers, operating-system and database-engine internals, algorithm proofs, exercises), so the
  ideas are kept instead of dropped.
- [LESSONS.md](LESSONS.md) is read alongside this file: the mistakes already made here, and the rule
  each one added.

The Arabic copy of this file is [ENGINEERING-STANDARDS.ar.md](ENGINEERING-STANDARDS.ar.md). The two
say the same thing and change together: a rule added to one is added to the other in the same pull
request.
