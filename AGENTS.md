# AGENTS.md

CompSciQuest is a Zork-style text adventure shipped as a **static HTML site on
GitHub Pages**.

`package.json` is the source of truth for commands; never invent a build or test
command. Linked docs own their subjects; this file states only what an agent
must apply while acting.

## Hard constraints

- **Static output only.** No runtime server and no server-side saves.
  Persistence is browser storage plus JSON import/export.
- **All game content is authored in `docs/content/`.**
- If code must hold new content to make something work, **you must** stop and
  hand back to the user to design a content-generator extension.
- Code holds only generated catalogues, never hand-authored game content.
- **Cap source and test files at 600 lines**, enforced by the `max-lines` ESLint
  rule. Split by domain or responsibility, never by line count, and never
  suppress the rule. If one domain needs more than two files, put them in a
  subfolder where the original lived (a module file becomes a same-named
  subfolder).
- **Use the flat ESLint config** (`eslint.config.js`); never add `.eslintrc*`
  files.
- **Match Vite `base` to the GitHub Pages subpath** (`/CompSciQuest/`), or built
  assets 404.
- **Do not edit user-owned configuration.** `eslint.config.*` and
  `tsconfig*.json` are user-owned. Only `code-lead` may edit them, and only after
  explicit user approval. Every other agent must escalate the change to the user
  and must not work around it.

## Delegation and ownership

- **Never cross the code/content boundary.** Content agents must not write
  TypeScript; code agents must not write design cards or invent course facts.
  `docs/exam-specs/**` remains read-only authority for course facts.
- `content-editor` is the default agent; `code-lead` handles code work. Workers
  are subagents, not primaries.
- `code-lead` dispatches code workers. `content-editor` dispatches `writer` with
  the named skill for all content writing and `play-tester` directly for W7 (see
  step 3). Both dispatch `docs` when a slice changes documented behaviour.
- Leads may dispatch each other as subagents within the `subagent_depth: 2`
  limit. The boundary still binds the child. A child `content-editor` must report
  creative decisions to the parent for user approval, not treat the brief as
  approval. `content-editor` never operates the browser itself.

### Agents and ownership

| Agent                | Owns                                                                                                                                                                                                                                           | Scratchpad output                                   |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| `code-lead`          | Slice order, dispatch, acceptance and commit; trivial `src/**` edit (≤5 lines)                                                                                                                                                                 | —                                                   |
| `content-editor`     | Content facts in `spec-topics.yaml`, `walkthrough.md`, `topics/`, `world-design.md` and `pattern-log.md`; content workflow                                                                                                                     | `content/<area-id>/<kind>-status.md`                |
| `test-planner`       | `branch-matrix.md` only                                                                                                                                                                                                                        | `branch-matrix.md`                                  |
| `test-writer`        | `tests/**` (deterministic-core slices)                                                                                                                                                                                                         | `slices/<id>/red-report.md`                         |
| `code-implementer`   | `src/**`, `index.html`, `package.json`, `vite.config.ts`, `tools/content/**`, `tools/enhancement/**`                                                                                                                                           | `slices/<id>/implementation.md`                     |
| `code-reviewer`      | None; read-only                                                                                                                                                                                                                                | `slices/<id>/review.md`                             |
| `browser-tester`     | `e2e/**`, `playwright.config.ts`                                                                                                                                                                                                               | `slices/<id>/qa-report.md` and screenshots          |
| `play-tester`        | Root `PLAYTEST*.md` and `playtest-*.png`; W7 playtest report and screenshots named in the brief                                                                                                                                                | playtest findings and screenshots                   |
| `writer`             | Brief-named `docs/content/**/*.yaml` only                                                                                                                                                                                                      | —                                                   |
| `content-critic`     | None; read-only                                                                                                                                                                                                                                | Review report in the brief-named scratchpad path    |
| `pck-reviewer`       | None; read-only                                                                                                                                                                                                                                | Review report in the brief-named scratchpad path    |
| `narrative-reviewer` | None; read-only                                                                                                                                                                                                                                | Review report in the brief-named scratchpad path    |
| `docs`               | All documentation: `docs/developer/**`, `docs/content/**`, root `README.md`, `AGENTS.md`, agent instruction files; except coverage facts in `docs/content/spec-topics.yaml` (content-editor's decision) and design decisions in cards (user's) | `docs-audit/` findings and reviews (reconcile only) |

Agent instructions are single-sourced in `agents/<name>.md`; shared config in
`opencode.json`, which is user-owned: propose changes, never apply them.
Whenever either changes, run `npm run sync:vibe`, which regenerates
`.opencode/agents/<name>.md` and `.vibe/config.toml` and validates skill
frontmatter. The `pre-commit` hook also runs it and stages the output. Edit
instructions in `agents/<name>.md` and permissions in
`.opencode/agents/<name>.md` frontmatter (preserved by the sync) or
`.vibe/agents/<name>.toml`. Put hand-authored skills in `.agents/skills/`;
`.opencode/skills/` is tool-managed and needs no sync. See
[agent-config-sync.md](docs/developer/agent-config-sync.md).

All working artefacts go in `.opencode/scratchpad/`, which is gitignored except
its README. Source, tests and configuration never go there. Every brief names
its exact output path; no agent invents one.

## Slice workflow

1. `code-lead` dispatches `test-planner` to create or extend the branch matrix.
   Every row must cite a canonical document section; no behaviour is invented.
2. Brief workers in order: `test-writer`, `code-implementer`, `code-reviewer`
   and `browser-tester` for UI-affecting slices. UI and browser slices skip
   `test-writer`: they get the QA report immediately, and E2E follows once QA
   (UI slices) or playtest (content areas) confirms the affected behaviour and
   findings are resolved. See
   [testing.md](docs/developer/testing.md#sequencing).
3. For an accepted content area, `content-editor` dispatches `play-tester`
   directly for W7 with `Purpose: content playability and effectiveness review`.
   It plays with ordinary commands, checks actual outcomes against the expected
   outcomes in its brief (path, gate and reachability tables derived from the
   trace), assesses difficulty and fairness, captures screenshots and writes
   the report and screenshots to the briefed paths. Content findings go to
   `content-editor`, never to a writer directly. A `code-lead` dispatch uses
   `Purpose: functional verification only` and skips the assessment.
4. **Code-slice** briefs must be self-contained: child agents have fresh
   context. Include the slice ID, exact matrix IDs, document sections,
   permitted file paths, output path and definition of done. Content and
   playtest briefs follow their owning agent files.
5. If a dispatched worker stops before completing its brief, resume with a
   freshly dispatched worker carrying a self-contained brief for the remaining
   work. Continue the same session only when the previous run failed or the
   follow-up is too short to need a fresh spawn.
6. Route every finding, however minor, back to the owning worker before the
   slice advances. Acceptance requires zero open in-slice findings. For an
   out-of-slice finding, verify it, then let the user decide whether to fix it
   now or defer it to a GitHub issue. Never accept a `FAIL` or
   `PASS WITH MINORS` verdict, change a test or expectation to make it pass, or
   create the issue without that decision. After two revision rounds, escalate
   `BLOCKED: <reason> — needs <owner>` to the user.
7. `code-lead`, not `test-writer`, owns the final green check. Verify
   `npm test`, `npm run typecheck` and `npm run lint`, plus
   `npx prettier --check` on the changed files, then commit the green slice and
   never push. The repo-wide `npm run format:check` may be red on user-owned docs
   and configuration and is not a slice-close gate; CI still runs it repo-wide
   (`docs/developer/ci.md` gate order step 8).
8. Mark a matrix row `COVERED` only with recorded verification evidence from an
   approved mechanism, naming the mechanism and evidence path in the row. See
   [testing.md](docs/developer/testing.md) for the mechanisms and test-value
   filter.

**Sequencing.** Red-first scope and verification-led exceptions:
[testing.md](docs/developer/testing.md#sequencing). `code-lead` sequences
slices against [architecture.md](docs/developer/architecture.md) §§4–5. V5
requires a W7 playtest for every accepted area (`play-tester.md`).

## Graphify

When the user types `/graphify`, use the installed graphify skill or instructions
before doing anything else.

Use the graphs before raw search. When `graphify-out/graph.json` exists, run
`graphify query "<question>"` before the first grep, search or source read for a
codebase question. Read raw files only for lines the graph or an earlier read
located. Use
`graphify path "<A>" "<B>"` for relationships, `graphify explain "<concept>"`
for focused concepts, `graphify section "<heading>"` to print a Markdown section
without opening the file, `graphify affected` for change impact and
`graphify god-nodes` for hubs.

Start with `graphify reflect --if-stale` and read
`graphify-out/reflections/LESSONS.md` when present, except read-only reviewers
(`code-reviewer`, `content-critic`, `pck-reviewer`, `narrative-reviewer`), who
read `LESSONS.md` if present and run neither `reflect` nor `save-result`. Expand the question into
tokens taken literally from node labels of the relevant graph (there is no
guaranteed root `.vocab.txt`), print the expansion, then query. A query returns
a scoped subgraph, usually smaller than raw grep output.

Every report using a graph includes a short **Graph trace** naming the tokens,
the graph and the cited nodes. Cite `source_location` for code claims and
`source_file` plus `source_location` for authored content. Graph edges are leads
to confirm in source or cards, never verdicts; INFERRED edges are weaker than
EXTRACTED ones. `code-implementer` and `code-reviewer` also run a full
duplication audit: canonical labels defined twice, hubs bypassed instead of
reused, unexpected new hubs and cross-layer edges.

Dirty `graphify-out/` files after hooks or incremental updates are expected;
never skip graphify for that reason. Skip it only for a question about stale or
incorrect graph output, or when the user says not to use it. After modifying
code, run `graphify update .` (AST-only, no API cost).
`graphify-out/GRAPH_REPORT.md` is for broad architecture review, or when query,
path and explain do not surface enough context; if
`graphify-out/wiki/index.md` exists, use it for broad navigation. Use
`graphify save-result --outcome useful|dead_end|corrected` to feed lessons back,
except from read-only reviewers (`code-reviewer`, `content-critic`,
`pck-reviewer`, `narrative-reviewer`).

A committed `graphify-out/graph.json` is rewritten whole on every build; never
flag the diff as churn or suggest skipping the rebuild or its hooks.

### Graphs and build rules

| Graph       | Path                                   | MCP namespace        | Use                                                                  | Build                                         |
| ----------- | -------------------------------------- | -------------------- | -------------------------------------------------------------------- | --------------------------------------------- |
| Codebase    | `graphify-out/graph.json`              | `graphify-local`     | Code structure, call paths and toolchain.                            | `graphify update .` (or git hooks); AST-only. |
| Coverage    | `docs/graphify-out/graph.json`         | `coverage-local`     | Specification topics and how they map to rooms and game content.     | From `docs/`; semantic backend.               |
| Interaction | `graphify-out/interactions/graph.json` | `interactions-local` | Authored entity chains, conversation flow and gameplay reachability. | Generated from validated cards.               |

- **Build the coverage graph only from `docs/`.** Change directory to `docs/`
  first (the graphify skill writes `graphify-out/` relative to the current
  directory), then use the skill on that folder. It indexes the spec PDFs and
  content docs, needs a semantic backend (the session model via the graphify
  skill, or Ollama). Never build from the repo root: it would overwrite the
  codebase graph. For offline extraction, `cd docs` then
  `graphify extract . --backend ollama --max-concurrency 1` (requires the
  `ollama` extra; CLI flags override `GRAPHIFY_BACKEND=none`). Rebuild only when
  the spec or coverage map changes.
- **Target the right graph.** From the repo root, `graphify query` reads the
  code graph; from `docs/` it reads the coverage graph. Pass `--graph <path>` to
  target one directly, for example
  `graphify query "item clock key" --graph graphify-out/interactions/graph.json`.
- **The coverage graph is evidence, not proof.** Check confidence-tagged edges
  and PDF citations before treating a topic as covered. An absent path is not
  proof of a gap.
- **Never hand-edit generated graph output.** The interaction graph is derived
  from validated cards, never hand edited, and is not an authority for course
  facts. Regenerate it with the commands in
  [content-toolchain.md §8](docs/developer/content-toolchain.md#8-interaction-graph).
- **Keep the root `.graphifyignore`.** It keeps `docs/exam-specs/` and coverage
  graph outputs out of the codebase scan; without it, a full scan at the repo
  root would pull the specification into the code graph.

## Documentation

- [documentation-style-guide.md](docs/developer/documentation-style-guide.md)
  owns documentation style, ownership, structure and audit scope. Link to it;
  never restate its rules.
- **AGENTS files route; docs own policy.** Keep `AGENTS.md` cross-cutting: module
  rules live in the doc that owns the subject and are linked from here.
- **Delivery narrative belongs in `.opencode/scratchpad/` only.** Documentation,
  source files and code comments must not record what was implemented, in what
  order, in which increment or with what evidence
  ([What never belongs](docs/developer/documentation-style-guide.md#what-never-belongs)).
- **Same-change obligation.** A change to documented behaviour carries its
  documentation update in the same slice, delegated to `docs` (`agents/docs.md`).
  This binds `code-lead` and `content-editor`.
- `docs` owns all documentation — `docs/developer/**`, `docs/content/**`, root
  `README.md`, `AGENTS.md` and agent instruction files — and edits it without
  clearance, except coverage facts in `docs/content/spec-topics.yaml`
  (content-editor's decision) and design decisions in cards (user's); design
  decisions stay with the user. It may update `AGENTS.md` when a workflow or
  delegation change requires it.
- `docs/feature-plans/` holds user-owned plan and decision records, outside
  `docs` agent ownership and documentation audits.
- **Content W6 exception.** `content-editor` may run `npm run content:validate`
  and `npm run content:graph` during review, and the mechanical W6 commands
  (`npm run content:generate`, `content:verify`) for accepted content.
  Generation and the graph build write `src/content/authored/*.ts` and
  `graphify-out/interactions/graph.json`. `content-editor` must not author
  toolchain code or hand-edit generated files; toolchain, generator or
  verification failures it cannot fix as content go to `code-lead`.
- Card/topic-file precedence: `content-toolchain.md` §2.
- Coverage facts and authority: `coverage-rules.md` (`spec-topics.yaml`
  authored by `content-editor`).
- `docs` must keep `agents/code-reviewer.md`'s "Key documentation references",
  every agent file's documentation-reference list (content-editor Rule owners,
  reviewers' Read first, writer Mandatory reading, test-planner,
  code-implementer and browser-tester authority lists), the Documentation
  Landscape in `agents/docs.md` and `docs/developer/README.md` synchronised
  with the documentation `docs` maintains.

## Language and tone

- Use **British English** at all times.
- **Banned words**, unless used in the most literal sense and no other word
  fits: quiet/quietly, honest/honestly, caveat/caveats, delve/delving/delves,
  tapestry/tapestries, and "the thing nobody…" or any variation.

### Player-facing prose

- Always follow
  [narrative-principles.md](docs/content/narrative-principles.md).
- Never use semicolons, dashes or em dashes
  ([prime directive](docs/content/narrative-principles.md#prime-directive)).

### Non-player-facing prose

Docs, comments and chat responses must be:

- as simple and as concise as possible while preserving clarity and nuance;
- free of filler adjectives unless one is needed to convey the meaning;
- written as short lists and bullets rather than long paragraphs.

## Environment and commits

[devcontainer.md](docs/developer/devcontainer.md) owns the image, pinned tools,
setup and check commands. Rules that bite during work:

- Use local package scripts, never a global copy (scripts and exclusions:
  `package.json`, devcontainer §Formatting).
- opencode v2 installs from `https://opencode.ai/v2/install`. The plain
  `/install` URL installs legacy v1; never substitute it when rebuilding or
  reinstalling.
- The bind-mount source directories must exist on the **host** before
  `devcontainer up`, or creation fails with "invalid mount configuration":
  `mkdir -p ~/.config/gh ~/.config/opencode ~/.local/share/opencode`. Never add
  `consistency=cached` to those mounts; the Linux/rootless daemon rejects it.
  `gh auth login` and opencode credentials persist in them, so log in once.
- Bump global tools as shown in
  [devcontainer.md](docs/developer/devcontainer.md#container-setup), then re-run
  `playwright install --with-deps` when Playwright changes.
- **Never make path-limited commits.** The hook updates the index and rejects a
  commit made with explicit paths. It needs GNU or BSD `find` with `-maxdepth`
  and `-iname`, which the devcontainer provides.

The `pre-commit` hook deletes root `PLAYTEST*`/`playtest*` files, runs
`sync:vibe` when canonical agent/config sources are staged, formats and lints
staged files, and blocks the commit on failure (`.husky/pre-commit`,
`.husky/lint-staged.sh`).
