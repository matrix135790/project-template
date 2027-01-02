# How a change reaches production

Merging a pull request does not publish anything. It publishes to staging. Production moves only
when a person starts the `deploy` workflow and types the word `PROMOTE`.

## The path

1. A pull request passes its checks and is merged into `main`.
2. `main` reaches staging within about ten minutes, at
   <https://matrix135790.github.io/project-template-staging/>. The staging repository runs the tests, builds the same site, publishes it, and writes the status
   page at `/status/`, which reads production's real state rather than guessing it.
3. A person looks at staging, then opens **Actions → deploy → Run workflow**, leaves `ref` at `main`,
   and types `PROMOTE`. The run tests the commit again, builds it, and publishes it.
4. Anything else — a wrong word, an empty `ref` — fails in the first job, before a single file is
   uploaded. The gate is a step in the workflow, so it can be read in the repository, reviewed in a
   pull request, and proven to block.

## Going back

**Actions → rollback → Run workflow**, with the tag or commit to go back to and the word `ROLLBACK`.
It runs the same tests and the same publish path, pointed at the older commit. A rollback is not a
second way to ship.

`RELEASES.md` says how a version tag is cut. A tag is what makes a rollback a one-field action: the
name of a known-good version, not a hunt through the commit list.

## Why the gate is in the workflow and not in a repository setting

GitHub can also hold a deploy behind an environment that a named reviewer must approve. That is a
good second lock and a project can add it (**Settings → Environments → github-pages → Required
reviewers**). It is not the only lock, because a repository setting is not in the repository: it
cannot be reviewed in a pull request, it is not copied when the template is used for a new project,
and a person reading the code cannot see it. The workflow is all three.

## What is not automated yet

The rollback above is started by a person. The automatic half — going back on its own when the site
fails a health check after a release, and when the error rate jumps — is the next piece of this
document, and it is written down here only once it is proven.
