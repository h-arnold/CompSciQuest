# CI pipeline and GitHub Pages deployment

This document owns the CI pipeline that guards the GitHub Pages deployment: the
triggers, the order of gate steps, what each run publishes and how deployment is
gated. `.github/workflows/deploy.yml` is the authoritative step list. This page
states the contract the workflow enforces and where each gate's rules live.

## Triggers and concurrency

The workflow is named **CI and GitHub Pages deploy**. It runs on:

- every push to `main`;
- every pull request, from the same repository or a fork (gates only, no
  deployment);
- manual `workflow_dispatch`;
- a release being published. A tag push on its own does not run the workflow.

A concurrency group named `pages` serialises runs: an in-progress deployment is
never cancelled, and a queued run deploys after it, so the published site always
matches one complete gate run.

## Gate order

The `ci` job runs the full gate before any deployment, in the order the
workflow declares: install; `content:validate`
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

Node is pinned and the npm cache enabled by `actions/setup-node` in both jobs.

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

The deploy job installs dependencies and runs the builds it publishes.

## Deployment gating

The `deploy` job runs only when every gate step in `ci` passed (`needs: ci` with
`needs.ci.result == 'success'`) and the event is not a pull request. All pull
requests, from forks and the same repository alike, run the gates but never
deploy. `actions/configure-pages`, `actions/upload-pages-artifact` and
`actions/deploy-pages` publish the staged tree, and the `github-pages`
environment records the published URL.
