// Regenerates the Vibe-side config from the OpenCode sources of truth:
//   agents/<name>.md  -> .opencode/agents/<name>.md (frontmatter preserved from
//                        the existing generated file — edit it there)
//   opencode.json     -> .vibe/config.toml (default_agent + local MCP servers)
// Skills need no generated copies: Vibe adapts .opencode/skills/ as a foreign
// OpenCode plugin and both CLIs read .agents/skills/ natively; this script only
// validates every shared skill's frontmatter so both can load it.
// Run with `npm run sync:vibe` after changing any of those sources.

import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from 'node:fs';
import nodePath from 'node:path';
import process from 'node:process';

const ROOT = process.cwd();
const CANONICAL_DIRECTORY = nodePath.join(ROOT, 'agents');
const GENERATED_AGENTS_DIRECTORY = nodePath.join(ROOT, '.opencode', 'agents');
const VIBE_DIRECTORY = nodePath.join(ROOT, '.vibe');
const OPENCODE_CONFIG_PATH = nodePath.join(ROOT, 'opencode.json');
const VIBE_CONFIG_PATH = nodePath.join(VIBE_DIRECTORY, 'config.toml');
const SKILL_DIRECTORIES = [
  nodePath.join(ROOT, '.opencode', 'skills'),
  nodePath.join(ROOT, '.agents', 'skills'),
];

type OpencodeServer = { type?: string; command?: string[] };
type OpencodeConfig = {
  default_agent?: string;
  mcp?: { servers?: Record<string, OpencodeServer> };
};

function splitFrontmatter(text: string): string | undefined {
  const lines = text.split('\n');
  if (lines[0]?.trim() !== '---') return undefined;
  const end = lines.indexOf('---', 1);
  return end === -1 ? undefined : lines.slice(0, end + 1).join('\n');
}

function tomlString(value: string): string {
  const escaped = value
    .replaceAll('\\', String.raw`\\`)
    .replaceAll('"', String.raw`\"`);
  return `"${escaped}"`;
}

function renderVibeConfig(config: OpencodeConfig): string {
  const lines: string[] = [
    '# Generated from opencode.json by `npm run sync:vibe`. Edit opencode.json,',
    '# not this file. Project config loads only when this folder is trusted.',
    '',
  ];
  if (config.default_agent !== undefined) {
    lines.push(`default_agent = ${tomlString(config.default_agent)}`, '');
  }
  const servers = Object.entries(config.mcp?.servers ?? {}).toSorted(
    ([a], [b]) => a.localeCompare(b),
  );
  for (const [name, server] of servers) {
    const [command, ...rest] =
      server.type === 'local' && Array.isArray(server.command)
        ? server.command
        : [];
    if (command === undefined) {
      process.stderr.write(`skipping non-local MCP server '${name}'\n`);
      continue;
    }
    lines.push(
      `# MCP server '${name}' from opencode.json (runs in the session working directory).`,
      '[[mcp_servers]]',
      `name = ${tomlString(name)}`,
      'transport = "stdio"',
      `command = ${tomlString(command)}`,
      `args = [${rest.map((value) => tomlString(value)).join(', ')}]`,
      '',
    );
  }
  lines.push(
    '# opencode.json keys with no Vibe equivalent: permissions, experimental.subagent_depth.',
  );
  return `${lines.join('\n')}\n`;
}

function syncVibeConfig(): void {
  const parsed = JSON.parse(
    readFileSync(OPENCODE_CONFIG_PATH, 'utf8'),
  ) as OpencodeConfig;
  mkdirSync(VIBE_DIRECTORY, { recursive: true });
  writeFileSync(VIBE_CONFIG_PATH, renderVibeConfig(parsed));
  process.stdout.write('synced .vibe/config.toml from opencode.json\n');
}

function syncOpencodeAgents(): void {
  mkdirSync(GENERATED_AGENTS_DIRECTORY, { recursive: true });
  const names = readdirSync(CANONICAL_DIRECTORY)
    .filter((file) => file.endsWith('.md'))
    .map((file) => nodePath.basename(file, '.md'))
    .toSorted((a, b) => a.localeCompare(b));
  for (const name of names) {
    const body = readFileSync(
      nodePath.join(CANONICAL_DIRECTORY, `${name}.md`),
      'utf8',
    ).trimEnd();
    const generatedPath = nodePath.join(
      GENERATED_AGENTS_DIRECTORY,
      `${name}.md`,
    );
    const existing = existsSync(generatedPath)
      ? readFileSync(generatedPath, 'utf8')
      : undefined;
    const frontmatter =
      existing === undefined ? undefined : splitFrontmatter(existing);
    if (frontmatter === undefined) {
      process.stderr.write(
        `no frontmatter found for ${name}; wrote a default\n`,
      );
    }
    const resolved =
      frontmatter ?? `---\ndescription: "${name} agent"\nmode: subagent\n---`;
    const note = `<!-- Generated from agents/${name}.md by \`npm run sync:vibe\`. Edit the canonical file, not this one. -->\n\n`;
    writeFileSync(generatedPath, `${resolved}\n${note}${body}\n`);
    process.stdout.write(`synced ${name}\n`);
  }
}

function skillFrontmatter(text: string): Record<string, string> | undefined {
  const lines = text.split('\n');
  if (lines[0]?.trim() !== '---') return undefined;
  const end = lines.indexOf('---', 1);
  if (end === -1) return undefined;
  const fields: Record<string, string> = {};
  for (const line of lines.slice(1, end)) {
    const colon = line.indexOf(':');
    const key = colon > 0 ? line.slice(0, colon) : '';
    if (/^[\w-]+$/.test(key)) {
      fields[key] = line
        .slice(colon + 1)
        .trim()
        .replaceAll(/^"|"$/g, '');
    }
  }
  return fields;
}

function checkSkill(
  skillPath: string,
  directoryLabel: string,
  entryName: string,
  seenNames: Map<string, string>,
): void {
  if (!existsSync(skillPath)) {
    process.stderr.write(
      `skill '${entryName}' in ${directoryLabel} has no SKILL.md\n`,
    );
    return;
  }
  const fields = skillFrontmatter(readFileSync(skillPath, 'utf8'));
  const name = fields?.name ?? entryName;
  if (fields?.name === undefined || fields.description === undefined) {
    process.stderr.write(
      `skill '${entryName}' in ${directoryLabel} needs name and description frontmatter; Vibe will fail to load it\n`,
    );
  }
  const previous = seenNames.get(name);
  if (previous === undefined) {
    seenNames.set(name, directoryLabel);
  } else {
    process.stderr.write(
      `skill name '${name}' in both ${previous} and ${directoryLabel}; the first one loaded wins\n`,
    );
  }
  process.stdout.write(`checked skill ${name}\n`);
}

function checkSharedSkills(): void {
  const seenNames = new Map<string, string>();
  for (const directory of SKILL_DIRECTORIES) {
    if (!existsSync(directory)) continue;
    const relative = nodePath.relative(ROOT, directory);
    const entries = readdirSync(directory, { withFileTypes: true });
    for (const entry of entries) {
      if (!entry.isDirectory()) continue;
      checkSkill(
        nodePath.join(directory, entry.name, 'SKILL.md'),
        relative,
        entry.name,
        seenNames,
      );
    }
  }
}

syncVibeConfig();
syncOpencodeAgents();
checkSharedSkills();
