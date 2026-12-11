// Shared harness for the quests.md §9 `quest-content` gate red tests
// (slice quest-content-gate F0). Parsed fixtures derive from the conforming
// card set; assertions filter by gate and pin level, entry and message
// tokens only, never exact prose (content-toolchain.md §4; testing.md).
// Fixture records come from compact JSON templates to fit the 600-line cap.
// Split out of QuestContentGate.test.ts by domain (cap rule): structure,
// sequence, completeness/status and render agreement suites import here.
import { expect } from 'vitest';
import {
  AREA_ID,
  HINTS_PATH,
  MemoryContentIo,
  NPCS_PATH,
  PUZZLES_PATH,
  QUESTS_PATH,
  QUIZZES_PATH,
  ROOMS_PATH,
  conformingCardSet,
  loadSchema,
  loadValidation,
  parsedCard,
  parsedSet,
  type Finding,
  type ParsedCard,
} from './contentToolchain';
import type { Data } from './questRender';
export {
  AREA_ID,
  HAZARDS_PATH,
  HINTS_PATH,
  MemoryContentIo,
  NPCS_PATH,
  PUZZLES_PATH,
  QUESTS_PATH,
  QUIZZES_PATH,
  ROOMS_PATH,
  SPEC_TOPICS_PATH,
  conformingCardSet,
  loadCli,
  loadGenerator,
  loadSchema,
  loadValidation,
  parsedCard,
  parsedSet,
} from './contentToolchain';
export type { Finding, ParsedCard } from './contentToolchain';
export type { Data } from './questRender';
export const GATE = 'quest-content';
export type Mutate = (c: ParsedCard[]) => void;
export type QuestOptions = { requireSpecTopicRegistry?: boolean };
export type Findings = readonly Finding[];
export const parseRecord = (s: string): Data => JSON.parse(s) as Data;
export const parseRecords = (s: string): Data[] => JSON.parse(s) as Data[];
export function recordsOf(value: unknown): Data[] {
  // Return the underlying array, not a filtered copy, so pushes through
  // addRecord/addPuzzle/addItem/addTopic/addRoom/entriesOf land in card data.
  return Array.isArray(value) ? (value as Data[]) : [];
}
export function recordAt(list: readonly Data[], index: number): Data {
  const value = list[index];
  if (value === undefined) throw new Error('fixture index out of range');
  return value;
}
export function referencesOf(step: Data): Data {
  const references = step['refs'];
  if (
    typeof references !== 'object' ||
    references === null ||
    Array.isArray(references)
  )
    step['refs'] = {};
  return step['refs'] as Data;
}
export function cardOf(cards: readonly ParsedCard[], path: string): ParsedCard {
  const card = cards.find((entry) => entry.path === path);
  if (card === undefined) throw new Error(`fixture card ${path} missing`);
  return card;
}
export function collectionOf(
  cards: readonly ParsedCard[],
  path: string,
  key: string,
): Data[] {
  return recordsOf(cardOf(cards, path).data[key]);
}
export async function baseCards(): Promise<ParsedCard[]> {
  const { parseCardSet } = await loadSchema();
  const parsed = parseCardSet(conformingCardSet());
  expect(parsed.findings, 'conforming fixture must parse cleanly').toEqual([]);
  return Object.entries(parsed.parsed).map(([p, d]) =>
    parsedCard(p, structuredClone(d)),
  );
}
export async function questFindings(
  cards: readonly ParsedCard[],
  o?: QuestOptions,
): Promise<Findings> {
  const { GATE_IDS, validateCards } = await loadValidation();
  expect([...GATE_IDS], 'quest-content is the tenth gate (§9)').toContain(GATE);
  return validateCards(parsedSet(...cards), o).filter((f) => f.gate === GATE);
}
export function questCard(quest: Data, status = 'reviewed'): ParsedCard {
  return parsedCard(QUESTS_PATH, {
    kind: 'quest',
    areaId: AREA_ID,
    status,
    quests: [quest],
  });
}
export async function findingsWithQuest(
  q: Data,
  status = 'reviewed',
  m?: Mutate,
  o?: QuestOptions,
): Promise<Findings> {
  const cards = await baseCards();
  m?.(cards);
  return questFindings([...cards, questCard(q, status)], o);
}
export const levelOf = (f: Finding): string => f.level ?? 'error';
export const textOf = (f: Finding): string =>
  `${f.path}:${f.entry} ${f.message}`;
export function matchingFindings(
  f: Findings,
  token: string,
  level?: string,
): Finding[] {
  return f.filter(
    (entry) =>
      (level === undefined || levelOf(entry) === level) &&
      textOf(entry).includes(token),
  );
}
export function expectError(f: Findings, t: string): void {
  expect(matchingFindings(f, t, 'error'), `error naming ${t}`).not.toEqual([]);
}
export function expectWarning(f: Findings, t: string): void {
  expect(matchingFindings(f, t, 'warning'), `warning naming ${t}`).not.toEqual(
    [],
  );
}
export function expectNoError(f: Findings, t: string): void {
  expect(matchingFindings(f, t, 'error'), `no error naming ${t}`).toEqual([]);
}
export function expectNoWarning(f: Findings, t: string): void {
  expect(matchingFindings(f, t, 'warning'), `no warning naming ${t}`).toEqual(
    [],
  );
}
export const VQ = `{"id":"quest-test","title":"The Test Quest","premise":"Samples unsorted.","goal":"Samples stand sorted.",
"outline":"Sort the samples and solve the puzzle.","startingPoint":"The player arrives.","midpoint":"Labels disagree.",
"payoff":"Ordered hall.","room":"room-binary-hall","specTopics":["data-types"],"teaching":"data-types, AO1 taught.",
"completesWith":"puzzle-sort-types","steps":[
{"id":"step-start","narrativePoint":"startingPoint","outline":"Beat.","refs":{"items":["item-register-cache"],"actors":["npc-archivist"],"actorStates":["actorstate-ready"],"topics":["topic-data-types"],"nodes":["node-data-types"],"quizzes":["quiz-data-types"]}},
{"id":"step-mid","narrativePoint":"midpoint","outline":"Beat.","refs":{"items":["item-register-cache"],"hazards":["hazard-overheat"],"hints":["hint-sort-types"]}},
{"id":"step-final","narrativePoint":"payoff","outline":"Beat.","refs":{"puzzles":["puzzle-sort-types"]}}]}`;
export const validQuest = (): Data => parseRecord(VQ);
export const entriesOf = (q: Data): Data[] => recordsOf(q['steps']);
export const groupOfQuest = (q: Data): Data => recordAt(entriesOf(q), 0);
export const chainAt = (g: Data, index: number): Data =>
  recordAt(recordsOf(g['chains']), index);
export const stepAt = (c: Data, index: number): Data =>
  recordAt(recordsOf(c['steps']), index);
export const GSTEPS = `[{"id":"group-test","narrativePoint":"startingPoint","outline":"Group beat.","chains":[
{"id":"chain-one","outline":"Chain one.","steps":[{"id":"step-a1","outline":"Beat.","refs":{"items":["item-register-cache"],"quizzes":["quiz-data-types"],"hazards":["hazard-overheat"]}},{"id":"step-a2","outline":"Beat.","refs":{"items":["item-register-cache"]}}]},
{"id":"chain-two","outline":"Chain two.","steps":[{"id":"step-b1","outline":"Beat.","refs":{"topics":["topic-data-types"],"actors":["npc-archivist"],"actorStates":["actorstate-ready"],"nodes":["node-data-types"],"hints":["hint-sort-types"]}}]}]},
{"id":"step-final","narrativePoint":"payoff","outline":"Beat.","refs":{"puzzles":["puzzle-sort-types"]}}]`;
export function groupedQuest(): Data {
  const q = validQuest();
  q['steps'] = parseRecords(GSTEPS);
  return q;
}
export const modifiedQuest = (mutator: (q: Data) => void): Data => {
  const q = validQuest();
  mutator(q);
  return q;
};
export const modifiedGroupedQuest = (mutator: (q: Data) => void): Data => {
  const q = groupedQuest();
  mutator(q);
  return q;
};
export const flagSetCondition = (flag: string): string =>
  `{"kind":"flag-set","flag":"${flag}"}`;
export const setFlagEffect = (flag: string): string =>
  `{"kind":"set-flag","flag":"${flag}","value":true}`;
export const variantBlock = (flag: string): string =>
  `{"default":"Plain text.","variants":[{"when":${flagSetCondition(flag)},"text":"Variant text."}]}`;
export const puzzleRecord = (
  id: string,
  requirements = '',
  eff = '',
  dependencies = '[]',
): Data =>
  parseRecord(
    `{"id":"${id}","topicId":"data-types","score":1,"requirements":[${requirements}],"onSolve":[${eff}],"dependsOn":${dependencies},"authoring":{"clues":["Clue one.","Clue two."]}}`,
  );
export const stepRecord = (
  id: string,
  references: string,
  point = 'startingPoint',
  extra = '',
): Data =>
  parseRecord(
    `{"id":"${id}","narrativePoint":"${point}","outline":"Beat.","refs":${references}${extra}}`,
  );
export const groupedStepRecord = (
  id: string,
  references: string,
  extra = '',
): Data =>
  parseRecord(`{"id":"${id}","outline":"Beat.","refs":${references}${extra}}`);
export const chainRecord = (
  id: string,
  steps: Data | readonly Data[],
  extra = '',
): Data => {
  const list = Array.isArray(steps) ? steps : [steps];
  return parseRecord(
    `{"id":"${id}","outline":"Chain beat.","steps":${JSON.stringify(list)}${extra}}`,
  );
};
export const groupRecord = (
  id: string,
  chains: Data | readonly Data[],
  point = 'startingPoint',
  extra = '',
): Data => {
  const list = Array.isArray(chains) ? chains : [chains];
  return parseRecord(
    `{"id":"${id}","narrativePoint":"${point}","outline":"Group beat.","chains":${JSON.stringify(list)}${extra}}`,
  );
};
export const topicRecord = (id: string, extra = ''): Data =>
  parseRecord(
    `{"id":"${id}","actorId":"npc-archivist","match":{"kind":"askTell","objectIds":["data-types"]},"responses":["A response."],"strategy":{"kind":"once"},"effects":[],"prompt":"(You could ask.)"${extra}}`,
  );
export const itemRecord = (id: string, extra = ''): Data =>
  parseRecord(
    `{"id":"${id}","name":"${id}","aliases":["${id}"],"portable":true,"description":"An item.","initialRoom":"room-binary-hall"${extra}}`,
  );
export const bayRoom = (extra = ''): Data =>
  parseRecord(
    `{"id":"room-sort-bay","title":"Sort Bay","description":"A bay.","exits":[],"score":0${extra}}`,
  );
export const targetedUseRow = (
  t: string,
  requirements: string[],
  effects: string[],
  room?: string,
): string => {
  const roomPart = room === undefined ? '' : `"roomId":"${room}",`;
  return `{"targetId":"${t}",${roomPart}"requires":${JSON.stringify(requirements)},"effects":[${effects.join(',')}]}`;
};
export const targetedPutRow = (
  id: string | undefined,
  room: string,
  effects: string[],
): string => {
  const itemPart = id === undefined ? '' : `"itemId":"${id}",`;
  return `{${itemPart}"roomId":"${room}","effects":[${effects.join(',')}]}`;
};
export const addRecord = (
  c: ParsedCard[],
  path: string,
  key: string,
  entry: Data,
): void => {
  collectionOf(c, path, key).push(entry);
};
export const addPuzzle = (c: ParsedCard[], entry: Data): void =>
  addRecord(c, PUZZLES_PATH, 'puzzles', entry);
export const addItem = (c: ParsedCard[], entry: Data): void =>
  addRecord(c, ROOMS_PATH, 'items', entry);
export const addTopic = (c: ParsedCard[], entry: Data): void =>
  addRecord(c, NPCS_PATH, 'conversationTopics', entry);
export const addRoom = (c: ParsedCard[], entry: Data): void =>
  addRecord(c, ROOMS_PATH, 'rooms', entry);
export const addQuizFailFlag: Mutate = (c) => {
  const quiz = recordAt(collectionOf(c, QUIZZES_PATH, 'quizzes'), 0);
  quiz['onFail'] = [
    ...recordsOf(quiz['onFail']),
    parseRecord(setFlagEffect('fail-flag')),
  ];
  addPuzzle(c, puzzleRecord('puzzle-consumer', flagSetCondition('fail-flag')));
};
export function withSteps(q: Data, steps: readonly Data[]): Data {
  q['steps'] = [...steps];
  return q;
}
export function emptyQuestCard(status: string): ParsedCard {
  return parsedCard(QUESTS_PATH, {
    kind: 'quest',
    areaId: AREA_ID,
    status,
    quests: [],
  });
}
export function questWithInsertedStep(id: string, extra = ''): Data {
  const q = validQuest();
  const entries = entriesOf(q);
  q['steps'] = [
    recordAt(entries, 0),
    stepRecord(id, '{}', 'midpoint', extra),
    ...entries.slice(1),
  ];
  return q;
}
export function defectiveQuest(completesWith: string): Data {
  const q = validQuest();
  q['completesWith'] = completesWith;
  referencesOf(recordAt(entriesOf(q), 1))['hints'] = [];
  referencesOf(recordAt(entriesOf(q), 1))['puzzles'] = ['puzzle-sort-types'];
  referencesOf(recordAt(entriesOf(q), 2))['puzzles'] = [];
  delete q['teaching'];
  return q;
}
export function errorEntriesOf(f: Findings): string[] {
  const entries = f
    .filter((entry) => levelOf(entry) === 'error')
    .map((entry) => entry.entry);
  return entries.toSorted((a, b) => a.localeCompare(b));
}
export function sequenceQuest(steps: readonly Data[]): Data {
  const q = withSteps(validQuest(), steps);
  q['completesWith'] = 'puzzle-consumer';
  return q;
}
export async function sequenceFindings(
  steps: readonly Data[],
  m?: Mutate,
  status = 'draft',
): Promise<Findings> {
  return findingsWithQuest(sequenceQuest(steps), status, m);
}
export async function expectSequence(
  steps: Data[],
  m: Mutate | undefined,
  t: string,
  shouldContradict: boolean,
): Promise<void> {
  const f = await sequenceFindings(steps, m);
  if (shouldContradict) expectError(f, t);
  else expectNoError(f, t);
}
export function producerConsumerPair(producer: Data, consumer: Data) {
  return {
    mutate: (c: ParsedCard[]): void => {
      addPuzzle(c, producer);
      addPuzzle(c, consumer);
    },
    producerStep: stepRecord(
      'step-prod',
      `{"puzzles":["${producer['id'] as string}"]}`,
    ),
    consumerStep: stepRecord(
      'step-cons',
      `{"puzzles":["${consumer['id'] as string}"]}`,
    ),
  };
}
export const puzzlePair = (
  eff: string,
  requirements: string,
  dependencies = '[]',
): ReturnType<typeof producerConsumerPair> =>
  // `dependsOn` sits on the consumer puzzle refed at C (matrix QG-16), not
  // on the producer puzzle.
  producerConsumerPair(
    puzzleRecord('puzzle-producer', '', eff),
    puzzleRecord('puzzle-consumer', requirements, '', dependencies),
  );
export const flagPair = (
  flag = 'seq-flag',
): ReturnType<typeof producerConsumerPair> =>
  puzzlePair(setFlagEffect(flag), flagSetCondition(flag));
export function conformingIo(questText?: string): MemoryContentIo {
  const files = conformingCardSet().files.map((f) => ({ ...f }));
  if (questText !== undefined)
    files.push({ path: QUESTS_PATH, text: questText });
  return new MemoryContentIo(files);
}
export const questsJson = (
  quests: readonly Data[],
  status = 'reviewed',
): string => JSON.stringify({ kind: 'quest', areaId: AREA_ID, status, quests });
export const questLine = (lines: readonly string[], token: string) =>
  lines.find((line) => line.endsWith(GATE) && line.includes(token));
// Expansion helpers (QG-61 onwards): outline override for glue and quote
// sites, and multi-token finding lookup so one finding must carry every
// pinned token for its row.
export function withOutline(step: Data, outline: string): Data {
  step['outline'] = outline;
  return step;
}
export function findingsWithTokens(
  f: Findings,
  tokens: readonly string[],
  level?: string,
): Finding[] {
  return f.filter(
    (entry) =>
      (level === undefined || levelOf(entry) === level) &&
      tokens.every((token) => textOf(entry).includes(token)),
  );
}
export function expectTokens(
  f: Findings,
  tokens: readonly string[],
  level?: string,
): void {
  expect(
    findingsWithTokens(f, tokens, level),
    `finding naming ${tokens.join(' + ')}`,
  ).not.toEqual([]);
}
export function expectNoTokens(
  f: Findings,
  tokens: readonly string[],
  level?: string,
): void {
  expect(
    findingsWithTokens(f, tokens, level),
    `no finding naming ${tokens.join(' + ')}`,
  ).toEqual([]);
}
export const addHintSequence = (c: ParsedCard[], entry: Data): void =>
  addRecord(c, HINTS_PATH, 'hintSequences', entry);
// Contract-audit helpers (QG-76 onwards): raw envelope control so tests can
// omit or falsify envelope keys (`status`, `areaId`, `quests`) that the
// `questCard` helper always sets, and text card sets so the schema layer
// (`validateCommand` / `parseCardSet`) can be observed alongside the gate.
export function rawQuestCard(data: Data, path = QUESTS_PATH): ParsedCard {
  return parsedCard(path, data);
}
export function questEnvelopeData(
  quests: readonly Data[],
  extra: Data = {},
): Data {
  return {
    kind: 'quest',
    areaId: AREA_ID,
    status: 'reviewed',
    quests: [...quests],
    ...extra,
  };
}
export function conformingWithQuestText(
  text: string,
): ReturnType<typeof conformingCardSet> {
  const cs = conformingCardSet();
  return {
    files: [
      ...cs.files.filter((f) => f.path !== QUESTS_PATH),
      { path: QUESTS_PATH, text },
    ],
  };
}
export function conformingWithQuestData(
  data: Data,
): ReturnType<typeof conformingCardSet> {
  return conformingWithQuestText(JSON.stringify(data));
}
export function blankTeachingQuest(): Data {
  const q = validQuest();
  delete q['teaching'];
  return q;
}
// Strict audit builders (QG-76 to QG-85; user decision 2026-12-11,
// D9 settled): stray-field, misplaced-field, blank-title and
// cross-area quests for QuestContentGateAudit.test.ts.
export function strayQuest(
  kind: 'group' | 'chain' | 'step',
  field: string,
): Data {
  const strayValues: Record<string, unknown> = {
    order: 1,
    requires: ['flag-x'],
  };
  const value = strayValues[field] ?? 'Stray text.';
  return modifiedGroupedQuest((q) => {
    if (kind === 'group') groupOfQuest(q)[field] = value;
    else if (kind === 'chain') chainAt(groupOfQuest(q), 0)[field] = value;
    else stepAt(chainAt(groupOfQuest(q), 0), 0)[field] = value;
  });
}
export function misplacedQuest(placement: string, value: string): Data {
  if (placement === 'root-refs')
    return modifiedQuest((q) => (q['refs'] = { puzzles: [value] }));
  if (placement === 'group-refs')
    return modifiedGroupedQuest(
      (q) => (groupOfQuest(q)['refs'] = { puzzles: [value] }),
    );
  if (placement === 'chain-refs')
    return modifiedGroupedQuest(
      (q) => (chainAt(groupOfQuest(q), 0)['refs'] = { puzzles: [value] }),
    );
  if (placement === 'chain-hazards')
    return modifiedGroupedQuest(
      (q) => (chainAt(groupOfQuest(q), 0)['hazards'] = [value]),
    );
  if (placement === 'step-hazards')
    return modifiedQuest(
      (q) => (recordAt(entriesOf(q), 0)['hazards'] = [value]),
    );
  if (placement === 'group-completesWith')
    return modifiedGroupedQuest(
      (q) => (groupOfQuest(q)['completesWith'] = value),
    );
  if (placement === 'chain-completesWith')
    return modifiedGroupedQuest(
      (q) => (chainAt(groupOfQuest(q), 1)['completesWith'] = value),
    );
  return modifiedGroupedQuest(
    (q) => (stepAt(chainAt(groupOfQuest(q), 0), 0)['completesWith'] = value),
  );
}
export function blankTitledQuest(): Data {
  return modifiedGroupedQuest((q) => {
    groupOfQuest(q)['title'] = ' ';
    chainAt(groupOfQuest(q), 0)['title'] = '';
    stepAt(chainAt(groupOfQuest(q), 0), 0)['title'] = ' '.repeat(3);
  });
}
export function crossAreaQuest(times = 2): Data {
  return modifiedQuest((q) => {
    referencesOf(recordAt(entriesOf(q), 0))['puzzles'] = ['puzzle-b-x'];
    referencesOf(recordAt(entriesOf(q), 1))['puzzles'] =
      times > 1 ? ['puzzle-b-x'] : [];
  });
}
