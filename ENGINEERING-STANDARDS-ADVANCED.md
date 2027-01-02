# Engineering standards, advanced: the deeper rules

The operative rules are in [ENGINEERING-STANDARDS.md](ENGINEERING-STANDARDS.md). This file holds the
deeper rules from the same thirty-two sources: the ideas that did not fit the operative list because
they are narrower, slower or rarer, and that still change how the work is done.

Every rule has the same three things: a weight, the source it comes from, and the check that blocks a
merge, or the words **human review** when no automatic check exists. A rule that claims a check it
does not have is a bug in this file; report it.

Numbering continues from ES-113 in the operative file. The Arabic copy is
[ENGINEERING-STANDARDS-ADVANCED.ar.md](ENGINEERING-STANDARDS-ADVANCED.ar.md), and the two change
together.

Weights mean what they mean in the operative file: **Never** is a defect, **Must** blocks a merge,
**Should** needs a written reason when broken, **Prefer** is a direction.

## 1. From _The Pragmatic Programmer_

- **ES-114 · Should · Estimate by tracer bullet, not by hope.** When a piece is hard to estimate, build
  the thinnest end-to-end path through it first, then estimate from what that path cost. _The
  Pragmatic Programmer._ Check: human review.
- **ES-115 · Prefer · Keep a knowledge portfolio, and invest in it on a schedule.** New tools, new
  languages and new techniques are learned on purpose, at a steady rate, not only when a task forces
  it. _The Pragmatic Programmer._ Check: human review.
- **ES-116 · Should · Say when something is good enough, and mean it.** A screen, a document or a
  refactor stops at a stated line: what it must do, and what it will not do yet. _The Pragmatic
  Programmer._ Check: human review.
- **ES-117 · Should · Write the contract down where the code enforces it.** A function that takes
  input states what it accepts and what it refuses, in a place the code checks (a validator, a type,
  an assertion), not only in a comment. _The Pragmatic Programmer._ Check: Test.
- **ES-118 · Prefer · A small language of the domain beats a large pile of special cases.** When the
  same shape repeats, name the shape (a config format, a rule table, a small DSL) and let the code
  read it. _The Pragmatic Programmer._ Check: human review.

## 2. From _Code Complete_

- **ES-119 · Should · Write the pseudocode first, then the code.** For a function with real logic,
  write it in plain language in the pull request, agree it reads right, then translate. _Code
  Complete._ Check: human review.
- **ES-120 · Must · Integrate daily, not at the end.** Every branch merges or is rebased onto `main`
  within a day of work, and a branch older than that says why in the pull request. _Code Complete._
  Check: human review, and the review gate.
- **ES-121 · Should · Read the change formally before it merges.** For a change that touches money,
  privacy or the login, one reader goes through it line by line against a checklist and writes what
  they checked. _Code Complete._ Check: human review.
- **ES-122 · Prefer · Table-driven beats branch-driven.** When a decision has more than three cases
  that a person will edit later, put the cases in a table (an object, an array, a database row) and
  keep the code one lookup. _Code Complete._ Check: human review.
- **ES-123 · Prefer · Use the refactoring catalogue by name.** A refactor names what it is (extract
  function, inline variable, replace conditional with polymorphism) in the pull request, so the
  reviewer knows the shape of the change. _Code Complete_, _Refactoring._ Check: human review.

## 3. From _Clean Code_

- **ES-124 · Should · Keep functions and files small enough to hold in the head.** A function that
  needs scrolling to read, or a file past a few hundred lines, is split. _Clean Code._ Check: human
  review.
- **ES-125 · Must · Handle errors in one idiom across the codebase.** One way to signal failure
  (throw, or return a result object), one place that turns it into a message, and no silent catch.
  _Clean Code._ Check: Semgrep.
- **ES-126 · Prefer · A comment says why, and the code says what.** A comment that repeats the code
  is deleted; a comment that explains a decision, a workaround or a source stays. _Clean Code._ Check:
  human review.
- **ES-127 · Prefer · Formatting is a team rule, enforced by a tool, not by taste.** One formatter
  config, run by the pipeline, and nobody argues about spacing in review. _Clean Code._ Check:
  Markdown, and the formatter in Test.

## 4. From _Structure and Interpretation of Computer Programs_

- **ES-128 · Prefer · Pass behaviour as an argument.** A function that repeats with one line changed
  takes that line as a function parameter instead of being copied. _SICP._ Check: human review.
- **ES-129 · Prefer · Build a small abstraction when the same idea appears three times.** Name the
  idea (a stream, a pipeline, a reducer) once, instead of repeating the loop. _SICP._ Check: human
  review.
- **ES-130 · Prefer · Keep the meaning of the data separate from how it is shown.** A view that knows
  what the data means, and a renderer that only shows it. _SICP._ Check: human review.

## 5. From _The Mythical Man-Month_

- **ES-131 · Must · Never add people to a late project to make it earlier.** When a deadline is at
  risk, the answer is less scope or a later date, written down, not more hands. _The Mythical
  Man-Month._ Check: human review.
- **ES-132 · Prefer · One owner per component, and the owner is named.** Every area of the code has a
  person whose call it is, written in the repository. _The Mythical Man-Month._ Check: human review.
- **ES-133 · Must · The architecture is written down before the second person joins.** A short
  document says what the pieces are and how they talk, and it is updated when that changes. _The
  Mythical Man-Month._ Check: human review.
- **ES-134 · Should · Watch for the second-system effect.** A rewrite of something that already works
  ships the smallest version that replaces it, and everything else is a later change. _The Mythical
  Man-Month._ Check: human review.

## 6. From _The Art of Computer Programming_

- **ES-135 · Should · Count the operations of the inner loop before writing it.** A rough count of how
  many times the expensive line runs, written in the pull request, is enough to catch the quadratic
  mistake. _The Art of Computer Programming._ Check: human review.
- **ES-136 · Prefer · Write the explanation beside the code it explains.** A non-obvious algorithm
  carries its reasoning in the same file, in the same pull request. _The Art of Computer Programming._
  Check: human review.
- **ES-137 · Should · Bound the search before you run it.** A search or a backtracking loop states its
  worst case and refuses to run past a limit. _The Art of Computer Programming._ Check: Test.

## 7. From _Introduction to Algorithms_

- **ES-138 · Should · Know which cost you are paying: average or worst.** A structure chosen for its
  average case says what its worst case is, and why that worst case is acceptable. _Introduction to
  Algorithms._ Check: human review.
- **ES-139 · Should · Amortise on purpose.** When one slow operation pays for many fast ones (a
  rebuild, a cache fill), say so, and bound how often the slow one happens. _Introduction to
  Algorithms._ Check: human review.
- **ES-140 · Prefer · Dynamic programming before brute force.** A problem with overlapping subproblems
  is solved by remembering the answers, not by trying every path. _Introduction to Algorithms._ Check:
  Test.
- **ES-141 · Should · Use the library graph algorithm, not a hand-written one.** Reachability,
  shortest path and ordering come from a tested library; a hand-written version needs a test that
  proves it. _Introduction to Algorithms._ Check: Test.

## 8. From _Compilers: Principles, Techniques and Tools_

- **ES-142 · Prefer · Write the grammar before the parser.** Whatever reads structured input (a
  template, a query, a file format) has its shape written down first, and the code follows the shape.
  _Compilers._ Check: human review.
- **ES-143 · Prefer · Separate what it means from how it runs.** The step that decides, and the step
  that does, are different functions, so the decision can be tested alone. _Compilers._ Check: Test.

## 9. From _Design Patterns_

- **ES-144 · Prefer · Name the pattern when you use one.** The pull request says which pattern and why
  that one, so the next reader does not have to reverse-engineer the intent. _Design Patterns._ Check:
  human review.
- **ES-145 · Prefer · Prefer composition to inheritance.** Behaviour is added by holding an object and
  delegating, not by extending a class chain. _Design Patterns._ Check: human review.
- **ES-146 · Should · Do not build a pattern where a function would do.** A strategy with one
  implementation, a factory that builds one thing, an observer with one listener: delete it until
  there is a second. _Design Patterns._ Check: human review.
- **ES-147 · Prefer · One event, many listeners, no listener knowing another.** A change is announced
  once and whoever cares subscribes, instead of the writer calling each consumer by name. _Design
  Patterns._ Check: human review.

## 10. From _Refactoring_

- **ES-148 · Must · Refactor in small steps that each keep the tests green.** No refactor mixes a
  behaviour change with a move; the two are separate commits. _Refactoring._ Check: Test, and the
  review gate.
- **ES-149 · Should · Name the smell you are removing.** The pull request says which smell (long
  function, duplicated code, feature envy, primitive obsession) and what it becomes. _Refactoring._
  Check: human review.
- **ES-150 · Must · A refactor that is not finished is not merged.** A half-moved abstraction, with
  both old and new in place, is finished or reverted before merge. _Refactoring._ Check: human review.
- **ES-151 · Prefer · Extract a function before you write the comment.** If a block needs a comment to
  be understood, it wants a name. _Refactoring._ Check: human review.

## 11. From _Designing Data-Intensive Applications_

- **ES-152 · Should · Choose replication and partitioning on purpose.** Where the data lives, how many
  copies, and which key decides the shard are decisions written down before the first table, not
  discovered when it gets slow. _Designing Data-Intensive Applications._ Check: human review.
- **ES-153 · Should · Know what your consistency actually is.** A read that can be stale says so, and
  a screen that must be current reads the source, not a cache or a replica. _Designing Data-Intensive
  Applications._ Check: human review.
- **ES-154 · Must · Use the database's transaction, not a hand-built one.** Two writes that must both
  happen go in one transaction (a Postgres function or an RPC), never in two calls from the client.
  _Designing Data-Intensive Applications._ Check: Test, and human review.
- **ES-155 · Prefer · Batch and stream jobs are idempotent and re-runnable.** A job that ran twice
  leaves the same state as one that ran once, and a re-run needs no cleanup first. _Designing
  Data-Intensive Applications._ Check: human review.

## 12. From _Computer Systems: A Programmer's Perspective_

- **ES-156 · Should · Read the stack trace from the bottom.** A failure is diagnosed from the frame
  that started it, not from the message at the top. _Computer Systems: A Programmer's Perspective._
  Check: human review.
- **ES-157 · Should · Know the limits of the process you are in.** Memory, file handles and request
  time have ceilings; a job that can exceed one of them says what happens when it does. _Computer
  Systems: A Programmer's Perspective._ Check: human review.
- **ES-158 · Must · A promise is not a thread.** Long work on the client is yielded or moved off the
  main thread, and nothing assumes a promise runs in parallel with itself. _Computer Systems: A
  Programmer's Perspective._ Check: Test.
- **ES-159 · Prefer · Prefer bytes over objects on the wire when the payload is large.** A big list is
  sent once and read once, not rebuilt object by object on both sides. _Computer Systems: A
  Programmer's Perspective._ Check: Lighthouse.

## 13. From _Operating Systems: Three Easy Pieces_

- **ES-160 · Should · Know which scheduling policy you are inside.** A hosted platform schedules the
  request; a long synchronous call holds a slot. The pull request says what runs when and for how
  long. _Operating Systems: Three Easy Pieces._ Check: human review.
- **ES-161 · Must · A write that matters survives a crash or says it does not.** Data that must not be
  lost is committed before the screen says done, and the screen says which state it is in. _Operating
  Systems: Three Easy Pieces._ Check: Test.
- **ES-162 · Should · Keep the file system out of the app's logic.** Uploads and generated files live
  in storage with a named bucket and a lifetime, not in a path that a deploy can erase. _Operating
  Systems: Three Easy Pieces._ Check: human review.
- **ES-163 · Prefer · Anything shared across machines is designed for partial failure.** A call to
  another service assumes it can be slow, down, or answered twice. _Operating Systems: Three Easy
  Pieces._ Check: human review.

## 14. From _Working Effectively with Legacy Code_

- **ES-164 · Must · Put a test around legacy code before you change it.** A change to code with no
  test gets its characterisation test first, in the same pull request. _Working Effectively with
  Legacy Code._ Check: Test.
- **ES-165 · Prefer · Break a dependency with a seam, not with a rewrite.** A hard-to-test call is
  wrapped (sprout, wrap, extract interface) so a test can stand in for it, before anything else
  changes. _Working Effectively with Legacy Code._ Check: human review.
- **ES-166 · Should · Write the test without the framework when the framework will not fit.** A small
  script that calls the function and asserts the result is a test; it does not need the suite to be
  perfect. _Working Effectively with Legacy Code._ Check: Test.

## 15. From _Database Internals_

- **ES-167 · Should · Know whether you are paying for a B-tree or a log.** A write-heavy table and a
  read-heavy table are shaped differently; the choice is written down. _Database Internals._ Check:
  human review.
- **ES-168 · Should · Watch write amplification in the schema you design.** Many small indexed writes
  on a wide row cost more than one write of the row; batch them. _Database Internals._ Check: human
  review.
- **ES-169 · Must · Recovery is tested, not assumed.** A backup is restored into a scratch database on
  a schedule, and the date of the last successful restore is written down. _Database Internals._
  Check: human review.

## 16. From _Don't Make Me Think_

- **ES-170 · Should · The trunk test: a page says where you are, what it is, and where you can go.**
  Site name, page name and the way back are visible without scrolling. _Don't Make Me Think._ Check:
  human review.
- **ES-171 · Prefer · Navigation looks like navigation.** The same word for the same place everywhere,
  and the current place marked. _Don't Make Me Think._ Check: human review.
- **ES-172 · Should · Test with three people before calling a screen finished.** Three real users, one
  task each, watched without help; what they stumble on is fixed before release. _Don't Make Me
  Think._ Check: human review.

## 17. From _High Performance Browser Networking_

- **ES-173 · Should · Use HTTP/2 or HTTP/3 as the platform gives it, and do not fight it.** Fewer,
  bigger requests and no domain sharding where the protocol already multiplexes. _High Performance
  Browser Networking._ Check: Lighthouse.
- **ES-174 · Should · Count the TLS handshake as a cost, not a detail.** A new origin costs a
  handshake; third-party origins are counted and cut where they can be. _High Performance Browser
  Networking._ Check: Lighthouse.
- **ES-175 · Prefer · Server-sent events before WebSockets, unless the client must talk back.** A feed
  that only pushes uses the simpler channel. _High Performance Browser Networking._ Check: human
  review.

## 18. From the OWASP Top 10

- **ES-176 · Must · Encrypt in transit and at rest, with the platform's own primitives.** No
  hand-written cryptography, no key in the client, no secret in the repository. _OWASP Top 10_
  (cryptographic failures). Check: Trivy, and the secrets scan.
- **ES-177 · Must · Design the flow so a mistake is not a breach.** Every screen that writes asks who
  may do it and what the worst case is if the check is skipped. _OWASP Top 10_ (insecure design).
  Check: human review.
- **ES-178 · Must · A request that fetches a URL validates where it goes.** No server-side fetch of an
  address the user supplied without an allow-list. _OWASP Top 10_ (server-side request forgery).
  Check: Semgrep, and human review.
- **ES-179 · Must · Sessions end, and a password change ends them everywhere.** Logout, idle timeout
  and re-authentication for a sensitive action. _OWASP Top 10_ (authentication failures). Check: Test.
- **ES-180 · Must · Log what matters, and watch it.** Failed logins, refused permissions and errors
  are recorded with enough to investigate, and someone reads them. _OWASP Top 10_ (logging and
  monitoring). Check: human review.

## 19. From _Test Driven Development_

- **ES-181 · Must · Refactor only while the tests are green, and re-run after.** The red-green-refactor
  loop is visible in the commits. _Test Driven Development._ Check: Test.
- **ES-182 · Prefer · A test double replaces a boundary, not a collaborator you own.** Stand in for the
  network, the clock and the payment provider; test your own objects as they are. _Test Driven
  Development._ Check: Test.
- **ES-183 · Should · Write the acceptance test in the words of the person who asked.** The test name
  is the sentence a user would say, so a failure reads as a broken promise. _Test Driven Development._
  Check: Test.

## 20. From _Software Estimation_

- **ES-184 · Should · Give an estimate as a range with a date on it.** "Two to four days, measured on
  the 3rd" beats "a few days". _Software Estimation._ Check: human review.
- **ES-185 · Should · Estimate in the unit you can defend.** Function points, story points or hours,
  whichever the team can explain; the unit is written down once and kept. _Software Estimation._
  Check: human review.
- **ES-186 · Should · Sanity-check the estimate against history.** The last three similar pieces are
  named, and the estimate is compared with what they actually took. _Software Estimation._ Check:
  human review.

## 21. From _Never Split the Difference_

- **ES-187 · Prefer · Mirror and label before you argue.** In a written disagreement, repeat the other
  side's words back and name the concern before answering it. _Never Split the Difference._ Check:
  human review.
- **ES-188 · Prefer · Start with the accusation audit.** In a message that asks for something hard, say
  the worst thing the reader is probably thinking first, then answer it. _Never Split the Difference._
  Check: human review.
- **ES-189 · Should · Ask for a number that is calibrated, not round.** When negotiating a scope or a
  price, propose a precise figure with the reason attached. _Never Split the Difference._ Check: human
  review.

## 22. From _Mobile First_

- **ES-190 · Must · Build for the smallest screen first, then add.** The phone layout is the one that
  is designed; the wider screen adds, it does not fix. _Mobile First._ Check: Test (phone profiles),
  and Lighthouse.
- **ES-191 · Must · Touch targets are big enough to hit.** Every control is at least 44 by 44 pixels
  with space around it. _Mobile First._ Check: human review, and the keyboard test.
- **ES-192 · Must · Inputs ask for the right keyboard and the right type.** `type="email"`,
  `inputmode="numeric"`, `autocomplete` set, and no field that forces a zoom on focus. _Mobile First._
  Check: HTML.

## 23. From _Docs for Developers_

- **ES-193 · Should · Every document follows a template.** What it is for, who reads it, what to do
  first, what to do when it breaks. _Docs for Developers._ Check: Markdown.
- **ES-194 · Should · A doc is reviewed like code, by someone who was not there.** The reader tries the
  steps and says where they got stuck. _Docs for Developers._ Check: human review.
- **ES-195 · Must · A doc that describes the code changes in the same pull request as the code.**
  Stale docs are a defect, not a backlog item. _Docs for Developers._ Check: human review, and the
  review gate.

## 24. From _Peopleware_

- **ES-196 · Prefer · Protect long stretches of uninterrupted time.** Meetings are batched, and a
  builder's day has at least one block with nothing on it. _Peopleware._ Check: human review.
- **ES-197 · Should · The environment is part of the work.** A screen, a chair, a quiet room and a
  working setup are budget items, not luxuries. _Peopleware._ Check: human review.
- **ES-198 · Should · Keep the people you have.** A person leaving costs more than the raise they
  asked for; retention is a decision made early. _Peopleware._ Check: human review.

## 25. From _The Business of Expertise_

- **ES-199 · Should · Say what you are the expert in, in one sentence.** A positioning statement that
  names the problem, the buyer and the difference. _The Business of Expertise._ Check: human review.
- **ES-200 · Prefer · Sell the diagnosis before the work.** The sales conversation ends with an agreed
  problem, not a price list. _The Business of Expertise._ Check: human review.
- **ES-201 · Prefer · Price in tiers with a named outcome for each.** Three options, each saying what
  the client gets and what they do not. _The Business of Expertise._ Check: human review.

## 26. From _Refactoring UI_

- **ES-202 · Should · Depth and shadow say what is on top.** Layers use shadow and spacing
  consistently, so a modal reads as above the page without a border argument. _Refactoring UI._ Check:
  human review.
- **ES-203 · Must · An empty state says what to do next.** A list with nothing in it explains why and
  offers the action, instead of showing an empty box. _Refactoring UI._ Check: human review.
- **ES-204 · Should · A form is one column, with labels above and errors beside the field.** _Refactoring
  UI._ Check: human review.

## 27. From _The Tech Contracts Handbook_

- **ES-205 · Must · The contract says who owns what is built, and when it transfers.** _The Tech
  Contracts Handbook._ Check: human review.
- **ES-206 · Must · The service level is a number with a remedy attached.** Uptime, response time and
  what happens when it is missed. _The Tech Contracts Handbook._ Check: human review.
- **ES-207 · Must · Data protection clauses match `PRIVACY.md`.** Where data lives, who can see it, and
  what happens at the end of the contract. _The Tech Contracts Handbook._ Check: human review.

## 28. From _They Ask, You Answer_

- **ES-208 · Should · Answer the buyer's real question in public, before they ask.** The content list is
  built from the questions sales actually hears. _They Ask, You Answer._ Check: human review.
- **ES-209 · Should · Sales and content agree on the same answers.** The page and the person say the
  same thing about price, time and scope. _They Ask, You Answer._ Check: human review.
- **ES-210 · Prefer · Video for the question that is asked most.** One short recording beats a page for
  the question that comes up in every call. _They Ask, You Answer._ Check: human review.

## 29. From _The Effortless Experience_

- **ES-211 · Must · A customer does not have to repeat themselves when they move channel.** What they
  said in one place is visible in the next. _The Effortless Experience._ Check: human review.
- **ES-212 · Should · Self-service answers the question it was opened for, in one screen.** _The
  Effortless Experience._ Check: human review.
- **ES-213 · Should · Measure effort, not delight.** The survey asks how easy it was, and the answer is
  read. _The Effortless Experience._ Check: human review.

## 30. From WCAG 2.2

- **ES-214 · Must · Focus order follows the reading order, and a skip link comes first.** _WCAG 2.2_
  (2.4.3, 2.4.1). Check: the keyboard test.
- **ES-215 · Must · A form error says which field and what to do, in text.** _WCAG 2.2_ (3.3.1, 3.3.3).
  Check: HTML, and human review.
- **ES-216 · Must · Nothing moves, blinks or times out without a way to stop it.** _WCAG 2.2_ (2.2.2,
  2.3.1). Check: human review.

## 31. From _The Web Application Hacker's Handbook_

- **ES-217 · Must · Every request that changes state goes through the proxy and is read.** A release is
  tested with an intercepting proxy, and the requests are read before the release. _The Web Application
  Hacker's Handbook._ Check: human review.
- **ES-218 · Must · The login is attacked on purpose: lockout, reset, remember-me, and the token.** _The
  Web Application Hacker's Handbook._ Check: human review.
- **ES-219 · Must · An upload is checked by content and stored where it cannot be executed.** _The Web
  Application Hacker's Handbook._ Check: Semgrep, and human review.

## 32. From Privacy by Design

- **ES-220 · Must · Privacy is designed in, not added at the end.** The data model is drawn before the
  screens, and each field says why it exists. _Privacy by Design._ Check: human review.
- **ES-221 · Must · A change that touches personal data gets a written impact assessment.** What is
  collected, who sees it, what could go wrong, and what was done about it. _Privacy by Design._ Check:
  human review.

## What is not here, and why

Two ideas from _Compilers_ have no rule for this stack: intermediate representations and optimisation
passes. Nothing in this product is compiled by us, so a rule about them would be a rule nobody can
follow or check. Both are written up in
[ENGINEERING-STANDARDS-REFERENCE.md](ENGINEERING-STANDARDS-REFERENCE.md), so the idea is kept and the
pretence is not.

The Arabic copy of this file is [ENGINEERING-STANDARDS-ADVANCED.ar.md](ENGINEERING-STANDARDS-ADVANCED.ar.md).
The two say the same thing and change together.
