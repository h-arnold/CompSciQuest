// Deterministic fixtures and named seam loaders for the interaction-graph red
// tests. No real filesystem, YAML on disk, browser, wall clock or network.
import { expect } from 'vitest';

export const AREA_ID = '1-2-1-data-representation';
export const AREA_PATH = `${AREA_ID}/rooms.yaml`;
export const NPC_PATH = `${AREA_ID}/npcs.yaml`;
export const QUIZ_PATH = `${AREA_ID}/quizzes.yaml`;
export const PUZZLE_PATH = `${AREA_ID}/puzzles.yaml`;
export const HAZARD_PATH = `${AREA_ID}/hazards.yaml`;
export const HINT_PATH = `${AREA_ID}/hints.yaml`;

type Data = Record<string, unknown>;
export interface ParsedCard {
  readonly path: string;
  readonly data: Data;
}
interface CardSet {
  readonly cards: readonly ParsedCard[];
}
const parsedSet = (...cards: ParsedCard[]): CardSet => ({ cards });

// Variable-path dynamic import kept out of static typechecking; resolved by
// Vite relative to this file, exactly as in the other toolchain fixtures.
async function importModule(path: string): Promise<Record<string, unknown>> {
  const loaded = await import(/* @vite-ignore */ path);
  return loaded as Record<string, unknown>;
}

// ---------------------------------------------------------------------------
// Public seams assumed by the tests. Recorded verbatim in the red report.
// ---------------------------------------------------------------------------

export type CatalogueName =
  | 'worlds'
  | 'areas'
  | 'rooms'
  | 'items'
  | 'actors'
  | 'actorStates'
  | 'conversationTopics'
  | 'nodes'
  | 'quizzes'
  | 'questions'
  | 'puzzles'
  | 'hazards'
  | 'hints'
  | 'specTopics';

export interface Finding {
  readonly path: string;
  readonly entry: string;
  readonly message: string;
  readonly gate: string;
  readonly level?: 'error' | 'warning';
}

export interface CatalogueOutput {
  readonly path: string;
  readonly name: CatalogueName;
  readonly typeName: string;
  readonly importPath: string;
}

export interface BuiltCatalogues {
  readonly ok: boolean;
  readonly findings: readonly Finding[];
  readonly bundle: Record<string, unknown>;
  readonly outputs: readonly CatalogueOutput[];
  readonly catalogues: Readonly<Record<CatalogueName, readonly Data[]>>;
  readonly cardPaths: Readonly<Record<string, string>>;
}

export interface GraphNode {
  readonly id: string;
  readonly label: string;
  readonly source_file: string;
  readonly source_location: string;
  readonly file_type: string;
  readonly _origin: string;
  readonly metadata: Data;
}

export interface GraphLink {
  readonly source: string;
  readonly target: string;
  readonly relation: string;
  readonly confidence: string;
  readonly source_file: string;
  readonly source_location: string;
  readonly _origin: string;
  readonly metadata: Data;
}

export interface InteractionGraph {
  readonly directed: boolean;
  readonly multigraph: boolean;
  readonly nodes: readonly GraphNode[];
  readonly links: readonly GraphLink[];
}

export interface CatalogueEmit {
  readonly name: string;
  readonly typeName: string;
  readonly importPath: string;
  readonly entries: readonly Data[];
}

export interface CatalogueEmission {
  readonly text: string;
  readonly locations: Readonly<Record<string, number>>;
}

export interface LineIndexEntry {
  readonly source_file: string;
  readonly source_location: string;
}
export type LineIndex = Readonly<Record<string, LineIndexEntry>>;

export interface CliRun {
  readonly stdout: readonly string[];
  readonly stderr: readonly string[];
  readonly exitCode: number;
}

export interface ContentIoLike {
  readFile(path: string): string | undefined;
  writeFile(path: string, text: string): void;
  listFiles(prefix: string): readonly string[];
  exists(path: string): boolean;
}

interface Options {
  readonly topicOverlap?: boolean;
}
interface Generated {
  readonly ok: boolean;
  readonly files: readonly { readonly path: string; readonly text: string }[];
}

export interface GenerateSeam {
  buildCatalogues(cards: CardSet, options?: Options): BuiltCatalogues;
  generateContent(cards: CardSet, options?: Options): Generated;
}

export interface EmitSeam {
  emitCatalogueIndexed(spec: CatalogueEmit): CatalogueEmission;
  buildLineIndex(
    emissions: readonly {
      readonly path: string;
      readonly locations: Readonly<Record<string, number>>;
    }[],
  ): LineIndex;
}

async function seam(
  path: string,
  names: readonly string[],
  reason: string,
): Promise<Record<string, unknown>> {
  const module = await importModule(path);
  for (const name of names) {
    expect(
      module[name],
      `${name} must be exported from ${path} (${reason})`,
    ).toBeTypeOf('function');
  }
  return module;
}

export async function loadGenerateSeam(): Promise<GenerateSeam> {
  const module = await seam(
    '../../tools/content/generate',
    ['buildCatalogues', 'generateContent'],
    'INTERACTION_GRAPH_PLAN.md §Generator reuse / Required seam',
  );
  return {
    buildCatalogues: module[
      'buildCatalogues'
    ] as GenerateSeam['buildCatalogues'],
    generateContent: module[
      'generateContent'
    ] as GenerateSeam['generateContent'],
  };
}

export async function loadEmitSeam(): Promise<EmitSeam> {
  const module = await seam(
    '../../tools/content/emit',
    ['emitCatalogueIndexed', 'buildLineIndex'],
    'INTERACTION_GRAPH_PLAN.md §Line index — generated text must not change',
  );
  return {
    emitCatalogueIndexed: module[
      'emitCatalogueIndexed'
    ] as EmitSeam['emitCatalogueIndexed'],
    buildLineIndex: module['buildLineIndex'] as EmitSeam['buildLineIndex'],
  };
}

export interface TableInteractionRow {
  readonly itemId?: string;
  readonly targetId?: string;
  readonly roomId: string;
  readonly flags?: readonly string[];
  readonly groupFlag?: string;
  readonly text?: string;
  readonly requires?: readonly string[];
  readonly setsFlag?: string;
}

export interface GraphSources {
  readonly useInteractions?: readonly TableInteractionRow[];
  readonly putInteractions?: readonly TableInteractionRow[];
  readonly takeInteractions?: readonly TableInteractionRow[];
  readonly authoredUses?: readonly TableInteractionRow[];
  readonly interactionTablesText?: string;
}

export async function loadGraphSeam(): Promise<
  (
    build: BuiltCatalogues,
    index: LineIndex,
    sources?: GraphSources,
  ) => InteractionGraph
> {
  const module = await seam(
    '../../tools/content/graph',
    ['emitInteractionGraph'],
    'INTERACTION_GRAPH_PLAN.md §Graph shape and §Edge kinds',
  );
  return module['emitInteractionGraph'] as (
    build: BuiltCatalogues,
    index: LineIndex,
    sources?: GraphSources,
  ) => InteractionGraph;
}

// runCli must be side-effect free on import: main() runs only as an entrypoint.
export async function loadCliSeam(): Promise<
  (argv: readonly string[], io: ContentIoLike, sources?: GraphSources) => CliRun
> {
  const module = await seam(
    '../../tools/content/cli',
    ['runCli'],
    'INTERACTION_GRAPH_PLAN.md §Artefacts — graph and generate commands',
  );
  return module['runCli'] as (
    argv: readonly string[],
    io: ContentIoLike,
    sources?: GraphSources,
  ) => CliRun;
}

export interface MemoryIo {
  readonly io: ContentIoLike;
  readonly writes: { readonly path: string; readonly text: string }[];
}

export function memoryIo(
  cardFiles: readonly { readonly path: string; readonly text: string }[],
): MemoryIo {
  const files = new Map<string, string>(
    cardFiles.map((card) => [card.path, card.text]),
  );
  const writes: { readonly path: string; readonly text: string }[] = [];
  const io: ContentIoLike = {
    readFile(path: string): string | undefined {
      return files.get(path);
    },
    writeFile(path: string, text: string): void {
      files.set(path, text);
      writes.push({ path, text });
    },
    listFiles(prefix: string): readonly string[] {
      const paths: string[] = [];
      for (const path of files.keys()) {
        if (path.startsWith(prefix)) paths.push(path);
      }
      return paths;
    },
    exists(path: string): boolean {
      return files.has(path);
    },
  };
  return { io, writes };
}

export interface IndexedGraph {
  readonly graph: InteractionGraph;
  readonly index: LineIndex;
  readonly emissions: readonly {
    readonly path: string;
    readonly text: string;
    readonly locations: Readonly<Record<string, number>>;
  }[];
  readonly build: BuiltCatalogues;
}

// Build one graph through the three pinned seams, with injected in-memory cards.
export async function buildGraphWithIndex(
  cards: CardSet,
  sources?: GraphSources,
): Promise<IndexedGraph> {
  const generate = await loadGenerateSeam();
  const emit = await loadEmitSeam();
  const emitInteractionGraph = await loadGraphSeam();
  const build = generate.buildCatalogues(cards, { topicOverlap: false });
  const emissions = build.outputs.map((output) => ({
    path: output.path,
    ...emit.emitCatalogueIndexed({
      name: output.name,
      typeName: output.typeName,
      importPath: output.importPath,
      entries: build.catalogues[output.name],
    }),
  }));
  const index = emit.buildLineIndex(
    emissions.map((emission) => ({
      path: emission.path,
      locations: emission.locations,
    })),
  );
  return {
    graph: emitInteractionGraph(build, index, sources),
    index,
    emissions,
    build,
  };
}

export async function graphFrom(
  cards: CardSet,
  sources?: GraphSources,
): Promise<InteractionGraph> {
  const built = await buildGraphWithIndex(cards, sources);
  return built.graph;
}

// ---------------------------------------------------------------------------
// Injected code-owned interaction tables (content-toolchain.md §4 flag-graph)
// ---------------------------------------------------------------------------

// itemId occurrences appear in the same order as the injected rows: the USE
// row first, then the AUTHORED_USES row, then the PUT row.
const TABLES_TEXT = [
  'export const USE_INTERACTIONS: readonly FlagInteraction[] = [',
  '  {',
  "    itemId: 'item-sort-plate',",
  '  },',
  '];',
  'export const AUTHORED_USES: readonly AuthoredUseInteraction[] = [',
  '  {',
  "    itemId: 'item-register-cache',",
  '  },',
  '];',
  'export const PUT_INTERACTIONS: readonly FlagInteraction[] = [',
  '  {',
  "    itemId: 'scenery-shade-hangers',",
  '  },',
  '  {',
  "    itemId: 'item-unknown-table-item',",
  '  },',
  '];',
].join('\n');

export function tableSources(): GraphSources {
  return {
    takeInteractions: [],
    useInteractions: [
      {
        itemId: 'item-sort-plate',
        targetId: 'item-plate-mount',
        roomId: 'room-sort-bay',
        flags: ['plate-seated'],
        requires: ['bins-labelled'],
      },
    ],
    authoredUses: [
      {
        itemId: 'item-register-cache',
        roomId: 'room-binary-hall',
        requires: ['container-unlocked:item-plate-mount'],
        setsFlag: 'cache-calibrated',
      },
    ],
    putInteractions: [
      {
        itemId: 'scenery-shade-hangers',
        roomId: 'room-sort-bay',
        flags: ['dressing-ordered'],
      },
      {
        itemId: 'item-unknown-table-item',
        roomId: 'room-unknown-table-room',
        flags: ['ghost-flag'],
      },
    ],
    interactionTablesText: TABLES_TEXT,
  };
}

// A wildcard put row (no `itemId`) shares the same table text: the text keeps
// one `itemId:` line per item-bearing row, so a line pairing that counts rows
// instead of skipping wildcard rows drops every citation (RC-REV-10).
export function tableSourcesWithWildcardPut(): GraphSources {
  const base = tableSources();
  return {
    ...base,
    putInteractions: [
      ...(base.putInteractions ?? []),
      {
        roomId: 'room-sort-bay',
        targetId: 'item-sort-plate',
        flags: ['wildcard-chute-seated'],
      },
    ],
  };
}

// ---------------------------------------------------------------------------
// Declared, deterministic card fixtures (test literals, never authored content)
// ---------------------------------------------------------------------------

const parse = (text: string): Data => JSON.parse(text) as Data;

// Declared card data as deterministic JSON literals. Prettier leaves template
// literal contents untouched, which keeps this fixture inside the 600-line cap.
export function graphCardSet(): CardSet {
  return parsedSet(
    {
      path: AREA_PATH,
      data: parse(`{
        "kind":"area","areaId":"${AREA_ID}",
        "definition":{"id":"area-${AREA_ID}","worldId":"world-${AREA_ID}","name":"The Switchyard","startRoomId":"room-binary-hall","lives":3},
        "worlds":[{"id":"world-${AREA_ID}","name":"The Switchyard","areaIds":["area-${AREA_ID}"],"startAreaId":"area-${AREA_ID}","lives":3}],
        "rooms":[
          {"id":"room-binary-hall","title":"Binary Hall","description":"A hall of five type bins.","exits":[{"direction":"east","targetRoomId":"room-sort-bay","conditions":[{"kind":"flag-set","flag":"bins-labelled"}],"blockedText":"The hatch is sealed."}],"score":0},
          {"id":"room-sort-bay","title":"Sort Bay","description":"A bay of sorting plates.","exits":[],"score":0}
        ],
        "items":[
          {"id":"item-register-cache","name":"register cache","aliases":["cache"],"portable":true,"description":"A small cache of registers.","initialRoom":"room-binary-hall"},
          {"id":"item-sort-plate","name":"sort plate","aliases":["plate"],"portable":true,"description":"A plate that sorts samples.","initialRoom":"item-plate-mount","targetedUses":[{"targetId":"item-register-cache","roomId":"room-sort-bay","requires":["bins-labelled"],"effects":[{"kind":"set-flag","flag":"plate-aligned","value":true}]}]},
          {"id":"item-plate-mount","name":"plate mount","aliases":["mount"],"portable":false,"description":"A mount fixed to the wall.","initialRoom":"room-sort-bay"}
        ]
      }`),
    },
    {
      path: NPC_PATH,
      data: parse(`{
        "kind":"npc",
        "actors":[{"id":"npc-archivist","aliases":["archivist"],"initialStateId":"actorstate-ready"}],
        "actorStates":[{"id":"actorstate-ready","stateDesc":"Ready.","specialDesc":"Waits."}],
        "conversationTopics":[
          {"id":"topic-data-types","actorId":"npc-archivist","match":{"kind":"askTell","objectIds":["data-types"]},"isActive":{"kind":"all","of":[{"kind":"not","of":{"kind":"flag-set","flag":"data-types-known"}},{"kind":"in-room","roomId":"room-binary-hall"},{"kind":"actor-state","actorId":"npc-archivist","stateId":"actorstate-ready"}]},"responses":["Types sort the world."],"strategy":{"kind":"once"},"effects":[{"kind":"enter-node","actorId":"npc-archivist","nodeId":"node-data-types"},{"kind":"set-flag","flag":"topic-opened","value":true},{"kind":"set-actor-state","actorId":"npc-archivist","stateId":"actorstate-ready"}],"prompt":"(You could ask about data types.)"},
          {"id":"topic-give-token","actorId":"npc-archivist","match":{"kind":"give","itemIds":["item-register-cache"]},"isActive":{"kind":"flag-set","flag":"bins-labelled"},"responses":["Taken."],"strategy":{"kind":"once"},"effects":[{"kind":"grant-item","itemId":"item-sort-plate"},{"kind":"set-actor-state","actorId":"npc-archivist","stateId":"actorstate-ready"},{"kind":"exit-node","actorId":"npc-archivist"},{"kind":"start-quiz","quizId":"quiz-data-types","actorId":"npc-archivist"}],"prompt":"(You could hand over the cache.)"},
          {"id":"topic-global","match":{"kind":"show","itemIds":["item-sort-plate"]},"isActive":{"kind":"flag-set","flag":"plate-aligned"},"responses":["Shown."],"strategy":{"kind":"once"},"effects":[],"prompt":"(You could show the plate.)"}
        ],
        "conversationNodes":[{"id":"node-data-types","actorId":"npc-archivist","isSticky":false,"topicIds":["topic-data-types","topic-give-token","topic-unresolved"],"defaultTopicId":"topic-data-types"}]
      }`),
    },
    {
      path: QUIZ_PATH,
      data: parse(`{
        "kind":"quiz",
        "quizzes":[{"id":"quiz-data-types","actorId":"npc-archivist","topicId":"data-types","score":1,"questionIds":["q-data-types-1","q-data-types-2"],"passMark":1,"onPass":[{"kind":"set-flag","flag":"quiz-passed:quiz-data-types","value":true},{"kind":"complete-topic","topicId":"data-types"}],"onFail":[{"kind":"change-lives","delta":-1,"reason":"A wrong answer costs a life."}]}],
        "questions":[
          {"id":"q-data-types-1","prompt":"Which type holds a whole number?","options":["integer","real"],"correctOptionIds":[0],"explanation":"An integer is a whole number.","authoring":{"assessmentObjective":"AO1","difficulty":"easy"}},
          {"id":"q-data-types-2","prompt":"Which type holds text?","options":["string","character"],"correctOptionIds":[0],"explanation":"A string holds a sequence of characters.","authoring":{"assessmentObjective":"AO2","difficulty":"easy"}}
        ]
      }`),
    },
    {
      path: PUZZLE_PATH,
      data: parse(`{
        "kind":"puzzle",
        "puzzles":[
          {"id":"puzzle-sort-types","topicId":"data-types","score":1,"requirements":[{"kind":"flag-set","flag":"bins-labelled"},{"kind":"all","of":[{"kind":"has-item","itemId":"item-register-cache"},{"kind":"not","of":{"kind":"flag-set","flag":"plate-aligned"}}]},{"kind":"visited-room","roomId":"room-sort-bay"},{"kind":"in-room","roomId":"room-binary-hall"},{"kind":"quiz-passed","quizId":"quiz-data-types"},{"kind":"topic-complete","topicId":"data-types"},{"kind":"puzzle-solved","puzzleId":"puzzle-prerequisite"}],"onSolve":[{"kind":"set-flag","flag":"types-sorted","value":true},{"kind":"grant-item","itemId":"item-sort-plate"},{"kind":"move-player","roomId":"room-sort-bay","reason":"The sorted door opens."},{"kind":"complete-topic","topicId":"data-types"},{"kind":"start-quiz","quizId":"quiz-data-types","actorId":"npc-archivist"},{"kind":"show-hint","hintId":"hint-sort-types","level":1,"text":"Look at the first bin."}],"dependsOn":["puzzle-prerequisite"],"hintSequenceId":"hint-sort-types","authoring":{"clues":["The first bin is labelled for a whole number.","The notice lists a string example."]}},
          {"id":"puzzle-prerequisite","topicId":"data-types","score":0,"requirements":[{"kind":"flag-set","flag":"bins-labelled"}],"onSolve":[],"dependsOn":[],"authoring":{"clues":["First clue.","Second clue."]}}
        ]
      }`),
    },
    {
      path: HAZARD_PATH,
      data: parse(`{
        "kind":"hazard",
        "hazards":[
          {"id":"hazard-overheat","trigger":{"kind":"on-room-enter","roomId":"room-binary-hall"},"when":{"kind":"all","of":[{"kind":"not","of":{"kind":"flag-set","flag":"cooling-fitted"}},{"kind":"in-room","roomId":"room-sort-bay"}]},"effects":[{"kind":"change-lives","delta":-1,"reason":"The cartridge overheats."},{"kind":"move-player","roomId":"room-sort-bay","reason":"You are pushed out."}],"schedule":{"id":"event-overheat","kind":"fuse","remainingTurns":2,"effect":{"kind":"message","text":"The cartridge hums."}},"once":true,"authoring":{"telegraph":"The cartridge hums warmly before it overheats."}},
          {"id":"hazard-worn-plate","trigger":{"kind":"on-item-used","itemId":"item-sort-plate"},"when":{"kind":"flag-set","flag":"plate-aligned"},"effects":[{"kind":"change-lives","delta":-1,"reason":"The plate slips."}],"authoring":{"telegraph":"The plate feels loose."}}
        ]
      }`),
    },
    {
      path: HINT_PATH,
      data: parse(`{
        "kind":"hint",
        "hintSequences":[{"id":"hint-sort-types","targets":["puzzle-sort-types","quiz-data-types","topic-data-types","room-sort-bay","data-types","unresolved-hint-id"],"levels":[{"level":1,"text":"Look for the label on the first bin.","unlock":{"kind":"counter-at-least","key":"failed-attempts:quiz-data-types","value":1}},{"level":2,"text":"Match each sample to its type bin.","unlock":{"kind":"all","of":[{"kind":"flag-set","flag":"hint-unlock-nested"},{"kind":"counter-at-least","key":"turns-since:puzzle-sort-types","value":3}]}}],"cooldownTurns":2}]
      }`),
    },
    {
      path: 'spec-topics.yaml',
      data: parse(`{
        "kind":"spec-topics",
        "topics":[{"id":"data-types","title":"Data types","specReference":"§1.2.1","codeLocation":"src/content/authored/rooms.ts","status":"covered","evidence":"The hall teaches and assesses the five types.","roomIds":["room-binary-hall","room-sort-bay"],"maxScore":2}]
      }`),
    },
  );
}

const COMPACT_YAML = `kind: area
areaId: ${AREA_ID}
definition:
  id: area-${AREA_ID}
  worldId: world-${AREA_ID}
  name: The Switchyard
  startRoomId: room-binary-hall
  lives: 3
worlds:
  - id: world-${AREA_ID}
    name: The Switchyard
    areaIds: [area-${AREA_ID}]
    startAreaId: area-${AREA_ID}
    lives: 3
rooms:
  - id: room-binary-hall
    title: Binary Hall
    description: A hall.
    exits: []
    score: 0
items:
  - id: item-register-cache
    name: register cache
    aliases: [cache]
    portable: true
    description: A cache.
    initialRoom: room-binary-hall
`;

// A compact YAML card file set for the injected CLI IO seam.
export function compactCardFiles(): readonly {
  readonly path: string;
  readonly text: string;
}[] {
  return [{ path: AREA_PATH, text: COMPACT_YAML }];
}

// A compact, known-clean fixture whose generated bytes are pinned in IG-03.
export function compactCardSet(): CardSet {
  return parsedSet({
    path: AREA_PATH,
    data: parse(`{
      "kind":"area","areaId":"${AREA_ID}",
      "definition":{"id":"area-${AREA_ID}","worldId":"world-${AREA_ID}","name":"The Switchyard","startRoomId":"room-binary-hall","lives":3},
      "worlds":[{"id":"world-${AREA_ID}","name":"The Switchyard","areaIds":["area-${AREA_ID}"],"startAreaId":"area-${AREA_ID}","lives":3}],
      "rooms":[{"id":"room-binary-hall","title":"Binary Hall","description":"A hall.","exits":[],"score":0}],
      "items":[{"id":"item-register-cache","name":"register cache","aliases":["cache"],"portable":true,"description":"A cache.","initialRoom":"room-binary-hall"}]
    }`),
  });
}
