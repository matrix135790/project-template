# Reference: what the sources teach that this product cannot use

This is **not a rule book**. Nothing here blocks a merge and nothing here is a standard to follow.
It is a summary, kept so the material is not lost when a rule could not be made of it.

The product is JavaScript, HTML and CSS on the client, Supabase for data, and GitHub for the
pipeline. Material about other languages, about building compilers and operating systems, about the
inside of a database engine, and about proving algorithms on paper does not turn into a rule for this
product. It is written down here instead of being dropped, with the part that does travel.

The operative rules are in [ENGINEERING-STANDARDS.md](ENGINEERING-STANDARDS.md); the deeper rules are
in [ENGINEERING-STANDARDS-ADVANCED.md](ENGINEERING-STANDARDS-ADVANCED.md). The Arabic copy of this
file is [ENGINEERING-STANDARDS-REFERENCE.ar.md](ENGINEERING-STANDARDS-REFERENCE.ar.md).

## 1. Languages and machines that are not ours

**Sources:** _Structure and Interpretation of Computer Programs_ (Scheme), _The Art of Computer
Programming_ (MMIX assembly), _Computer Systems: A Programmer's Perspective_ (x86-64, machine code),
_Code Complete_ and _Clean Code_ (C++ and Java examples), _Design Patterns_ (C++ and Smalltalk).

- **SICP** teaches recursion, higher-order functions, streams, delayed evaluation, metacircular
  interpreters and register-machine interpreters. The interpreters, the machine models and the
  Scheme syntax do not apply. What travels: a function that takes a function is ordinary in
  JavaScript, and a closure is a legitimate design tool, not a trick.
- **TAOCP** works in MMIX, a teaching assembly language, with MIX before it. The instruction sets,
  the register discipline and the hand-counted operation tables do not apply. What travels: a rough
  count of how many times the inner loop runs, done before writing it, and the habit of asking what
  happens at the boundaries of an index.
- **CS:APP** covers machine code, linking and loading, virtual memory, exceptional control flow,
  signals, and concurrency at the hardware level. None of it is written by hand here. What travels:
  a stack trace read from the bottom up, the knowledge that a process has limits, and that a promise
  is not a thread.
- **C++ and Java material** in the pattern and code-quality books: templates, multiple inheritance,
  checked exceptions, finalizers, garbage-collection tuning, and the Java memory model. What travels:
  the patterns themselves (observer, strategy, decorator) and the naming and function-size advice,
  both of which have rules of their own.

## 2. Compilers and language design

**Source:** _Compilers: Principles, Techniques and Tools_ (the Dragon Book).

Lexical analysis, formal grammars and parsing (LL, LR, LALR), syntax-directed translation,
intermediate representations (three-address code, SSA), control-flow and data-flow analysis, register
allocation, instruction scheduling and the split between front end and back end.

None of this is built here: no compiler, no parser beyond what a framework already does, no
intermediate representation of our own. What travels: a template or a query builder is a small
translator, so a grammar written down before the code saves the same trouble the Dragon Book warns
about; and separating "what it means" from "how it is executed" is the same idea as a pure function
and a side effect.

## 3. Operating systems and computer systems internals

**Sources:** _Operating Systems: Three Easy Pieces_, _Computer Systems: A Programmer's Perspective_.

CPU scheduling policies and their arithmetic, virtual memory and page tables, swapping, memory
allocation inside the kernel, file-system implementation, inodes, journaling and crash consistency,
RAID, distributed file systems, and the boot process.

We rent all of it. What travels: crash consistency is the reason a write is a transaction and why
half-written data is a bug, and the scheduler is the reason a long loop on the client freezes the
page. Both have rules of their own; the machinery does not.

## 4. Database engine internals

**Source:** _Database Internals_ (Petrov), and the storage chapters of _Designing Data-Intensive
Applications_.

B-tree and LSM-tree structure, page layout, buffer-pool management, write amplification, compaction
strategies, memtables and SSTables, and the recovery and replication protocols of a storage engine.

Supabase runs Postgres; the engine is not ours to write. What travels: an index is a data structure
with a cost, so a query on an unindexed column is a full scan and that is measurable; a write costs
more than a read; and a table with no plan for growth is a table that will hurt later.

## 5. Algorithm analysis and proofs

**Sources:** _Introduction to Algorithms_ (CLRS), _The Art of Computer Programming_.

Asymptotic notation, recurrences and the master theorem, amortised analysis, the full proofs of
correctness, NP-completeness and reductions, and the mathematical treatment of sorting, searching
and graph algorithms.

The proofs are not written here and no correctness argument in this product rests on one. What
travels: the difference between an O(n) and an O(n²) loop is a real user-visible cost on a phone, and
"this is exponential, so it will not finish" is a decision, not a detail.

## 6. Exercises, code samples and tooling

**Sources:** all fifteen books, plus the practical chapters of the rest.

The exercises, the sample programs, the pseudocode, the diagram conventions, and the tooling the
books assume (literate programming with WEB and CWEB, MIX simulators, Smalltalk browsers, profilers
of the era).

None of it runs here. What travels: the exercises are the cheapest way to learn a technique before
using it in the product, and a book's pseudocode is a specification to translate, not code to paste.

## 7. What this file is for

Three uses, and no others:

1. When someone asks "does the standards file cover everything from these books?", the answer is no,
   and this file says what the rest is.
2. When a rule is impossible for this stack, the idea behind it is written here rather than lost.
3. When the stack changes, this file is the list of what to reconsider first.
