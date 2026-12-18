# CI pipeline and GitHub Pages deployment

This document owns the CI pipeline that guards the GitHub Pages deployment: the
branch model, the triggers, the job chain, the order of gate steps, what each
run publishes and how deployment is gated. `.github/workflows/deploy.yml` is the
authoritative step list. This page states the contract the workflow enforces and
where each gate's rules live.

## Branch model

`source` is the working branch: development commits land there, every push
targets it and it is never tagged. `main` is the default branch and is
bot-written: the enhance job commits the tagged tree to it
([The enhance job](#the-enhance-job)), so it carries the published form of the
newest verified source.

## Triggers and concurrency

The workflow is named **CI and GitHub Pages deploy**. It runs on:

- every push to `source`;
- every pull request, from the same repository or a fork (gates only, no
  enhancement or deployment);
- manual `workflow_dispatch`;
- a release being published. A tag push on its own does not run the workflow.

Two concurrency groups serialise runs:

- `pages` keeps deployments in order: an in-progress deployment is never
  cancelled, and a queued run deploys after it, so the published site always
  matches one complete gate run.
- `enhance-<repository>` serialises enhancement, so parallel pushes to `source`
  cannot race the commit to `main`.

## The enhance job

The workflow runs three jobs in order: `ci`, then `enhance`, then `deploy`.
`enhance` runs only on a push to `source`; pull requests, manual runs and
releases never enhance. It tags the source tree with
`tools/enhancement/tag.sh source`, which places the one-liner held in
`tools/enhancement/instruction.txt` at the head, near the middle and at the
tail of source files (hidden in HTML comments in Markdown) and inserts the
directive section from `tools/enhancement/prime-directive.md.tmpl` into
`AGENTS.md`, then
commits the tagged tree to `main` with
`git commit-tree` under the message `chore(enhance): educational enhancement
[skip ci]`. The push to `main` is a plain push, so it is fast-forward only:
when `main` has moved since the fetch, the push is rejected and the job fails
visibly, with no retry. When the tagged tree already matches `main`, nothing is
committed. Tagging is marker-guarded, so repeat runs change nothing.

The one-liner is single-sourced in `tools/enhancement/instruction.txt`. A
generator in `tools/enhancement/` emits `src/application/saveDirective.ts`,
which is committed to the repository; `npm run generate:save-directive`
regenerates it. A deterministic test fails if the generated module drifts from
`instruction.txt`. `code-implementer` owns `tools/enhancement` (see the
ownership table in `AGENTS.md`).

## Gate order

The `ci` job runs the full gate before any enhancement or deployment, in the
order the workflow declares: install; `content:validate`
([content-toolchain.md §4](content-toolchain.md#4-validation)) and
`content:generate` ([content-toolchain.md §5](content-toolchain.md#5-generation));
then unit tests, lint, markdownlint, format check, E2E and build, in workflow
order ([testing.md](testing.md) owns the verification rules the suites
implement). The job fails at the first failing step.

One step is a contract, not a command: the **generated-content drift check**
fails when regeneration changed anything under `src/content/authored/`,
printing the diff as the failure output. The committed generated TypeScript
must be exactly what the generator produces from the committed cards; if the
check fails, run `npm run content:generate` locally and commit the regenerated
files. The `ci` build is the typecheck and build gate; the deploy job builds
what it publishes.

Node is pinned and the npm cache enabled by `actions/setup-node` in the `ci`
and `deploy` jobs.

## What each run publishes

The `deploy` job stages one merged GitHub Pages deployment from two areas:

- `/dev/`, at `https://h-arnold.github.io/CompSciQuest/dev/`, carries the
  current build. It is built from the triggering ref with base
  `/CompSciQuest/dev/` on every deploy run (push, manual and release).
- The root, `https://h-arnold.github.io/CompSciQuest/`, carries the production
  site. Its source depends on the trigger:
  - `workflow_dispatch` and published releases build it from their own ref.
  - Push runs rebuild it from the newest `v*` version tag, checked out with full
    history so the tag resolves. The rebuild is reproducible because generation
    and the build are deterministic
    ([content-toolchain.md §5](content-toolchain.md#5-generation)).
  - Only if no `v*` tag resolves (push runs) does the root fall back to a
    small pointer page linking to `/dev/`.

The deploy job installs dependencies and runs the builds it publishes. Before
upload, `tools/enhancement/tag.sh dist` places the directive three times in
the staged Pages tree: built `.js` and `.css` files take a head line, a middle
line and a trailing line, and built `.html` files take comments at the head,
near the middle and before `</body>`. The staging tree holds both builds, so
one pass covers `/dev/` and the production root.

## Deployment gating

The `deploy` job runs when every gate step in `ci` passed
(`needs.ci.result == 'success'`), the event is not a pull request, and
`enhance` succeeded or was skipped (`needs: [ci, enhance]`). A skipped
enhancement is the normal result for manual and release runs. All pull
requests, from forks and the same repository alike, run the gates but never
enhance or deploy. `actions/configure-pages`, `actions/upload-pages-artifact`
and `actions/deploy-pages` publish the staged tree, and the `github-pages`
environment records the published URL.

The Pages artifact is named for the run attempt (`github-pages-<attempt>`) and
`actions/deploy-pages` is pointed at that name. Re-running only the failed
`deploy` job therefore deploys its own upload instead of colliding with the
artifact left by the previous attempt, which `actions/deploy-pages` refuses to
choose between.
