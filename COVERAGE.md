# Coverage: what the sources gave us, and what is a rule now

Counted from the documents, not from memory: a rule counts for a source when that rule's citation
names it. The operative rules are in `ENGINEERING-STANDARDS.md` (ES-01 to ES-113); the deeper rules are
in `ENGINEERING-STANDARDS-ADVANCED.md` (ES-114 to ES-221).

| Source                                       | Operative rules | Advanced rules | Total |
| -------------------------------------------- | --------------- | -------------- | ----- |
| The Pragmatic Programmer                     | 10              | 5              | 15    |
| Code Complete                                | 12              | 6              | 18    |
| Clean Code                                   | 5               | 5              | 10    |
| SICP                                         | 3               | 3              | 6     |
| The Mythical Man-Month                       | 9               | 5              | 14    |
| The Art of Computer Programming              | 4               | 4              | 8     |
| Introduction to Algorithms                   | 4               | 5              | 9     |
| Compilers                                    | 1               | 4              | 5     |
| Design Patterns                              | 4               | 5              | 9     |
| Refactoring                                  | 4               | 10             | 14    |
| Designing Data-Intensive Applications        | 15              | 5              | 20    |
| Computer Systems: A Programmer's Perspective | 4               | 5              | 9     |
| Operating Systems: Three Easy Pieces         | 7               | 5              | 12    |
| Working Effectively with Legacy Code         | 3               | 4              | 7     |
| Database Internals                           | 3               | 4              | 7     |
| Don't Make Me Think                          | 3               | 4              | 7     |
| High Performance Browser Networking          | 3               | 4              | 7     |
| OWASP Top 10                                 | 4               | 6              | 10    |
| Test Driven Development                      | 3               | 4              | 7     |
| Software Estimation                          | 3               | 4              | 7     |
| Never Split the Difference                   | 3               | 4              | 7     |
| Mobile First                                 | 3               | 4              | 7     |
| Docs for Developers                          | 3               | 4              | 7     |
| Peopleware                                   | 3               | 4              | 7     |
| The Business of Expertise                    | 3               | 4              | 7     |
| Refactoring UI                               | 3               | 4              | 7     |
| The Tech Contracts Handbook                  | 3               | 4              | 7     |
| They Ask, You Answer                         | 2               | 4              | 6     |
| The Effortless Experience                    | 3               | 4              | 7     |
| WCAG 2.2                                     | 3               | 4              | 7     |
| The Web Application Hacker's Handbook        | 2               | 4              | 6     |
| Privacy by Design                            | 1               | 3              | 4     |

**Total: 136 operative rules and 144 advanced rules.** The advanced file has 108 rules; the table
counts a rule once for every source it cites, so a rule that names two sources adds one to each, and the
column sums can pass 108.

## The ideas that were not rules before, and where each one went

Before this pass, `COVERAGE.md` listed 110 significant ideas from these sources that no rule covered.
All 110 are accounted for now:

- **108 became rules** in `ENGINEERING-STANDARDS-ADVANCED.md`, ES-114 to ES-221, each with a weight, its
  source, and the check that blocks a merge or the words human review.
- **2 did not, and are not pretended to be rules:** intermediate representations and optimisation passes
  from _Compilers_. Nothing in this product is compiled by us, so a rule about either would be a rule
  nobody can follow or check. Both are summarised in `ENGINEERING-STANDARDS-REFERENCE.md`, which is
  where the material that does not apply to this stack is kept.

## What is still uncovered, honestly

Nothing on the old list is uncovered. What remains uncovered is different: the books go deeper than any
list, and a few areas have one rule where the source has a chapter. They are named here so nobody
mistakes the list for complete:

- _The Art of Computer Programming_: combinatorial searching, and the level of analysis the book works at.
- _Introduction to Algorithms_: NP-completeness proofs, and the graph algorithms we use from libraries.
- _Compilers_: the parsing and optimisation chapters, kept as reference only.
- _Computer Systems: A Programmer's Perspective_: linking and loading, signals, network programming.
- _Operating Systems: Three Easy Pieces_: file-system implementation, and distributed systems.
- _Database Internals_: the recovery and replication protocols of a storage engine we rent from Supabase.

None of these is a gap in the rules for this product: each is either handled by the platform, or belongs
to the reference file. They are listed so the coverage claim stays honest.

The Arabic copy of this file is not written yet; the counts are the same because the Arabic files carry
the same rules.
