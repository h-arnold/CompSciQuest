# Push-to-main CI pipeline

This document owns the CI pipeline that guards deployment to GitHub Pages: what
triggers it, the order of gate steps and how deployment is gated.
`.github/workflows/deploy.yml` is the authoritative step list. This page states
the contract the workflow enforces and where each gate's rules live.

## Trigger and concurrency

The workflow is named **CI and GitHub Pages deploy**. It runs on every push to
`main` and on manual `workflow_dispatch`. A concurrency group named `pages`
serialises runs: an in-progress deployment is never cancelled, and a queued
push deploys after it, so the published site always matches one complete gate
run.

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
8. `npx playwright install --with-deps chromium` installs the browser the E2E
   suite runs against.
9. `npm run test:e2e` runs the Playwright suite.
10. `npm run build` typechecks and builds the site with Vite. The base path
    `/CompSciQuest/` is set in `vite.config.ts` to match the Pages project
    path.

Node is pinned and the npm cache enabled by `actions/setup-node`. After the
gates pass, the same job configures Pages and uploads the built `dist/` as the
Pages artefact.

## Deployment gating

A separate `deploy` job calls `actions/deploy-pages` to publish. It is gated by `needs: ci` with `if: success()`, so GitHub Pages is updated only
when every gate step in the `ci` job passed. The Pages environment records the
published URL.
