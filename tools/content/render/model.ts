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
  type ReferenceSlot as ReferenceSlot,
  type RenderIndex,
} from './index.ts';

export const NARRATIVE_POINTS = [
  'startingPoint',
  'midpoint',
  'payoff',
] as const;

export type NarrativePoint = (typeof NARRATIVE_POINTS)[number];

export type References = Readonly<Record<ReferenceSlot, readonly string[]>>;

export interface StepNode {
  readonly kind: 'step';
  readonly id: string;
  readonly title?: string;
  readonly outline: string;
  readonly effectiveRoom: string;
  readonly effectiveNarrativePoint?: NarrativePoint;
  readonly refs: References;
}

export interface ChainNode {
  readonly kind: 'chain';
  readonly id: string;
  readonly title?: string;
  readonly outline: string;
  readonly effectiveRoom: string;
  readonly effectiveNarrativePoint?: NarrativePoint;
  readonly steps: readonly StepNode[];
}

export interface GroupNode {
  readonly kind: 'group';
  readonly id: string;
  readonly title?: string;
  readonly outline: string;
  // The room the group itself authors, when it authors one. Inheritance
  // still decides the effective room for its chains and steps (F6).
  readonly declaredRoom?: string;
  readonly effectiveRoom: string;
  readonly effectiveNarrativePoint?: NarrativePoint;
  readonly hazards: readonly string[];
  readonly chains: readonly ChainNode[];
}

export type EntryNode = GroupNode | StepNode;

export interface QuestNode {
  readonly id: string;
  readonly title: string;
  readonly premise: string;
  readonly goal: string;
  readonly outline: string;
  readonly startingPoint: string;
  readonly midpoint: string;
  readonly payoff: string;
  readonly room: string;
  readonly specTopics: readonly string[];
  readonly teaching?: string;
  readonly completesWith: string;
  readonly notYetRefed: boolean;
  readonly hazards: readonly string[];
  readonly entries: readonly EntryNode[];
}

export interface WalkOptions {
  // Expanding renders (full and slice) resolve completesWith; refs-only and
  // outline-only do not (plan §5.4).
  readonly resolveCompletesWith: boolean;
  // Appearance is a full-render-only check (plan §5.4).
  readonly checkFinalStepAppearance: boolean;
}

export interface QuestModel {
  readonly quests: readonly QuestNode[];
  readonly findings: readonly Finding[];
}

interface Context {
  readonly index: RenderIndex;
  readonly path: string;
  readonly findings: Finding[];
}

function report(context: Context, entry: string, message: string): void {
  context.findings.push(finding(context.path, entry, message, 'quest-content'));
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

function optionalText(
  raw: Record<string, unknown>,
  field: string,
): string | undefined {
  const value = asText(raw[field]);
  return value.length === 0 ? undefined : value;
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

function referencesOf(
  context: Context,
  raw: Record<string, unknown>,
  entry: string,
): References {
  const source = asRecord(raw['refs']) ?? {};
  const references: Record<string, readonly string[]> = {};
  for (const slot of REF_SLOTS) {
    const ids = stringList(source[slot]);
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

function finalCandidates(entries: readonly EntryNode[]): readonly StepNode[] {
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
  const title = optionalText(raw, 'title');
  return {
    kind: 'step',
    id,
    ...(title !== undefined && { title }),
    outline,
    effectiveRoom: room,
    ...(point !== undefined && { effectiveNarrativePoint: point }),
    refs: referencesOf(context, raw, entry),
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
  const steps = asArray(raw['steps']).flatMap((value) => {
    const child = asRecord(value);
    if (child === undefined) return [];
    if (Array.isArray(child['chains'])) {
      report(context, asText(child['id']) || 'chain', 'a group may not nest');
      return [];
    }
    return [walkStep(context, child, room, point, true)];
  });
  if (steps.length === 0) {
    report(context, entry, 'a chain needs at least one step');
  }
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
  const outline = requiredText(context, entry, raw, 'outline');
  const point = narrativePointOf(context, entry, raw['narrativePoint'], true);
  const declaredRoomText = asText(raw['room']);
  const room = roomOf(context, entry, raw, inheritedRoom);
  const chains = asArray(raw['chains']).flatMap((value) => {
    const child = asRecord(value);
    if (child === undefined) return [];
    if (Array.isArray(child['chains'])) {
      report(context, asText(child['id']) || 'group', 'a group may not nest');
      return [];
    }
    return [walkChain(context, child, room, point)];
  });
  if (chains.length < 2) {
    report(
      context,
      entry,
      `a group needs at least two chains, found ${chains.length}`,
    );
  }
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
  for (const value of rawEntries) {
    const raw = asRecord(value);
    if (raw === undefined) continue;
    const entry = asText(raw['id']) || 'entry';
    if (Array.isArray(raw['chains'])) {
      const group = walkGroup(context, raw, room);
      ordered(entry, group.effectiveNarrativePoint);
      entries.push(group);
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
  if (!Array.isArray(raw['specTopics'])) {
    report(context, entry, "missing 'specTopics'");
  }
  for (const topic of specTopics) {
    if (!context.index.specTopics.has(topic)) {
      report(context, entry, `spec topic '${topic}' does not resolve`);
    }
  }
  return specTopics;
}

// Returns whether a final-candidate step refs the completing artefact. The
// resolution check is expanding-render only; appearance is full-render only
// (plan §5.4).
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
  if (completesWith.length === 0) return false;
  if (
    options.resolveCompletesWith &&
    !context.index.puzzles.has(completesWith) &&
    !context.index.quizzes.has(completesWith)
  ) {
    report(
      context,
      entry,
      `completesWith '${completesWith}' does not resolve to a puzzle or quiz`,
    );
  }
  const isMissingFinalReference = hasAnyReference && !hasCompletingReference;
  if (isMissingFinalReference && options.checkFinalStepAppearance) {
    report(
      context,
      entry,
      `completesWith '${completesWith}' is not refed by a final step`,
    );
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
  const completesWith = requiredText(context, entry, raw, 'completesWith');
  const entries = walkEntries(context, asArray(raw['steps']), room);
  const hasCompletingReference = isCompletingReferencePresent(
    context,
    entry,
    completesWith,
    finalCandidates(entries),
    options,
  );
  const teaching = optionalText(raw, 'teaching');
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
  const context: Context = { index, path, findings: [] };
  const quests = asObjectArray(questsCard['quests']).map((raw) =>
    walkQuest(context, raw, areaId, options),
  );
  return { quests, findings: context.findings };
}
