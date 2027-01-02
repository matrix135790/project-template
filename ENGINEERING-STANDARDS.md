# Engineering standards

The rules this shop builds software by, taken from fifteen classic programming books and turned into
things a person can check. `AGENTS.md` sends every agent here before it touches code.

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

## 14. The fifteen books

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

The Arabic copy of this file is [ENGINEERING-STANDARDS.ar.md](ENGINEERING-STANDARDS.ar.md). The two
say the same thing and change together: a rule added to one is added to the other in the same pull
request.
