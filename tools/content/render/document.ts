// Markdown document emission for the quest renderer (quests.md §8,
// quests-renderer plan §5, §6). Pure: it walks the typed quest model and
// returns Markdown lines or quest-content findings. Input assembly, the CLI
// argument grammar and the render area envelope stay in render.ts.

import type { Finding } from '../contracts.ts';
import { asText, finding } from '../gates/common.ts';
import type { Condition } from '../../../src/core/rules/Condition';
import { actionLines } from './actions.ts';
import { hazardPlacementLines } from './artefacts/hazards-hints.ts';
import { artefactLines } from './artefacts/rooms-items.ts';
import { entryStateLines } from './entryState.ts';
import {
  annotationFacts,
  buildFactsWalk,
  exitStateLines,
  isVariantSelected,
  type FactsWalk,
} from './facts.ts';
import {
  REF_SLOTS,
  artefactName,
  roomName,
  specTopicName,
  type RenderIndex,
} from './index.ts';
import {
  createDedupeRegistry,
  heading,
  plainHeading,
  referenceLine,
  SLOT_LABELS,
  traceLine,
  type DedupeRegistry,
} from './markdown.ts';
import {
  type ChainNode,
  type EntryNode,
  type GroupNode,
  type QuestNode,
  type StepNode,
} from './model.ts';

export type RenderMode = 'full' | 'refs-only' | 'outline-only';

// The document emitter's input: the root is always rendered, and a slice ID
// narrows the entries. `RenderArguments` in render.ts extends it with `--out`.
export interface DocumentSelection {
  readonly areaId: string;
  readonly mode: RenderMode;
  readonly step?: string;
  readonly group?: string;
}

export interface DocumentResult {
  readonly lines: readonly string[];
  readonly findings: readonly Finding[];
}

function labelOf(title: string | undefined, outline: string): string {
  return title !== undefined && title.length > 0 ? title : outline;
}

// One root spec-topic line: title, ID, then reference and status when the
// catalogue carries them. The evidence note stays out (P §10 open point 1).
function specTopicLine(index: RenderIndex, id: string): string {
  const entry = index.specTopics.get(id);
  const suffix = [
    asText(entry?.data['specReference']),
    asText(entry?.data['status']),
  ]
    .filter((part) => part.length > 0)
    .map((part) => ` · ${part}`)
    .join('');
  return `Spec topic: ${specTopicName(index, id)} (${id})${suffix}`;
}

function rootLines(
  quest: QuestNode,
  index: RenderIndex,
  mode: RenderMode,
): readonly string[] {
  const arc = [
    `Premise: ${quest.premise}`,
    `Goal: ${quest.goal}`,
    `Outline: ${quest.outline}`,
  ];
  if (mode === 'outline-only') return arc;
  const lines = [
    ...arc,
    `Starting point: ${quest.startingPoint}`,
    `Midpoint: ${quest.midpoint}`,
    `Payoff: ${quest.payoff}`,
    `Room: ${roomName(index, quest.room)} (${quest.room})`,
    ...quest.specTopics.map((topic) => specTopicLine(index, topic)),
    ...(quest.teaching === undefined ? [] : [`Teaching: ${quest.teaching}`]),
  ];
  if (mode === 'refs-only') {
    lines.push(`Completes with: ${quest.completesWith}`);
  } else {
    const name = artefactName(index, quest.completesWith);
    // A nameless completing artefact's name already is its ID, so the
    // parenthesised suffix would print the ID twice (F8).
    const labelled =
      name === quest.completesWith ? name : `${name} (${quest.completesWith})`;
    lines.push(
      `Completes with: ${labelled}${quest.notYetRefed ? ' (not yet refed)' : ''}`,
    );
  }
  return lines;
}

// A ref ID list prints only in --refs-only: every slot has an artefact
// printer in a full render, so the list would repeat what the entry expands.
function referenceLines(step: StepNode): readonly string[] {
  return REF_SLOTS.flatMap((slot) => {
    const line = referenceLine(slot, step.refs[slot]);
    return line === undefined ? [] : [line];
  });
}

interface QuestRenderContext {
  readonly index: RenderIndex;
  readonly dedupe: DedupeRegistry;
  readonly isSlice: boolean;
  readonly facts: FactsWalk;
}

function uniqueIds(ids: readonly string[]): readonly string[] {
  return [...new Set(ids)];
}

function artefactBlock(
  step: StepNode,
  context: QuestRenderContext,
  blockLevel: number,
  isSelected: (when: Condition) => boolean,
): readonly string[] {
  const lines: string[] = [];
  for (const slot of REF_SLOTS) {
    const ids =
      slot === 'rooms'
        ? uniqueIds([step.effectiveRoom, ...step.refs.rooms])
        : step.refs[slot];
    if (ids.length === 0) continue;
    lines.push(plainHeading(blockLevel, SLOT_LABELS[slot]));
    for (const id of ids) {
      lines.push(
        ...artefactLines(slot, id, blockLevel + 1, {
          index: context.index,
          dedupe: context.dedupe,
          isSlice: context.isSlice,
          isSelected,
        }),
      );
    }
  }
  return lines;
}

function expandedStepLines(
  step: StepNode,
  context: QuestRenderContext,
  level: number,
): readonly string[] {
  const atoms = annotationFacts(step, context.index, context.facts);
  const isSelected = (when: Condition): boolean =>
    isVariantSelected(atoms, when);
  const blockLevel = level + 1;
  const lines: string[] = [];
  const entry = entryStateLines(step, context.index, context.facts);
  if (entry.length > 0) {
    lines.push(plainHeading(blockLevel, 'Entry state'), ...entry);
  }
  const actions = actionLines(step, context.index, context.facts.rowCredits);
  if (actions.length > 0) {
    lines.push(plainHeading(blockLevel, 'Actions'), ...actions);
  }
  lines.push(...artefactBlock(step, context, blockLevel, isSelected));
  const exit = exitStateLines(step, context.index, context.facts);
  if (exit.length > 0) {
    lines.push(plainHeading(blockLevel, 'Exit state'), ...exit);
  }
  return lines;
}

function renderStep(
  step: StepNode,
  context: QuestRenderContext,
  mode: RenderMode,
  level: number,
): readonly string[] {
  const lines = [
    heading(level, labelOf(step.title, step.outline), step.id),
    traceLine(
      roomName(context.index, step.effectiveRoom),
      step.effectiveRoom,
      step.effectiveNarrativePoint ?? '',
      step.outline,
    ),
  ];
  if (mode === 'refs-only') lines.push(...referenceLines(step));
  else if (mode === 'full') {
    lines.push(...expandedStepLines(step, context, level));
  }
  return lines;
}

// Chains inside a group complete in any order relative to each other
// (quests.md §2), and every mode says so literally under the group heading
// (F3) instead of leaving the semantics to the authored outline.
const ANY_ORDER_LINE = 'Chains may be completed in any order.';

function chainHeadingLines(
  chain: ChainNode,
  context: QuestRenderContext,
): readonly string[] {
  return [
    heading(3, labelOf(chain.title, chain.outline), chain.id),
    traceLine(
      roomName(context.index, chain.effectiveRoom),
      chain.effectiveRoom,
      chain.effectiveNarrativePoint ?? '',
      chain.outline,
    ),
  ];
}

// A group's trace line prints its room only when the group authors one
// (F6): an inherited room would claim every chain sits in it.
function groupHeadingLines(
  group: GroupNode,
  context: QuestRenderContext,
): readonly string[] {
  return [
    heading(2, labelOf(group.title, group.outline), group.id),
    traceLine(
      group.declaredRoom === undefined
        ? ''
        : roomName(context.index, group.declaredRoom),
      group.declaredRoom,
      group.effectiveNarrativePoint ?? '',
      group.outline,
    ),
    ANY_ORDER_LINE,
  ];
}

function renderChain(
  chain: ChainNode,
  context: QuestRenderContext,
  mode: RenderMode,
): readonly string[] {
  return [
    ...chainHeadingLines(chain, context),
    ...chain.steps.flatMap((step) => renderStep(step, context, mode, 4)),
  ];
}

function hazardEntryPrinter(
  context: QuestRenderContext,
): (id: string, level: number) => readonly string[] {
  return (id, level) =>
    artefactLines('hazards', id, level, {
      index: context.index,
      dedupe: context.dedupe,
      isSlice: context.isSlice,
      isSelected: () => false,
    });
}

function questHazardLines(
  quest: QuestNode,
  context: QuestRenderContext,
  mode: RenderMode,
): readonly string[] {
  return mode === 'full'
    ? hazardPlacementLines(quest.hazards, 1, hazardEntryPrinter(context))
    : [];
}

function groupHazardLines(
  group: GroupNode,
  context: QuestRenderContext,
  mode: RenderMode,
): readonly string[] {
  return mode === 'full'
    ? hazardPlacementLines(group.hazards, 2, hazardEntryPrinter(context))
    : [];
}

function renderGroup(
  group: GroupNode,
  context: QuestRenderContext,
  mode: RenderMode,
): readonly string[] {
  return [
    ...groupHeadingLines(group, context),
    ...groupHazardLines(group, context, mode),
    ...group.chains.flatMap((chain) => renderChain(chain, context, mode)),
  ];
}

function renderEntry(
  entry: EntryNode,
  context: QuestRenderContext,
  mode: RenderMode,
): readonly string[] {
  return entry.kind === 'group'
    ? renderGroup(entry, context, mode)
    : renderStep(entry, context, mode, 2);
}

function contextFor(
  quest: QuestNode,
  index: RenderIndex,
  dedupe: DedupeRegistry,
  isSlice: boolean,
): QuestRenderContext {
  return { index, dedupe, isSlice, facts: buildFactsWalk(quest, index) };
}

function renderQuest(
  quest: QuestNode,
  index: RenderIndex,
  mode: RenderMode,
  dedupe: DedupeRegistry,
  isSlice: boolean,
): readonly string[] {
  const context = contextFor(quest, index, dedupe, isSlice);
  return [
    heading(1, quest.title, quest.id),
    ...rootLines(quest, index, mode),
    ...questHazardLines(quest, context, mode),
    ...quest.entries.flatMap((entry) => renderEntry(entry, context, mode)),
  ];
}

interface StepLocation {
  readonly quest: QuestNode;
  readonly group?: GroupNode;
  readonly chain?: ChainNode;
  readonly step: StepNode;
}

interface GroupLocation {
  readonly quest: QuestNode;
  readonly group: GroupNode;
}

function stepInGroup(
  group: GroupNode,
  id: string,
): { readonly chain: ChainNode; readonly step: StepNode } | undefined {
  for (const chain of group.chains) {
    const step = chain.steps.find((candidate) => candidate.id === id);
    if (step !== undefined) return { chain, step };
  }
  return undefined;
}

function findStep(
  quests: readonly QuestNode[],
  id: string,
): StepLocation | undefined {
  for (const quest of quests) {
    for (const entry of quest.entries) {
      if (entry.kind === 'step') {
        if (entry.id === id) return { quest, step: entry };
      } else {
        const nested = stepInGroup(entry, id);
        if (nested !== undefined) return { quest, group: entry, ...nested };
      }
    }
  }
  return undefined;
}

function findGroup(
  quests: readonly QuestNode[],
  id: string,
): GroupLocation | undefined {
  for (const quest of quests) {
    for (const entry of quest.entries) {
      if (entry.kind === 'group' && entry.id === id) {
        return { quest, group: entry };
      }
    }
  }
  return undefined;
}

function unknownSlice(selection: DocumentSelection): Finding {
  const slice = selection.step === undefined ? 'group' : 'step';
  const id = selection.step ?? selection.group ?? '';
  return finding(
    `${selection.areaId}/quests.yaml`,
    id,
    `unknown ${slice} '${id}'`,
    'quest-content',
  );
}

function stepSlice(
  found: StepLocation,
  index: RenderIndex,
  dedupe: DedupeRegistry,
): readonly string[] {
  const context = contextFor(found.quest, index, dedupe, true);
  return [
    heading(1, found.quest.title, found.quest.id),
    ...rootLines(found.quest, index, 'full'),
    ...questHazardLines(found.quest, context, 'full'),
    ...(found.group === undefined
      ? []
      : [
          ...groupHeadingLines(found.group, context),
          ...groupHazardLines(found.group, context, 'full'),
        ]),
    ...(found.chain === undefined
      ? []
      : chainHeadingLines(found.chain, context)),
    ...renderStep(
      found.step,
      context,
      'full',
      found.group === undefined ? 2 : 4,
    ),
  ];
}

function groupSlice(
  found: GroupLocation,
  index: RenderIndex,
  dedupe: DedupeRegistry,
): readonly string[] {
  const context = contextFor(found.quest, index, dedupe, true);
  return [
    heading(1, found.quest.title, found.quest.id),
    ...rootLines(found.quest, index, 'full'),
    ...questHazardLines(found.quest, context, 'full'),
    ...renderGroup(found.group, context, 'full'),
  ];
}

function renderSlice(
  selection: DocumentSelection,
  quests: readonly QuestNode[],
  index: RenderIndex,
  dedupe: DedupeRegistry,
): DocumentResult {
  if (selection.mode !== 'full') {
    return {
      lines: quests.flatMap((quest) =>
        renderQuest(quest, index, selection.mode, dedupe, true),
      ),
      findings: [],
    };
  }
  if (selection.step !== undefined) {
    const found = findStep(quests, selection.step);
    return found === undefined
      ? { lines: [], findings: [unknownSlice(selection)] }
      : { lines: stepSlice(found, index, dedupe), findings: [] };
  }
  const found = findGroup(quests, selection.group ?? '');
  return found === undefined
    ? { lines: [], findings: [unknownSlice(selection)] }
    : { lines: groupSlice(found, index, dedupe), findings: [] };
}

export function renderDocument(
  selection: DocumentSelection,
  quests: readonly QuestNode[],
  index: RenderIndex,
): DocumentResult {
  if (quests.length === 0) {
    if (selection.step !== undefined || selection.group !== undefined) {
      return { lines: [], findings: [unknownSlice(selection)] };
    }
    return {
      lines: [`# ${selection.areaId}`, 'No quests authored for this area.'],
      findings: [],
    };
  }
  const dedupe = createDedupeRegistry();
  if (selection.step !== undefined || selection.group !== undefined) {
    return renderSlice(selection, quests, index, dedupe);
  }
  return {
    lines: quests.flatMap((quest) =>
      renderQuest(quest, index, selection.mode, dedupe, false),
    ),
    findings: [],
  };
}
