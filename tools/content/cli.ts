// CLI entry points for the content scripts (content-toolchain.md §3–§5 and
// INTERACTION_GRAPH_PLAN.md §Artefacts). runCli is side-effect free so the
// seams can be imported by tests; main is the only entrypoint that writes real
// files or sets process.exitCode.

import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from 'node:fs';
import nodePath from 'node:path';
import process from 'node:process';
import { pathToFileURL } from 'node:url';
import type {
  CardFile,
  CliRun,
  ContentIo,
  Finding,
  ValidationOptions,
} from './contracts.ts';
import { parseCardSet } from './schema.ts';
import { asObjectArray, asText, finding } from './gates/common.ts';
import { buildCatalogues } from './generate.ts';
import { buildLineIndex, emitCatalogueIndexed } from './emit.ts';
import { emitInteractionGraph, type InteractionGraphSources } from './graph.ts';
import { scaffoldArea } from './scaffold.ts';
import { validateCommand } from './validate.ts';
import {
  parseRenderArguments,
  renderQuestArea,
  RENDER_USAGE,
} from './render.ts';

const ROOT = process.cwd();
const CONTENT_ROOT = nodePath.join(ROOT, 'docs', 'content');
// io-relative: the ContentIo seam resolves it against the content root.
const SPEC_TOPICS_PATH = 'spec-topics.yaml';
const TABLES_SOURCE_PATH = nodePath.join(
  ROOT,
  'src',
  'core',
  'commands',
  'interactionTables.ts',
);
const GRAPH_PATH = 'graphify-out/interactions/graph.json';
const USAGE =
  'usage: content:validate | content:scaffold | content:generate | content:graph';

// --out resolution lives in exactly one place (quests-renderer plan §5.1):
// absolute paths pass through, relative paths resolve against the root the
// render branch passes.
export function resolveOutPath(path: string, rootDirectory: string): string {
  return nodePath.resolve(rootDirectory, path);
}

function yamlFiles(directory: string, prefix: string): readonly string[] {
  if (!existsSync(directory)) return [];
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const relative = `${prefix}${entry.name}`;
    if (entry.isDirectory()) {
      return yamlFiles(nodePath.join(directory, entry.name), `${relative}/`);
    }
    return entry.name.endsWith('.yaml') ? relative : [];
  });
}

function diskIo(): ContentIo {
  return {
    readFile(path: string): string | undefined {
      const full = nodePath.join(CONTENT_ROOT, path);
      return existsSync(full) ? readFileSync(full, 'utf8') : undefined;
    },
    writeFile(path: string, text: string): void {
      // Both generated catalogues and the graph are repository-root relative;
      // only authored card reads and scaffold writes use the content root.
      const isRootRelative =
        path.startsWith('graphify-out/') || path.startsWith('src/');
      const base = isRootRelative ? ROOT : CONTENT_ROOT;
      // Renderer writes are absolute by construction (resolveOutPath); every
      // other caller stays relative and keeps the base logic above.
      const full = nodePath.isAbsolute(path) ? path : nodePath.join(base, path);
      mkdirSync(nodePath.dirname(full), { recursive: true });
      writeFileSync(full, text, 'utf8');
    },
    listFiles(prefix: string): readonly string[] {
      return yamlFiles(CONTENT_ROOT, '').filter((path) =>
        path.startsWith(prefix),
      );
    },
    exists(path: string): boolean {
      return existsSync(nodePath.join(CONTENT_ROOT, path));
    },
  };
}

// Spec-topic IDs come from the declared spec-topics card (plan §3.7 Step B
// item 1): coverageOptions reads that one card through the injected io and
// returns the declared registry ids. The registry is mandatory on the
// whole-card-set CLI path, so a missing or empty card keeps the flag set with
// no ids and fails content-ids instead of disabling topic checks. This helper
// ignores parseCardSet findings deliberately: a malformed card surfaces
// through the full-set parse and the schema shape gate instead.
export function coverageOptions(io: ContentIo): ValidationOptions {
  const text = io.readFile(SPEC_TOPICS_PATH);
  if (text === undefined) {
    return { topicOverlap: true, requireSpecTopicRegistry: true };
  }
  const parsed = parseCardSet({ files: [{ path: SPEC_TOPICS_PATH, text }] });
  const ids = asObjectArray(parsed.parsed[SPEC_TOPICS_PATH]?.['topics'])
    .map((topic) => asText(topic['id']))
    .filter((id) => id.length > 0);
  return ids.length === 0
    ? { topicOverlap: true, requireSpecTopicRegistry: true }
    : {
        topicOverlap: true,
        coverageTopicIds: ids,
        requireSpecTopicRegistry: true,
      };
}

function cardFilesOf(io: ContentIo): readonly CardFile[] {
  const files: CardFile[] = [];
  const paths = io.listFiles('');
  for (const path of paths) {
    const text = io.readFile(path);
    if (text !== undefined) files.push({ path, text });
  }
  return files;
}

function findingLines(findings: readonly Finding[]): readonly string[] {
  return findings.map(
    (finding) =>
      `${finding.path}:${finding.entry} — ${finding.level === 'warning' ? 'warning: ' : ''}${finding.message} — ${finding.gate}`,
  );
}

function worldOption(areaId: string, argv: readonly string[]) {
  const worldIndex = argv.indexOf('--world');
  const startIndex = argv.indexOf('--start-area');
  const id = worldIndex === -1 ? `world-${areaId}` : argv[worldIndex + 1];
  const startAreaId =
    startIndex === -1 ? `area-${areaId}` : argv[startIndex + 1];
  return id === undefined || startAreaId === undefined
    ? undefined
    : { id, startAreaId };
}

function renderCommand(
  io: ContentIo,
  areaId: string | undefined,
  flags: readonly string[],
): CliRun {
  const stdout: string[] = [];
  const stderr: string[] = [];
  const parsedArguments = parseRenderArguments(areaId, flags);
  if (!parsedArguments.ok) {
    stderr.push(RENDER_USAGE);
    return { stdout, stderr, exitCode: 1 };
  }
  const { args } = parsedArguments;
  const questsPath = `${args.areaId}/quests.yaml`;
  // Absence is checked before parsing so it takes precedence over every
  // parse finding (quests.md §3, plan §5.1).
  if (!io.exists(questsPath)) {
    stderr.push(
      ...findingLines([
        finding(
          questsPath,
          args.areaId,
          `no quests.yaml found for area '${args.areaId}'`,
          'quest-content',
        ),
      ]),
    );
    return { stdout, stderr, exitCode: 1 };
  }
  const result = renderQuestArea(args, cardFilesOf(io));
  if (result.exitCode !== 0) {
    stderr.push(...findingLines(result.stderr));
    return { stdout, stderr, exitCode: 1 };
  }
  if (args.out === undefined) {
    stdout.push(...result.stdout);
  } else {
    const resolved = resolveOutPath(args.out, ROOT);
    io.writeFile(resolved, result.stdout.join('\n'));
    stdout.push(`wrote ${resolved}`);
  }
  return { stdout, stderr, exitCode: 0 };
}

function graphCommand(
  io: ContentIo,
  command: string,
  options: ValidationOptions | undefined,
  sources: InteractionGraphSources | undefined,
): CliRun {
  const stdout: string[] = [];
  const stderr: string[] = [];
  const parsed = parseCardSet({ files: cardFilesOf(io) });
  if (parsed.findings.length > 0) {
    stderr.push(...findingLines(parsed.findings));
    return { stdout, stderr, exitCode: 1 };
  }
  const cards = {
    cards: Object.entries(parsed.parsed).map(([path, data]) => ({
      path,
      data,
    })),
  };
  const settings: ValidationOptions = {
    topicOverlap: true,
    ...options,
    retiredKeywordFindings: false,
  };
  const build = buildCatalogues(cards, settings);
  if (!build.ok) {
    stderr.push(...findingLines(build.findings));
    return { stdout, stderr, exitCode: 1 };
  }
  const emissions = build.outputs.map((output) => ({
    path: output.path,
    ...emitCatalogueIndexed({
      name: output.name,
      typeName: output.typeName,
      importPath: output.importPath,
      entries: build.catalogues[output.name],
    }),
  }));
  const index = buildLineIndex(
    emissions.map((emission) => ({
      path: emission.path,
      locations: emission.locations,
    })),
  );
  const graph = emitInteractionGraph(build, index, sources);
  io.writeFile(GRAPH_PATH, JSON.stringify(graph, undefined, 2));
  if (command === 'generate') {
    for (const emission of emissions) {
      io.writeFile(emission.path, emission.text);
    }
    stdout.push(`generated ${String(emissions.length)} files`);
  } else {
    stdout.push(`wrote ${GRAPH_PATH}`);
  }
  return { stdout, stderr, exitCode: 0 };
}

export function runCli(
  argv: readonly string[],
  io: ContentIo,
  options?: ValidationOptions,
  sources?: InteractionGraphSources,
): CliRun {
  const [command, areaId, ...flags] = argv;
  const stdout: string[] = [];
  const stderr: string[] = [];

  if (command === 'validate') {
    const result = validateCommand({ files: cardFilesOf(io) }, options);
    stderr.push(...findingLines(result.findings));
    return { stdout, stderr, exitCode: result.exitCode };
  }

  if (command === 'scaffold') {
    if (areaId === undefined || areaId.length === 0) {
      stderr.push('usage: content:scaffold -- <area-id> [--force]');
      return { stdout, stderr, exitCode: 1 };
    }
    const world = worldOption(areaId, flags);
    const result = scaffoldArea(
      areaId,
      {
        force: flags.includes('--force'),
        ...(world !== undefined && { world }),
      },
      io,
    );
    stdout.push(
      `written: ${result.written.join(', ') || 'none'}\nrefused: ${result.refused.join(', ') || 'none'}`,
    );
    return { stdout, stderr, exitCode: 0 };
  }

  if (command === 'render') {
    return renderCommand(io, areaId, flags);
  }

  if (command === 'graph' || command === 'generate') {
    return graphCommand(io, command, options, sources);
  }

  stderr.push(USAGE);
  return { stdout, stderr, exitCode: 1 };
}

function main(): void {
  const interactionTablesText = existsSync(TABLES_SOURCE_PATH)
    ? readFileSync(TABLES_SOURCE_PATH, 'utf8')
    : undefined;
  const io = diskIo();
  const result = runCli(process.argv.slice(2), io, coverageOptions(io), {
    ...(interactionTablesText !== undefined && { interactionTablesText }),
  });
  for (const line of result.stdout) process.stdout.write(`${line}\n`);
  for (const line of result.stderr) process.stderr.write(`${line}\n`);
  process.exitCode = result.exitCode;
}

const entry = process.argv[1];
if (entry !== undefined && import.meta.url === pathToFileURL(entry).href) {
  main();
}
