# Lessons: the mistakes made on this project

One entry per real mistake: what went wrong, why it happened, and the rule added so it does not
repeat. Short on purpose. If a mistake is not here, it did not happen, or nobody noticed it yet.

The Arabic copy is [LESSONS.ar.md](LESSONS.ar.md). The two change together.

## 1. Merged while a check was still running. Three times.

**What went wrong.** The merge was clicked while the Lighthouse check was still running. It passed
each time, so nothing broke, which is exactly why it is written down: the merge was allowed by luck,
not by the gate.

**Why.** "The tests passed" was read as "all the checks passed", and the merge button was there.

**Rule added.** Nothing merges until every check on the head commit is green. A check that is still
running is not a pass, and a check that passed on an earlier commit says nothing about this one.

## 2. A changelog line said seventeen sources when there were thirteen.

**What went wrong.** The line summed sources from memory. CodeRabbit caught the wrong number in its
review.

**Why.** A count was written from what the work felt like rather than counted from the document.

**Rule added.** Every count in prose is counted from the file it describes, in the same pass that
writes the sentence, and the sentence says what was counted.

## 3. A sync fix that missed its twin.

**What went wrong.** A sync bug was fixed without checking whether the local two-tab merge had the
same defect. It did, and the same bug had to be fixed a second time.

**Why.** The first code path found was treated as the only one.

**Rule added.** When a bug is fixed in one path, look for the same defect in the paths beside it
(local and remote, sync and async, one tab and two) before the fix is called done.

## 4. A gate that could pass with no review at all.

**What went wrong.** The first review gate put the review rule in a job that was skipped on pull
request events. GitHub counts a skipped job as a pass, so a pull request could satisfy the required
check with nobody having reviewed it. The next version counted a review of an older commit as a
review of the current code.

**Why.** The gate was built from what the events do, and never proven by breaking it first.
CodeRabbit found both holes.

**Rule added.** A required check runs in a job that always runs on the event that can answer it,
judges the current commit, and is proven by deliberately breaking it before anyone calls it working.

## 5. A report that said a screenshot was attached when it was not.

**What went wrong.** A message went out claiming an attached screenshot; the file was not in the
folder it was taken to be in, so the reader had to ask for it again.

**Why.** The path was assumed instead of checked.

**Rule added.** A file is attached only after its path is confirmed to exist, and the message names
the file it carries.
