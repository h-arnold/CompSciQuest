// Sequence checks for the quest-content gate (quests.md §9): one facts walk
// per quest supplies producer positions, consumed atoms and row credits, so
// the gate judges contradictions and targeted-row attribution with the same
// walk the renderer traces entry state from. No resolution, precedence or
// producer extraction is repeated here: buildFactsWalk() owns precedence and
// credits, the genuine-site collector below owns consumption, and
// stepFactChanges() plus roomEntryChanges() own production. Prompt-quote
// pins live in questQuotes.ts; glue and shadow pins live in questPins.ts
// over the same walk.

import { variantsOf } from '../../../src/content/ConditionalText.ts';
import type { Finding, ParsedCardSet } from '../contracts.ts';
import { allEffects, asRecord, asText, finding, stringList } from './common.ts';
import { questPinFindings } from './questPins.ts';
import {
  actorOfState,
  atomKey,
  atomText,
  buildFactsWalk,
  doesPrecede,
  entryFlagsOf,
  type Atom,
  type StepPosition,
} from '../render/facts.ts';
import { conditionText } from '../render/conditions.ts';
import {
  conditionAtoms,
  conditionOccurrences,
  puzzleRequirementAtoms,
  type ConditionOccurrence,
} from '../render/entryState.ts';
import type { RenderIndex } from '../render/index.ts';
import type {
  QuestCardStatus,
  QuestNode,
  StepNode,
} from '../render/modelTypes.ts';
import {
  effectRecords,
  isCandidateStep,
  roomEntryChanges,
  stepFactChanges,
  targetedRows,
} from '../render/producers.ts';

interface ProducerPosition {
  readonly stepId: string;
  readonly position: StepPosition;
}

type FactsWalkOf = ReturnType<typeof buildFactsWalk>;

function firstEntrySteps(walk: FactsWalkOf): ReadonlyMap<string, string> {
  const firstEntry = new Map<string, string>();
  for (const { step } of walk.ordered) {
    if (!firstEntry.has(step.effectiveRoom)) {
      firstEntry.set(step.effectiveRoom, step.id);
    }
  }
  return firstEntry;
}

function addProducer(
  byAtom: Map<string, Map<string, ProducerPosition>>,
  atom: Atom,
  step: StepNode,
  position: StepPosition,
): void {
  const key = atomKey(atom);
  const producers = byAtom.get(key) ?? new Map<string, ProducerPosition>();
  producers.set(step.id, { stepId: step.id, position });
  byAtom.set(key, producers);
}

function additionsOf(
  index: RenderIndex,
  walk: FactsWalkOf,
  step: StepNode,
  firstEntry: ReadonlyMap<string, string>,
): readonly Atom[] {
  const changes = [...stepFactChanges(step, index, walk.rowCredits)];
  if (firstEntry.get(step.effectiveRoom) === step.id) {
    changes.push(...roomEntryChanges(index, step.effectiveRoom));
  }
  return changes
    .filter((change) => !change.isRemoval)
    .map((change) => change.atom);
}

// Every producing step per atom in this quest: the step's own traced
// additions, plus room entry effects credited to the first step entering
// the room in walk order (the walk's first-entry rule).
function producersOf(
  index: RenderIndex,
  walk: FactsWalkOf,
): ReadonlyMap<string, readonly ProducerPosition[]> {
  const firstEntry = firstEntrySteps(walk);
  const byAtom = new Map<string, Map<string, ProducerPosition>>();
  for (const { step, position } of walk.ordered) {
    for (const atom of additionsOf(index, walk, step, firstEntry)) {
      addProducer(byAtom, atom, step, position);
    }
  }
  const producers = new Map<string, readonly ProducerPosition[]>();
  for (const [key, positions] of byAtom) {
    producers.set(key, positions.values().toArray());
  }
  return producers;
}

// The genuine consumption sites (§9 as revised, QG-72): the condition trees
// of a refed puzzle's requirements and of a refed topic's isActive. Variant
// whens, lock flags, the synthetic quiz self atom and hint unlocks are
// render-time derivations, never contradiction sites, so they are absent
// here by construction. Each site keeps its occurrences with parity for the
// PIN 3 warnings; contradictions read the positive-parity projection.
interface GenuineSite {
  readonly siteId: string;
  readonly trees: readonly unknown[];
}

function genuineSites(
  step: StepNode,
  index: RenderIndex,
): readonly GenuineSite[] {
  const sites: GenuineSite[] = [];
  for (const id of step.refs.puzzles) {
    const entry = index.puzzles.get(id);
    if (entry === undefined) continue;
    const requirements = entry.data['requirements'];
    sites.push({
      siteId: id,
      trees: Array.isArray(requirements) ? requirements : [],
    });
  }
  for (const id of step.refs.topics) {
    const entry = index.topics.get(id);
    if (entry === undefined) continue;
    sites.push({ siteId: id, trees: [entry.data['isActive']] });
  }
  return sites;
}

function siteOccurrences(site: GenuineSite): readonly ConditionOccurrence[] {
  return site.trees.flatMap((tree) => conditionOccurrences(tree));
}

// One consumed atom at its genuine site artefact: the puzzle or topic whose
// tree carries it, the refed puzzle for a dependsOn edge, the actor state
// itself for a refed state.
interface ConsumedAtomAtSite {
  readonly atom: Atom;
  readonly siteId: string;
}

// The atoms a step consumes at genuine sites: positive-parity puzzle
// requirement and topic isActive atoms, each refed puzzle's dependsOn edges
// as puzzle-solved atoms, and refed actor states (skipped when the owning
// actor is a reach limit), deduped by atom key.
function consumedOf(
  step: StepNode,
  index: RenderIndex,
): readonly ConsumedAtomAtSite[] {
  const byKey = new Map<string, ConsumedAtomAtSite>();
  const add = (atom: Atom, siteId: string): void => {
    byKey.set(atomKey(atom), { atom, siteId });
  };
  for (const id of step.refs.puzzles) {
    const entry = index.puzzles.get(id);
    if (entry === undefined) continue;
    const required = puzzleRequirementAtoms(entry);
    for (const atom of required) add(atom, id);
    const dependencies = stringList(entry.data['dependsOn']);
    for (const dependency of dependencies) {
      add({ kind: 'puzzle-solved', puzzleId: dependency }, id);
    }
  }
  for (const id of step.refs.topics) {
    const entry = index.topics.get(id);
    if (entry === undefined) continue;
    const active = conditionAtoms(entry.data['isActive']);
    for (const atom of active) add(atom, id);
  }
  for (const id of step.refs.actorStates) {
    const actorId = actorOfState(index, id, step);
    if (actorId === undefined) continue;
    add({ kind: 'actor-state', actorId, stateId: id }, id);
  }
  return byKey.values().toArray();
}

function contradictionFindings(
  index: RenderIndex,
  path: string,
  walk: ReturnType<typeof buildFactsWalk>,
): readonly Finding[] {
  const producers = producersOf(index, walk);
  const found: Finding[] = [];
  for (const { step, position } of walk.ordered) {
    for (const { atom, siteId } of consumedOf(step, index)) {
      const stepProducers = producers.get(atomKey(atom));
      if (stepProducers === undefined || stepProducers.length === 0) continue;
      // A producer inside the consuming step itself, or any producer that
      // effectively precedes it, satisfies the consumption.
      const satisfied = stepProducers.some(
        (producer) =>
          producer.stepId === step.id ||
          doesPrecede(producer.position, position),
      );
      if (satisfied) continue;
      found.push(
        finding(
          path,
          step.id,
          `sequence contradiction at '${siteId}': ${atomText(index, atom)} has no effectively preceding producer (produced by ${stepProducers
            .map((producer) => producer.stepId)
            .join(', ')})`,
          'quest-content',
        ),
      );
    }
  }
  return found;
}

// Whether a `blocked` value resolves to reachable text (PIN 1, QG-62): a
// string counts when trimmed non-empty; a record counts when its default is
// a non-blank string or any yielded variant text is non-blank, and a record
// without a variants array is unreachable. Variant whens are not evaluated.
function isBlockedReachable(index: RenderIndex, declaringId: string): boolean {
  const entry = index.items.get(declaringId);
  const useText =
    entry === undefined ? undefined : asRecord(entry.data['useText']);
  const blocked = useText?.['blocked'];
  if (typeof blocked === 'string') return blocked.trim().length > 0;
  const record = asRecord(blocked);
  if (record === undefined || !Array.isArray(record['variants'])) return false;
  const fallback = record['default'];
  const hasFallbackText =
    typeof fallback === 'string' && fallback.trim().length > 0;
  return (
    hasFallbackText ||
    variantsOf(record).some((variant) => variant.text.trim().length > 0)
  );
}

// A targetedUses row with candidates but no candidate whose traced entry
// facts hold every required flag is an error at every status (§9). A row
// with no candidate at all — roomless, room-mismatched or unrefed — is
// silent, because isCandidateStep() already requires the row room. PIN 1
// (QG-61) is independent: a gated row whose declaring item has no reachable
// blocked text warns at draft and errors at reviewed and approved, whether
// or not its requires are satisfied.
function targetedRowFindings(
  index: RenderIndex,
  path: string,
  walk: ReturnType<typeof buildFactsWalk>,
  isDraft: boolean,
): readonly Finding[] {
  const entryFlags = entryFlagsOf(walk.snapshots);
  const found: Finding[] = [];
  for (const row of targetedRows(index)) {
    if (row.field !== 'targetedUses') continue;
    const candidates = walk.ordered.filter(({ step }) =>
      isCandidateStep(row, step),
    );
    if (candidates.length === 0) continue;
    const required = stringList(row.row['requires']);
    if (required.length > 0 && !isBlockedReachable(index, row.declaringId)) {
      found.push(
        finding(
          path,
          row.declaringId,
          `targetedUses row on '${row.declaringId}' targeting '${asText(
            row.row['targetId'],
          )}' in room '${asText(row.row['roomId'])}' requires ${required
            .map((flag) => `'${flag}'`)
            .join(', ')} but the item declares no reachable blocked text`,
          'quest-content',
          isDraft ? 'warning' : undefined,
        ),
      );
    }
    const satisfied = candidates.some(({ step }) => {
      const held = entryFlags.get(step.id);
      return held !== undefined && required.every((flag) => held.has(flag));
    });
    if (satisfied) continue;
    found.push(
      finding(
        path,
        row.declaringId,
        `targetedUses row on '${row.declaringId}' requires ${required
          .map((flag) => `'${flag}'`)
          .join(', ')} but no candidate step satisfies its requires`,
        'quest-content',
      ),
    );
  }
  return found;
}

function isClueReference(step: StepNode): boolean {
  return (
    step.refs.items.length > 0 ||
    step.refs.topics.length > 0 ||
    step.refs.rooms.length > 0 ||
    step.refs.scenery.length > 0
  );
}

// A puzzle step needs an effectively earlier clue ref (item, topic, room or
// scenery slot) somewhere in the quest (§9). The puzzle step's own refs and
// authored-earlier sibling-chain refs do not count.
function clueRouteFindings(
  path: string,
  walk: FactsWalkOf,
): readonly Finding[] {
  const found: Finding[] = [];
  for (const { step, position } of walk.ordered) {
    if (step.refs.puzzles.length === 0) continue;
    const hasClue = walk.ordered.some(
      (other) =>
        doesPrecede(other.position, position) && isClueReference(other.step),
    );
    if (hasClue) continue;
    found.push(
      finding(
        path,
        step.id,
        `puzzle step '${step.id}' has no effectively earlier clue ref (item, topic, room or scenery)`,
        'quest-content',
        'warning',
      ),
    );
  }
  return found;
}

// Atom kinds with a traced producer kind, read at odd negation parity by
// QG-67. Position-settled and untraced kinds (in-room, visited-room,
// in-node, item-open, item-unlocked, counters) never warn here.
const TRACED_ATOM_KINDS: ReadonlySet<string> = new Set([
  'flag',
  'has-item',
  'topic-complete',
  'npc-knows',
  'actor-state',
  'puzzle-solved',
  'quiz-passed',
]);

// Items with a traced-capable grant-item anywhere in the card set: a grant
// in a producer slot (puzzle onSolve, room entryEffects, targeted row
// effects), at any ref or trace position (QG-68).
function tracedGrantItems(index: RenderIndex): ReadonlySet<string> {
  const items = new Set<string>();
  const collect = (effects: unknown): void => {
    for (const effect of effectRecords(effects)) {
      if (asText(effect['kind']) !== 'grant-item') continue;
      const itemId = asText(effect['itemId']);
      if (itemId.length > 0) items.add(itemId);
    }
  };
  for (const entry of index.puzzles.values()) collect(entry.data['onSolve']);
  for (const entry of index.rooms.values()) {
    collect(entry.data['entryEffects']);
  }
  for (const row of targetedRows(index)) collect(row.row['effects']);
  return items;
}

interface UnprovableContext {
  readonly index: RenderIndex;
  readonly path: string;
  readonly producers: ReadonlyMap<string, readonly ProducerPosition[]>;
  readonly grants: ReadonlySet<string>;
  readonly transfers: ReadonlySet<string>;
  readonly seenNegated: Set<string>;
  readonly seenItems: Set<string>;
  readonly seenCounters: Set<string>;
}

// QG-69: one counter-at-least occurrence at any parity, deduped per step,
// site, counter key and value.
function counterFinding(
  context: UnprovableContext,
  step: StepNode,
  site: GenuineSite,
  occurrence: ConditionOccurrence,
): Finding | undefined {
  const record = asRecord(occurrence.condition);
  if (record === undefined || asText(record['kind']) !== 'counter-at-least') {
    return undefined;
  }
  const key = asText(record['key']);
  const value = String(record['value'] ?? '');
  const dedupe = `${site.siteId}\0${key}\0${value}`;
  if (context.seenCounters.has(dedupe)) return undefined;
  context.seenCounters.add(dedupe);
  return finding(
    context.path,
    step.id,
    `unprovable counter condition at '${site.siteId}' for step '${step.id}': ${conditionText(context.index, occurrence.condition)} has no traced settlement`,
    'quest-content',
    'warning',
  );
}

// QG-67: one negated traced-kind atom with no producer anywhere in the quest
// trace, deduped per step, site and atom.
function negatedFinding(
  context: UnprovableContext,
  step: StepNode,
  site: GenuineSite,
  occurrence: ConditionOccurrence,
): Finding | undefined {
  const atom = occurrence.atom;
  if (
    atom === undefined ||
    !occurrence.isNegated ||
    !TRACED_ATOM_KINDS.has(atom.kind) ||
    context.producers.has(atomKey(atom))
  ) {
    return undefined;
  }
  const dedupe = `${site.siteId}\0${atomKey(atom)}`;
  if (context.seenNegated.has(dedupe)) return undefined;
  context.seenNegated.add(dedupe);
  return finding(
    context.path,
    step.id,
    `negated condition at '${site.siteId}' for step '${step.id}': ${conditionText(context.index, occurrence.condition)} has no producer anywhere in this quest trace`,
    'quest-content',
    'warning',
  );
}

// QG-68: one positive has-item atom settled by no preceding traced producer
// and no traced-capable grant anywhere, while a transfer-item for the item
// exists somewhere in the card set; deduped per step, site and item.
function transferItemFinding(
  context: UnprovableContext,
  step: StepNode,
  site: GenuineSite,
  occurrence: ConditionOccurrence,
  snapshotKeys: ReadonlySet<string>,
): Finding | undefined {
  const atom = occurrence.atom;
  if (
    atom === undefined ||
    occurrence.isNegated ||
    atom.kind !== 'has-item' ||
    snapshotKeys.has(atomKey(atom)) ||
    context.grants.has(atom.itemId) ||
    !context.transfers.has(atom.itemId)
  ) {
    return undefined;
  }
  const dedupe = `${site.siteId}\0${atom.itemId}`;
  if (context.seenItems.has(dedupe)) return undefined;
  context.seenItems.add(dedupe);
  return finding(
    context.path,
    step.id,
    `holding '${atom.itemId}' at '${site.siteId}' for step '${step.id}' is provable only by a transfer-item effect, never by a traced grant`,
    'quest-content',
    'warning',
  );
}

// PIN 3 unprovable conditions at genuine sites (QG-67 to QG-69), warnings at
// every status. Producers counted trace-wide include lock producers via
// stepFactChanges; the three occurrence kinds dispatch to their own helpers.
function unprovableFindings(
  index: RenderIndex,
  path: string,
  walk: FactsWalkOf,
  cards: ParsedCardSet,
): readonly Finding[] {
  const context: UnprovableContext = {
    index,
    path,
    producers: producersOf(index, walk),
    grants: tracedGrantItems(index),
    transfers: new Set(
      allEffects(cards)
        .filter((effect) => asText(effect['kind']) === 'transfer-item')
        .map((effect) => asText(effect['itemId'])),
    ),
    seenNegated: new Set(),
    seenItems: new Set(),
    seenCounters: new Set(),
  };
  const found: Finding[] = [];
  for (const { step } of walk.ordered) {
    context.seenNegated.clear();
    context.seenItems.clear();
    context.seenCounters.clear();
    const snapshot = walk.snapshots.get(step.id);
    const snapshotKeys = new Set(snapshot?.producers.keys());
    for (const site of genuineSites(step, index)) {
      for (const occurrence of siteOccurrences(site)) {
        const pinFinding =
          counterFinding(context, step, site, occurrence) ??
          negatedFinding(context, step, site, occurrence) ??
          transferItemFinding(context, step, site, occurrence, snapshotKeys);
        if (pinFinding !== undefined) found.push(pinFinding);
      }
    }
  }
  return found;
}

export function questSequenceFindings(
  quest: QuestNode,
  index: RenderIndex,
  path: string,
  status: QuestCardStatus,
  cards: ParsedCardSet,
): readonly Finding[] {
  const walk = buildFactsWalk(quest, index);
  return [
    ...contradictionFindings(index, path, walk),
    ...targetedRowFindings(index, path, walk, status === 'draft'),
    ...clueRouteFindings(path, walk),
    ...unprovableFindings(index, path, walk, cards),
    ...questPinFindings(index, path, walk),
  ];
}
