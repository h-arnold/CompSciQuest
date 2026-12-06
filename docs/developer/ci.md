# CI pipeline and GitHub Pages deployment

This document owns the CI pipeline that guards the GitHub Pages deployment: the
triggers, the order of gate steps, what each run publishes and how deployment is
gated. `.github/workflows/deploy.yml` is the authoritative step list. This page
states the contract the workflow enforces and where each gate's rules live.

## Triggers and concurrency

The workflow is named **CI and GitHub Pages deploy**. It runs on:

- every push to `main`;
- every pull request, from the same repository or a fork;
- manual `workflow_dispatch`;
- a release being published. A tag push on its own does not run the workflow.

A concurrency group named `pages` serialises runs: an in-progress deployment is
never cancelled, and a queued run deploys after it, so the published site always
matches one complete gate run.

## Gate order

The `ci` job runs the full gate before any deployment. Steps run in order and
the job fails at the first failing step:

1. `npm ci` installs the locked dependency tree.
2. `npm run content:validate` runs the authoring gates
   ([content-toolchain.md §4](content-toolchain.md#4-validation)).
3. `npm run content:generate` regenerates the authored TypeScript bundle
   ([content-toolchain.md §5](content-toolchain.md#5-generation)).
4. The **generated-content drift check** fails when regeneration changed
   anything under `src/content/authored/`, printing the diff as the failure
   output. The contract is that the committed generated TypeScript is exactly
   what the generator produces from the committed cards. If the check fails,
   run `npm run content:generate` locally and commit the regenerated files.
5. `npm test` runs the Vitest unit suite. [testing.md](testing.md) owns the
   verification rules the suite implements.
6. `npm run lint` runs ESLint.
7. `npm run lint:md` runs markdownlint.
8. `npm run format:check` runs Prettier.
9. `npx playwright install --with-deps chromium` installs the browser the E2E
   suite runs against.
10. `npm run test:e2e` runs the Playwright suite.
11. `npm run build` typechecks and builds the site with Vite at the root base
    path set in `vite.config.ts`. This build is the typecheck and build gate;
    the deploy job builds what it publishes.

Node is pinned and the npm cache enabled by `actions/setup-node` in both jobs.

## What each run publishes

The `deploy` job stages one merged GitHub Pages deployment from two areas:

- `/dev/`, at `https://h-arnold.github.io/CompSciQuest/dev/`, carries the
  current build. It is built from the triggering ref with base
  `/CompSciQuest/dev/` on every deploy run, including pull request runs.
- The root, `https://h-arnold.github.io/CompSciQuest/`, carries the production
  site. Its source depends on the trigger:
  - `workflow_dispatch` and published releases build it from the triggering
    ref.
  - Push and pull request runs rebuild it from the newest `v*` version tag,
    checked out with full history so the tag resolves. The rebuild is
    reproducible because generation and the build are deterministic
    ([content-toolchain.md §5](content-toolchain.md#5-generation)).
  - Before the first release exists, the root serves a small pointer page
    linking to `/dev/`.

The deploy job installs dependencies and runs the builds it publishes; the
build in `ci` is the gate, not the published artefact.

## Deployment gating

The `deploy` job runs only when every gate step in `ci` passed (`needs: ci` with
`needs.ci.result == 'success'`). A pull request from a fork skips the deploy job
entirely because it holds no Pages token; its gates still ran in `ci`. A pull
request from the same repository deploys to `/dev/` like any other run.
`actions/configure-pages`, `actions/upload-pages-artifact` and
`actions/deploy-pages` publish the staged tree, and the `github-pages`
environment records the published URL.
