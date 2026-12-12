# Devcontainer environment

Development happens inside the devcontainer in `.devcontainer/`, which runs
as **root** (the host uses rootless Docker, so root inside the container keeps
installs simple).

## Environment and preinstalled tools

The image pins some tools and tracks the latest release for others. Reporting
commands: `node --version`, `opencode --version`, `gh --version`,
`uv --version`, `npm ls -g` and `uv tool list` report the installed values.

| Tool                                        | Pin source                                                                                                                          | Note                                                                        |
| ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| Node.js (LTS) + npm                         | Base image tag `mcr.microsoft.com/devcontainers/javascript-node` in `.devcontainer/Dockerfile`                                      | —                                                                           |
| opencode CLI (v2)                           | Official installer `https://opencode.ai/v2/install` in `.devcontainer/Dockerfile`, tracking the latest v2 release                   | `/install` installs legacy v1; use the `/v2/` URL.                          |
| Playwright                                  | Pinned version on the global `npm install -g` line in `.devcontainer/Dockerfile`                                                    | Browsers and OS dependencies come from `playwright install --with-deps`.    |
| `@playwright/mcp`                           | Not provisioned by the image                                                                                                        | Install globally in the container: `npm install -g @playwright/mcp@latest`. |
| vite, vitest                                | Pinned versions on the global `npm install -g` line in `.devcontainer/Dockerfile`; caret ranges in `package.json` `devDependencies` | Global installs are reported by `npm ls -g`.                                |
| GitHub CLI (`gh`)                           | Official apt repo `cli.github.com/packages`, tracking the latest release                                                            | —                                                                           |
| uv                                          | Installer `curl -LsSf https://astral.sh/uv/install.sh \| sh`, tracking the latest release                                           | —                                                                           |
| Graphify CLI (`graphify`, PyPI `graphifyy`) | Pinned to an exact version on the `uv tool install` line in `.devcontainer/Dockerfile`                                              | —                                                                           |

## TypeScript and the build

`typescript-7` in `package.json` is the native compiler. `npm run typecheck`
calls its `tsc` binary directly; `npm run build`
runs that check before Vite builds. Vite is also a local devDependency so its
`vite/client` types resolve during type-checking. `vite.config.ts` sets the base
path to `/CompSciQuest/` for GitHub Pages project-site deployment.

The separate `typescript` dependency is the official TypeScript 6 compatibility
shim (`@typescript/typescript6`). `eslint-plugin-sonarjs` still imports the
TypeScript JavaScript API, which TypeScript 7 no longer ships; this is
Microsoft's recommended side-by-side setup until ESLint plugins support TS 7.
See `tsconfig.json` for the strictness and unreachable-code settings.

## Graphify and OpenCode

`GRAPHIFY_BACKEND=none` keeps `extract`/`update` offline; the coverage-graph
build from `docs/` is the exception and needs a backend (AGENTS.md). The
repository keeps three graphs with separate build rules; see
[Graphs and build rules](../../AGENTS.md#graphs-and-build-rules) in the root
`AGENTS.md`.

The OpenCode integration is project-scoped in this repo:
`.opencode/skills/graphify/`, `.opencode/plugins/graphify.js`, the `## Graphify`
section in `AGENTS.md`, and local stdio MCP servers in `opencode.json`:
`graphify-local`, `coverage-local` and `interactions-local` point at their
respective `graph.json` files, and `playwright` runs `playwright-mcp` for browser
interactions. To refresh after a CLI upgrade, re-run
`graphify opencode install --project`.

Refresh the code graph after code changes:

```sh
graphify update .
```

## Container setup

Open the repo in VS Code and "Reopen in Container" (or `devcontainer up`).
`gh` auth and opencode config/credentials are bind-mounted from the host
(`~/.config/gh`, `~/.config/opencode`, `~/.local/share/opencode`), so run
`gh auth login` inside the container once and it persists on the host.

The bind-mount source directories must already exist on the host — rootless
Docker fails container creation with "invalid mount configuration" if they do
not, so create them once:

```sh
mkdir -p ~/.config/gh ~/.config/opencode ~/.local/share/opencode
```

No `consistency=cached` on the mounts: that option only exists on Docker
Desktop (macOS/Windows) and is rejected by the Linux daemon.

To bump the globally installed npm tools later:

```sh
npm install -g playwright@latest @playwright/mcp@latest vite@latest vitest@latest
playwright install --with-deps   # refresh browsers if playwright changed
```

## Checking a change

On a fresh checkout, install the project dependencies first. The image installs
the global tools, not the project's own packages:

```sh
npm install
```

Then start the app or check the change using the scripts in `package.json`.

## Formatting and Markdown linting

Prettier formats code and Markdown; `markdownlint-cli2` lints Markdown. Both
are local devDependencies, configured in `.prettierrc.json`, `.prettierignore`
and `.markdownlint-cli2.jsonc`:

```sh
npm run format          # format all eligible files
npm run format:check    # check formatting without writing changes
npm run lint:md         # lint Markdown
npm run lint:md:fix     # fix auto-fixable Markdown issues
```

Generated Graphify output is excluded from ESLint, Prettier and Markdownlint.
Tool-managed `.opencode/` files and PDF-derived exam-spec Markdown are also
excluded from formatting and Markdown linting.
