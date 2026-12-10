// Quest renderer orchestrator (quests.md §8, quests-renderer plan §5, §6).
// Pure: it parses injected card files, builds the catalogues, walks the quest
// model and emits Markdown lines or quest-content findings. The CLI branch owns
// the io.exists check, the --out write and stdout.
//
// `renderQuestArea` returns the shared `CliRun` envelope with `Finding` stderr
// so the branch can format its lines through `findingLines`.

import type { CardFile, CliRun, Finding, ParsedCardSet } from './contracts.ts';
import { finding } from './gates/common.ts';
import { buildCatalogues } from './generate.ts';
import {
  artefactName,
  buildRenderIndex,
  roomName,
  specTopicName,
  REF_SLOTS,
  type RenderIndex,
} from './render/index.ts';
import { heading, referenceLine, traceLine } from './render/markdown.ts';
import {
  walkQuestModel,
  type ChainNode,
  type EntryNode,
  type GroupNode,
  type QuestNode,
  type StepNode,
} from './render/model.ts';
import { parseCardSet } from './schema.ts';

export const RENDER_USAGE =
  'usage: content:render <area-id> [--step <id> | --group <id>] [--refs-only | --outline-only] [--out <path>]';

export type RenderMode = 'full' | 'refs-only' | 'outline-only';

export interface RenderArguments {
  readonly areaId: string;
  readonly step?: string;
  readonly group?: string;
  readonly mode: RenderMode;
  readonly out?: string;
}

export type RenderArgumentsResult =
  | { readonly ok: true; readonly args: RenderArguments }
  | { readonly ok: false };

interface DraftArguments {
  step?: string;
  group?: string;
  isReferencesOnly: boolean;
  isOutlineOnly: boolean;
  out?: string;
}

interface AppliedFlag {
  readonly ok: boolean;
  readonly consumed: number;
}

function applyFlag(
  draft: DraftArguments,
  flag: string | undefined,
  next: string | undefined,
): AppliedFlag {
  if (flag === '--step' || flag === '--group') {
    if (
      next === undefined ||
      draft.step !== undefined ||
      draft.group !== undefined
    ) {
      return { ok: false, consumed: 0 };
    }
    if (flag === '--step') draft.step = next;
    else draft.group = next;
    return { ok: true, consumed: 1 };
  }
  if (flag === '--out') {
    if (next === undefined) return { ok: false, consumed: 0 };
    draft.out = next;
    return { ok: true, consumed: 1 };
  }
  if (flag === '--refs-only') {
    if (draft.isOutlineOnly) return { ok: false, consumed: 0 };
    draft.isReferencesOnly = true;
    return { ok: true, consumed: 0 };
  }
  if (flag === '--outline-only') {
    if (draft.isReferencesOnly) return { ok: false, consumed: 0 };
    draft.isOutlineOnly = true;
    return { ok: true, consumed: 0 };
  }
  return { ok: false, consumed: 0 };
}

function modeOf(draft: DraftArguments): RenderMode {
  if (draft.isReferencesOnly) return 'refs-only';
  if (draft.isOutlineOnly) return 'outline-only';
  return 'full';
}

// Grammar is checked before any card is read: a bad invocation must not depend
// on the area existing (plan §5.1).
export function parseRenderArguments(
  areaId: string | undefined,
  flags: readonly string[],
): RenderArgumentsResult {
  if (areaId === undefined || areaId.length === 0) return { ok: false };
  const draft: DraftArguments = {
    isReferencesOnly: false,
    isOutlineOnly: false,
  };
  for (let index = 0; index < flags.length; index += 1) {
    const applied = applyFlag(draft, flags[index], flags[index + 1]);
    if (!applied.ok) return { ok: false };
    index += applied.consumed;
  }
  return {
    ok: true,
    args: {
      areaId,
      mode: modeOf(draft),
      ...(draft.step !== undefined && { step: draft.step }),
      ...(draft.group !== undefined && { group: draft.group }),
      ...(draft.out !== undefined && { out: draft.out }),
    },
  };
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

interface DocumentResult {
  readonly lines: readonly string[];
  readonly findings: readonly Finding[];
}

function labelOf(title: string | undefined, outline: string): string {
  return title !== undefined && title.length > 0 ? title : outline;
}

function isExpanding(mode: RenderMode): boolean {
  return mode === 'full';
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
    ...quest.specTopics.map(
      (topic) => `Spec topic: ${specTopicName(index, topic)} (${topic})`,
    ),
    ...(quest.teaching === undefined ? [] : [`Teaching: ${quest.teaching}`]),
  ];
  if (mode === 'refs-only') {
    lines.push(`Completes with: ${quest.completesWith}`);
  } else {
    lines.push(
      `Completes with: ${artefactName(index, quest.completesWith)} (${quest.completesWith})${quest.notYetRefed ? ' (not yet refed)' : ''}`,
    );
  }
  return lines;
}

function referenceLines(step: StepNode): readonly string[] {
  return REF_SLOTS.flatMap((slot) => {
    const line = referenceLine(slot, step.refs[slot]);
    return line === undefined ? [] : [line];
  });
}

function renderStep(
  step: StepNode,
  index: RenderIndex,
  mode: RenderMode,
  level: number,
): readonly string[] {
  const lines = [
    heading(level, labelOf(step.title, step.outline), step.id),
    traceLine(
      roomName(index, step.effectiveRoom),
      step.effectiveRoom,
      step.effectiveNarrativePoint ?? '',
      step.outline,
    ),
  ];
  if (mode !== 'outline-only') lines.push(...referenceLines(step));
  return lines;
}

function renderChain(
  chain: ChainNode,
  index: RenderIndex,
  mode: RenderMode,
): readonly string[] {
  const lines = [heading(3, labelOf(chain.title, chain.outline), chain.id)];
  if (mode === 'outline-only') {
    lines.push(
      traceLine(
        roomName(index, chain.effectiveRoom),
        chain.effectiveRoom,
        chain.effectiveNarrativePoint ?? '',
        chain.outline,
      ),
    );
  }
  for (const step of chain.steps) {
    lines.push(...renderStep(step, index, mode, 4));
  }
  return lines;
}

function renderGroup(
  group: GroupNode,
  index: RenderIndex,
  mode: RenderMode,
): readonly string[] {
  const lines = [heading(2, labelOf(group.title, group.outline), group.id)];
  if (mode === 'outline-only') {
    lines.push(
      traceLine(
        roomName(index, group.effectiveRoom),
        group.effectiveRoom,
        group.effectiveNarrativePoint ?? '',
        group.outline,
      ),
    );
  }
  for (const chain of group.chains) {
    lines.push(...renderChain(chain, index, mode));
  }
  return lines;
}

function renderEntry(
  entry: EntryNode,
  index: RenderIndex,
  mode: RenderMode,
): readonly string[] {
  return entry.kind === 'group'
    ? renderGroup(entry, index, mode)
    : renderStep(entry, index, mode, 2);
}

function renderQuest(
  quest: QuestNode,
  index: RenderIndex,
  mode: RenderMode,
): readonly string[] {
  return [
    heading(1, quest.title, quest.id),
    ...rootLines(quest, index, mode),
    ...quest.entries.flatMap((entry) => renderEntry(entry, index, mode)),
  ];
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

function unknownSlice(arguments_: RenderArguments): Finding {
  const slice = arguments_.step === undefined ? 'group' : 'step';
  const id = arguments_.step ?? arguments_.group ?? '';
  return finding(
    `${arguments_.areaId}/quests.yaml`,
    id,
    `unknown ${slice} '${id}'`,
    'quest-content',
  );
}

function stepSlice(found: StepLocation, index: RenderIndex): readonly string[] {
  return [
    heading(1, found.quest.title, found.quest.id),
    ...rootLines(found.quest, index, 'full'),
    ...(found.group === undefined
      ? []
      : [
          heading(
            2,
            labelOf(found.group.title, found.group.outline),
            found.group.id,
          ),
        ]),
    ...(found.chain === undefined
      ? []
      : [
          heading(
            3,
            labelOf(found.chain.title, found.chain.outline),
            found.chain.id,
          ),
        ]),
    ...renderStep(found.step, index, 'full', found.group === undefined ? 2 : 4),
  ];
}

function groupSlice(
  found: GroupLocation,
  index: RenderIndex,
): readonly string[] {
  return [
    heading(1, found.quest.title, found.quest.id),
    ...rootLines(found.quest, index, 'full'),
    ...renderGroup(found.group, index, 'full'),
  ];
}

function renderSlice(
  arguments_: RenderArguments,
  quests: readonly QuestNode[],
  index: RenderIndex,
): DocumentResult {
  if (arguments_.mode !== 'full') {
    return {
      lines: quests.flatMap((quest) =>
        renderQuest(quest, index, arguments_.mode),
      ),
      findings: [],
    };
  }
  if (arguments_.step !== undefined) {
    const found = findStep(quests, arguments_.step);
    return found === undefined
      ? { lines: [], findings: [unknownSlice(arguments_)] }
      : { lines: stepSlice(found, index), findings: [] };
  }
  const found = findGroup(quests, arguments_.group ?? '');
  return found === undefined
    ? { lines: [], findings: [unknownSlice(arguments_)] }
    : { lines: groupSlice(found, index), findings: [] };
}

function renderDocument(
  arguments_: RenderArguments,
  quests: readonly QuestNode[],
  index: RenderIndex,
): DocumentResult {
  if (quests.length === 0) {
    if (arguments_.step !== undefined || arguments_.group !== undefined) {
      return { lines: [], findings: [unknownSlice(arguments_)] };
    }
    return {
      lines: [`# ${arguments_.areaId}`, 'No quests authored for this area.'],
      findings: [],
    };
  }
  if (arguments_.step !== undefined || arguments_.group !== undefined) {
    return renderSlice(arguments_, quests, index);
  }
  return {
    lines: quests.flatMap((quest) =>
      renderQuest(quest, index, arguments_.mode),
    ),
    findings: [],
  };
}

export function renderQuestArea(
  arguments_: RenderArguments,
  files: readonly CardFile[],
): CliRun<Finding> {
  const questsPath = `${arguments_.areaId}/quests.yaml`;
  const parsed = parseCardSet({ files });
  const blocking = parsed.findings.filter(
    (finding_) => finding_.path === questsPath,
  );
  const parsedSet: ParsedCardSet = {
    cards: Object.entries(parsed.parsed).map(([path, data]) => ({
      path,
      data,
    })),
  };
  // Generation settings match the graph branch; gate findings never block a
  // render (plan §5.2, D11).
  const build = buildCatalogues(parsedSet, {
    topicOverlap: true,
    retiredKeywordFindings: false,
  });
  const index = buildRenderIndex(build, parsedSet);
  const model = walkQuestModel(
    parsed.parsed[questsPath] ?? {},
    index,
    questsPath,
    arguments_.areaId,
    {
      resolveCompletesWith: isExpanding(arguments_.mode),
      checkFinalStepAppearance:
        isExpanding(arguments_.mode) &&
        arguments_.step === undefined &&
        arguments_.group === undefined,
    },
  );
  // A quests-path parse finding blocks the render, but the walk still reports
  // the field-level defects it can read (a missing root id is both a shape and
  // a quest-content finding).
  if (blocking.length > 0) {
    return {
      stdout: [],
      stderr: [...blocking, ...model.findings],
      exitCode: 1,
    };
  }
  if (model.findings.length > 0) {
    return { stdout: [], stderr: model.findings, exitCode: 1 };
  }
  const document = renderDocument(arguments_, model.quests, index);
  return document.findings.length > 0
    ? { stdout: [], stderr: document.findings, exitCode: 1 }
    : { stdout: document.lines, stderr: [], exitCode: 0 };
}
