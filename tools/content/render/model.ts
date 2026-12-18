// Quest model walk for the renderer (quests.md §2, §5, §9; plan §5.4).
// Converts the raw `quests:` records into a typed tree and collects
// quest-content findings instead of throwing, so the later validation gate can
// reuse the same walk.

import type { Finding } from '../contracts.ts';
import {
  asArray,
  asObjectArray,
  asRecord,
  asText,
  finding,
  stringList,
} from '../gates/common.ts';
import {
  kindOf,
  referenceMap as referenceMap,
  REF_SLOTS,
  type RenderIndex,
} from './index.ts';
import {
  NARRATIVE_POINTS,
  type ChainNode,
  type EntryNode,
  type GroupNode,
  type NarrativePoint,
  type QuestCardStatus,
  type QuestModel,
  type QuestNode,
  type References,
  type StepNode,
  type WalkOptions,
} from './modelTypes.ts';

interface Context {
  readonly index: RenderIndex;
  readonly path: string;
  readonly findings: Finding[];
  readonly status?: QuestCardStatus;
}

function report(context: Context, entry: string, message: string): void {
  context.findings.push(finding(context.path, entry, message, 'quest-content'));
}

// Gate-mode report (quests.md §9): draft downgrades the status-gated
// findings to warnings; reviewed and approved keep the error contract.
function reportStatus(context: Context, entry: string, message: string): void {
  context.findings.push(
    finding(
      context.path,
      entry,
      message,
      'quest-content',
      context.status === 'draft' ? 'warning' : undefined,
    ),
  );
}

function requiredText(
  context: Context,
  entry: string,
  raw: Record<string, unknown>,
  field: string,
): string {
  const value = asText(raw[field]);
  if (value.trim().length === 0) {
    report(context, entry, `missing or blank '${field}'`);
  }
  return value;
}

// A blank completesWith is a required-text error in the renderer and a
// status-gated finding in the gate (draft warns, §9).
function completesWithOf(
  context: Context,
  entry: string,
  raw: Record<string, unknown>,
): string {
  const value = asText(raw['completesWith']);
  if (value.trim().length === 0) {
    if (context.status === undefined) {
      report(context, entry, "missing or blank 'completesWith'");
    } else {
      reportStatus(context, entry, "missing or blank 'completesWith'");
    }
  }
  return value;
}

function checkBlankId(context: Context, entry: string, id: string): void {
  if (id.trim().length === 0) {
    report(context, entry, "missing or blank 'id'");
  }
}

function optionalText(
  raw: Record<string, unknown>,
  field: string,
): string | undefined {
  const value = asText(raw[field]);
  return value.length === 0 ? undefined : value;
}

// A present-but-blank node title is an error per node; an omitted title is
// silent (the root title keeps its own required-text check in walkQuest).
function checkBlankTitle(
  context: Context,
  entry: string,
  raw: Record<string, unknown>,
): void {
  if (Object.hasOwn(raw, 'title') && asText(raw['title']).trim().length === 0) {
    report(context, entry, "blank 'title'");
  }
}

// The record entries of one `steps`/`chains` list: one finding per
// non-record entry, named by the parent entry and the list.
function recordEntries(
  context: Context,
  entry: string,
  list: string,
  value: unknown,
): readonly Record<string, unknown>[] {
  const out: Record<string, unknown>[] = [];
  for (const item of asArray(value)) {
    const child = asRecord(item);
    if (child === undefined) {
      report(context, entry, `non-record entry in '${list}'`);
    } else {
      out.push(child);
    }
  }
  return out;
}

function narrativePointOf(
  context: Context,
  entry: string,
  value: unknown,
  isRequired: boolean,
): NarrativePoint | undefined {
  const text = asText(value);
  if (text.length === 0) {
    if (isRequired) report(context, entry, "missing 'narrativePoint'");
    return undefined;
  }
  const point = NARRATIVE_POINTS.find((candidate) => candidate === text);
  if (point === undefined) {
    report(context, entry, `invalid narrativePoint '${text}'`);
  }
  return point;
}

function roomOf(
  context: Context,
  entry: string,
  raw: Record<string, unknown>,
  inherited: string,
): string {
  const declared = asText(raw['room']);
  if (declared.length === 0) return inherited;
  if (!context.index.rooms.has(declared)) {
    report(context, entry, `room '${declared}' does not resolve`);
  }
  return declared;
}

// Finding text for one authored id list. Ref slots keep their established
// 'ref slot'/'ref entry' wording; plainTakes is not a slot.
interface IdListLabels {
  // The subject of '<list> must be a list of ids'.
  readonly list: string;
  // The subject of '<entry> must be an id string'.
  readonly entry: string;
  // Ref slots report only a non-empty bare string, their existing contract.
  // plainTakes declares takes, so every non-list value is malformed.
  readonly reportAnyNonList: boolean;
}

// One authored id list as written, shared by the ref slots and plainTakes. A
// bare-string list and each object, boolean or null entry in a list are one
// finding per malformed entry; finite numbers keep the stringList stringify
// behaviour and then fail to resolve below like any other unresolvable id.
function idListOf(
  context: Context,
  entry: string,
  value: unknown,
  labels: IdListLabels,
): readonly string[] {
  if (value === undefined) return [];
  if (!Array.isArray(value)) {
    if (
      labels.reportAnyNonList ||
      (typeof value === 'string' && value.length > 0)
    ) {
      report(context, entry, `${labels.list} must be a list of ids`);
    }
    return [];
  }
  const ids: string[] = [];
  for (const item of value) {
    if (typeof item === 'string') {
      if (item.length > 0) ids.push(item);
    } else if (typeof item === 'number' && Number.isFinite(item)) {
      ids.push(String(item));
    } else {
      report(context, entry, `${labels.entry} must be an id string`);
    }
  }
  return ids;
}

function referencesOf(
  context: Context,
  raw: Record<string, unknown>,
  entry: string,
): References {
  const source = asRecord(raw['refs']) ?? {};
  const references: Record<string, readonly string[]> = {};
  for (const slot of REF_SLOTS) {
    const ids = idListOf(context, entry, source[slot], {
      list: `${slot} ref slot`,
      entry: `${slot} ref entry`,
      reportAnyNonList: false,
    });
    for (const id of ids) {
      if (referenceMap(context.index, slot).has(id)) continue;
      const other = kindOf(context.index, id);
      report(
        context,
        entry,
        other === undefined
          ? `${slot} ref '${id}' does not resolve`
          : `${slot} ref '${id}' resolves as a ${other} entry`,
      );
    }
    references[slot] = ids;
  }
  return references as References;
}

// A step's plain takes: the shared id-list shape check, then item-only
// resolution (quests.md §5, §9). Not a ref slot (§6): each ID is action
// metadata on an item the step already references, so a wrong-kind ID reports
// once here and the gate's portability, membership and duplicate checks skip
// it.
function plainTakesOf(
  context: Context,
  raw: Record<string, unknown>,
  entry: string,
): readonly string[] {
  const value = raw['plainTakes'];
  // An empty list declares no take, so it is malformed; an absent field is not.
  if (Array.isArray(value) && value.length === 0) {
    report(context, entry, 'plainTakes must not be an empty list');
  }
  const ids = idListOf(context, entry, value, {
    list: 'plainTakes',
    entry: 'plainTakes entry',
    reportAnyNonList: true,
  });
  for (const id of ids) {
    if (context.index.items.has(id)) continue;
    const other = kindOf(context.index, id);
    report(
      context,
      entry,
      other === undefined
        ? `plainTakes '${id}' does not resolve`
        : `plainTakes '${id}' resolves as a ${other} entry`,
    );
  }
  return ids;
}

// Quest- and group-charged hazards are primary homes like step refs, so an
// unresolved ID is reported the same way (quests.md §6).
function hazardsOf(
  context: Context,
  raw: Record<string, unknown>,
  entry: string,
): readonly string[] {
  const hazards = stringList(raw['hazards']);
  for (const hazard of hazards) {
    if (!context.index.hazards.has(hazard)) {
      report(context, entry, `hazard '${hazard}' does not resolve`);
    }
  }
  return hazards;
}

export function finalCandidates(
  entries: readonly EntryNode[],
): readonly StepNode[] {
  const last = entries.at(-1);
  if (last === undefined) return [];
  if (last.kind === 'step') return [last];
  return last.chains.flatMap((chain) => chain.steps);
}

function hasAnyProofReference(step: StepNode): boolean {
  return step.refs.puzzles.length > 0 || step.refs.quizzes.length > 0;
}

function hasProofReference(step: StepNode, id: string): boolean {
  return step.refs.puzzles.includes(id) || step.refs.quizzes.includes(id);
}

function walkStep(
  context: Context,
  raw: Record<string, unknown>,
  inheritedRoom: string,
  inheritedPoint: NarrativePoint | undefined,
  isGrouped: boolean,
): StepNode {
  const id = asText(raw['id']);
  const entry = id.length > 0 ? id : 'step';
  checkBlankId(context, entry, id);
  const outline = requiredText(context, entry, raw, 'outline');
  const room = roomOf(context, entry, raw, inheritedRoom);
  const declared = narrativePointOf(
    context,
    entry,
    raw['narrativePoint'],
    false,
  );
  if (!isGrouped && declared === undefined) {
    report(context, entry, "an ungrouped step must author 'narrativePoint'");
  }
  if (
    isGrouped &&
    declared !== undefined &&
    inheritedPoint !== undefined &&
    declared !== inheritedPoint
  ) {
    report(
      context,
      entry,
      `narrativePoint '${declared}' differs from the inherited '${inheritedPoint}'`,
    );
  }
  if (raw['steps'] !== undefined || raw['chains'] !== undefined) {
    report(context, entry, 'a step may not contain child entries');
  }
  const point = declared ?? inheritedPoint;
  checkBlankTitle(context, entry, raw);
  const title = optionalText(raw, 'title');
  return {
    kind: 'step',
    id,
    ...(title !== undefined && { title }),
    outline,
    effectiveRoom: room,
    ...(point !== undefined && { effectiveNarrativePoint: point }),
    refs: referencesOf(context, raw, entry),
    plainTakes: plainTakesOf(context, raw, entry),
  };
}

function walkChain(
  context: Context,
  raw: Record<string, unknown>,
  inheritedRoom: string,
  inheritedPoint: NarrativePoint | undefined,
): ChainNode {
  const id = asText(raw['id']);
  const entry = id.length > 0 ? id : 'chain';
  checkBlankId(context, entry, id);
  const outline = requiredText(context, entry, raw, 'outline');
  const declared = narrativePointOf(
    context,
    entry,
    raw['narrativePoint'],
    false,
  );
  if (
    declared !== undefined &&
    inheritedPoint !== undefined &&
    declared !== inheritedPoint
  ) {
    report(
      context,
      entry,
      `narrativePoint '${declared}' differs from the inherited '${inheritedPoint}'`,
    );
  }
  const point = declared ?? inheritedPoint;
  const room = roomOf(context, entry, raw, inheritedRoom);
  if (Array.isArray(raw['chains']) && Array.isArray(raw['steps'])) {
    report(context, entry, "a chain may not carry both 'chains' and 'steps'");
  }
  const steps = recordEntries(context, entry, 'steps', raw['steps']).flatMap(
    (child) => {
      if (Array.isArray(child['chains'])) {
        report(context, asText(child['id']) || 'chain', 'a group may not nest');
        return [];
      }
      if (Array.isArray(child['steps'])) {
        report(
          context,
          asText(child['id']) || 'chain',
          "a step may not contain child entries in 'steps'",
        );
        return [];
      }
      return [walkStep(context, child, room, point, true)];
    },
  );
  if (steps.length === 0) {
    report(context, entry, 'a chain needs at least one step');
  }
  checkBlankTitle(context, entry, raw);
  const title = optionalText(raw, 'title');
  return {
    kind: 'chain',
    id,
    ...(title !== undefined && { title }),
    outline,
    effectiveRoom: room,
    ...(point !== undefined && { effectiveNarrativePoint: point }),
    steps,
  };
}

function walkGroup(
  context: Context,
  raw: Record<string, unknown>,
  inheritedRoom: string,
): GroupNode {
  const id = asText(raw['id']);
  const entry = id.length > 0 ? id : 'group';
  checkBlankId(context, entry, id);
  const outline = requiredText(context, entry, raw, 'outline');
  const point = narrativePointOf(context, entry, raw['narrativePoint'], true);
  const declaredRoomText = asText(raw['room']);
  const room = roomOf(context, entry, raw, inheritedRoom);
  if (Array.isArray(raw['chains']) && Array.isArray(raw['steps'])) {
    report(context, entry, "a group may not carry both 'chains' and 'steps'");
  }
  const chains = recordEntries(context, entry, 'chains', raw['chains']).flatMap(
    (child) => {
      if (Array.isArray(child['chains'])) {
        report(context, asText(child['id']) || 'group', 'a group may not nest');
        return [];
      }
      return [walkChain(context, child, room, point)];
    },
  );
  if (chains.length < 2) {
    report(
      context,
      entry,
      `a group needs at least two chains, found ${chains.length}`,
    );
  }
  checkBlankTitle(context, entry, raw);
  const title = optionalText(raw, 'title');
  return {
    kind: 'group',
    id,
    ...(title !== undefined && { title }),
    outline,
    ...(declaredRoomText.length > 0 && { declaredRoom: declaredRoomText }),
    effectiveRoom: room,
    ...(point !== undefined && { effectiveNarrativePoint: point }),
    hazards: hazardsOf(context, raw, entry),
    chains,
  };
}

function walkEntries(
  context: Context,
  rawEntries: readonly unknown[],
  room: string,
  questEntry: string,
): readonly EntryNode[] {
  const entries: EntryNode[] = [];
  let previous = -1;
  const ordered = (entry: string, point: NarrativePoint | undefined): void => {
    if (point === undefined) return;
    const rank = NARRATIVE_POINTS.indexOf(point);
    if (rank < previous) {
      report(
        context,
        entry,
        'narrative points decrease along ordered quest entries',
      );
    }
    previous = Math.max(previous, rank);
  };
  for (const raw of recordEntries(context, questEntry, 'steps', rawEntries)) {
    const entry = asText(raw['id']) || 'entry';
    if (Array.isArray(raw['chains'])) {
      const group = walkGroup(context, raw, room);
      ordered(entry, group.effectiveNarrativePoint);
      entries.push(group);
    } else if (entry.startsWith('group-') && raw['steps'] === undefined) {
      report(context, entry, "a group entry needs a 'chains' list");
    } else if (raw['steps'] === undefined) {
      const step = walkStep(context, raw, room, undefined, false);
      ordered(entry, step.effectiveNarrativePoint);
      entries.push(step);
    } else {
      report(context, entry, 'a chain must sit inside a group');
    }
  }
  return entries;
}

function checkSpecTopics(
  context: Context,
  entry: string,
  raw: Record<string, unknown>,
): readonly string[] {
  const specTopics = stringList(raw['specTopics']);
  // An absent list and an authored empty list are the same finding (§9 via
  // QG-09): neither names a spec topic.
  if (!Array.isArray(raw['specTopics']) || specTopics.length === 0) {
    report(context, entry, "missing 'specTopics'");
  }
  for (const topic of specTopics) {
    if (!context.index.specTopics.has(topic)) {
      report(context, entry, `spec topic '${topic}' does not resolve`);
    }
  }
  return specTopics;
}

// Returns whether a final-candidate step refs the completing artefact. In
// the renderer the resolution check is expanding-render only and appearance
// is full-render only (plan §5.4), with a skeleton or zero-entry quest
// rendering as not yet refed. In gate mode both checks always run — a
// missing appearance is a finding even with no final candidate — and the
// level follows the card status (§9).
function isCompletingReferencePresent(
  context: Context,
  entry: string,
  completesWith: string,
  candidates: readonly StepNode[],
  options: WalkOptions,
): boolean {
  const hasAnyReference = candidates.some((step) => hasAnyProofReference(step));
  const hasCompletingReference =
    completesWith.length > 0 &&
    candidates.some((step) => hasProofReference(step, completesWith));
  if (completesWith.trim().length === 0) return false;
  const isGate = options.status !== undefined;
  const resolves =
    context.index.puzzles.has(completesWith) ||
    context.index.quizzes.has(completesWith);
  if (!resolves && (isGate || options.resolveCompletesWith)) {
    const message = `completesWith '${completesWith}' does not resolve to a puzzle or quiz`;
    if (isGate) {
      reportStatus(context, entry, message);
    } else {
      report(context, entry, message);
    }
  }
  if (!hasCompletingReference) {
    const message = `completesWith '${completesWith}' is not refed by a final step`;
    if (isGate) {
      reportStatus(context, entry, message);
    } else if (hasAnyReference && options.checkFinalStepAppearance) {
      report(context, entry, message);
    }
  }
  return hasCompletingReference;
}

function walkQuest(
  context: Context,
  raw: Record<string, unknown>,
  areaId: string,
  options: WalkOptions,
): QuestNode {
  const id = asText(raw['id']);
  const entry = id.length > 0 ? id : areaId;
  if (id.trim().length === 0) {
    report(context, entry, "missing or blank 'id'");
  }
  const title = requiredText(context, entry, raw, 'title');
  const premise = requiredText(context, entry, raw, 'premise');
  const goal = requiredText(context, entry, raw, 'goal');
  const outline = requiredText(context, entry, raw, 'outline');
  const startingPoint = requiredText(context, entry, raw, 'startingPoint');
  const midpoint = requiredText(context, entry, raw, 'midpoint');
  const payoff = requiredText(context, entry, raw, 'payoff');
  const room = requiredText(context, entry, raw, 'room');
  if (room.length > 0 && !context.index.rooms.has(room)) {
    report(context, entry, `room '${room}' does not resolve`);
  }
  const specTopics = checkSpecTopics(context, entry, raw);
  const completesWith = completesWithOf(context, entry, raw);
  const entries = walkEntries(context, asArray(raw['steps']), room, entry);
  const hasCompletingReference = isCompletingReferencePresent(
    context,
    entry,
    completesWith,
    finalCandidates(entries),
    options,
  );
  const teaching = optionalText(raw, 'teaching');
  if (
    context.status !== undefined &&
    asText(raw['teaching']).trim().length === 0
  ) {
    reportStatus(context, entry, "missing or blank 'teaching'");
  }
  return {
    id,
    title,
    premise,
    goal,
    outline,
    startingPoint,
    midpoint,
    payoff,
    room,
    specTopics,
    ...(teaching !== undefined && { teaching }),
    completesWith,
    notYetRefed: !hasCompletingReference,
    hazards: hazardsOf(context, raw, entry),
    entries,
  };
}

export function walkQuestModel(
  questsCard: Record<string, unknown>,
  index: RenderIndex,
  path: string,
  areaId: string,
  options: WalkOptions,
): QuestModel {
  const context: Context = {
    index,
    path,
    findings: [],
    ...(options.status !== undefined && { status: options.status }),
  };
  const quests = asObjectArray(questsCard['quests']).map((raw) =>
    walkQuest(context, raw, areaId, options),
  );
  return { quests, findings: context.findings };
}
