# Agent and config sync between OpenCode and Vibe

The repository keeps agent instructions and shared CLI configuration in one
canonical place each, and generates the per-CLI files from them. Run
`npm run sync:vibe` (which runs `tools/sync-vibe.ts`) after changing any
canonical source, and commit the generated files together with the change.

## Layout

| Path                         | Role                                                                            |
| ---------------------------- | ------------------------------------------------------------------------------- |
| `agents/<name>.md`           | Canonical agent instruction bodies (markdown, no frontmatter). Edit these.      |
| `opencode.json`              | Canonical shared config: default agent and MCP servers. Edit this.              |
| `.opencode/agents/<name>.md` | Generated: OpenCode frontmatter (permissions) plus body. Do not edit directly.  |
| `.vibe/config.toml`          | Generated: `default_agent` plus `[[mcp_servers]]` blocks. Do not edit directly. |
| `.vibe/agents/<name>.toml`   | Hand-maintained Vibe agent configs (permissions, `system_prompt_id`).           |
| `.vibe/prompts/<name>.md`    | Symlinks to `agents/<name>.md`; Vibe loads the body through these.              |
| `.agents/skills/`            | Hand-authored skills, read natively by both CLIs.                               |
| `.opencode/skills/`          | Tool-managed skills; Vibe adapts them as a foreign OpenCode plugin.             |

## How a change flows

1. Edit `agents/<name>.md` for instructions or `opencode.json` for shared
   config. Edit an OpenCode agent's frontmatter in the generated
   `.opencode/agents/<name>.md`; the sync preserves it. Edit a Vibe agent's
   tool rules in its `.vibe/agents/<name>.toml`.
2. Run `npm run sync:vibe`. It regenerates `.opencode/agents/*.md` and
   `.vibe/config.toml`, and validates the frontmatter of every skill under
   `.opencode/skills/` and `.agents/skills/` (name and description required;
   duplicate skill names across the two directories are reported). The
   `pre-commit` hook runs this automatically and stages the regenerated files
   whenever `agents/`, `opencode.json` or `tools/sync-vibe.ts` are staged, so
   a normal commit cannot land out-of-sync configs.
3. Commit the canonical file and the generated files in the same change.

## What each CLI reads

- OpenCode reads `.opencode/agents/*.md` and `opencode.json` directly.
- Vibe reads `.vibe/config.toml`, spawns the MCP servers listed there, and
  loads each subagent from `.vibe/agents/<name>.toml`, whose
  `system_prompt_id` points at the symlinked prompt in `.vibe/prompts/`.
  Project `.vibe/` config loads only when the folder is trusted, and agents
  and MCP servers load at startup, so restart Vibe after changing them.

## Boundaries

- `.vibe/agents/*.toml` files are not generated: they accumulate Vibe-only
  permission rules, so only their `description`, `agent_type` and
  `system_prompt_id` mirror the OpenCode frontmatter.
- `opencode.json` keys with no Vibe equivalent — `permissions` and
  `experimental.subagent_depth` — are not ported; the generated
  `.vibe/config.toml` notes this in a trailing comment.
- Skills need no sync: both CLIs read the shared locations above natively.
