// Quest renderer orchestrator (quests.md §8, quests-renderer plan §5, §6).
// Pure: it parses injected card files, builds the catalogues and the render
// index, walks the quest model and hands the typed tree to the document
// emitter. The CLI branch owns the io.exists check, the --out write and
// stdout.
//
// `renderQuestArea` returns the shared `CliRun` envelope with `Finding` stderr
// so the branch can format its lines through `findingLines`.

import type { CardFile, CliRun, Finding, ParsedCardSet } from './contracts.ts';
import { buildCatalogues } from './generate.ts';
import { buildRenderIndex } from './render/index.ts';
import { renderDocument, type RenderMode } from './render/document.ts';
import { walkQuestModel } from './render/model.ts';
import { parseCardSet } from './schema.ts';

export const RENDER_USAGE =
  'usage: content:render <area-id> [--step <id> | --group <id>] [--player-facing] [--refs-only | --outline-only] [--out <path>]';

export interface RenderArguments {
  readonly areaId: string;
  readonly step?: string;
  readonly group?: string;
  readonly mode: RenderMode;
  readonly playerFacing: boolean;
  readonly out?: string;
}

export type RenderArgumentsResult =
  | { readonly ok: true; readonly args: RenderArguments }
  | { readonly ok: false };

interface DraftArguments {
  step?: string;
  group?: string;
  isPlayerFacing: boolean;
  isReferencesOnly: boolean;
  isOutlineOnly: boolean;
  out?: string;
}

interface AppliedFlag {
  readonly ok: boolean;
  readonly consumed: number;
}

function applyValueFlag(
  draft: DraftArguments,
  flag: string | undefined,
  next: string | undefined,
): AppliedFlag | undefined {
  if (flag === undefined || !['--step', '--group', '--out'].includes(flag)) {
    return undefined;
  }
  if (next === undefined) return { ok: false, consumed: 0 };
  if (flag === '--out') {
    draft.out = next;
    return { ok: true, consumed: 1 };
  }
  if (draft.step !== undefined || draft.group !== undefined) {
    return { ok: false, consumed: 0 };
  }
  if (flag === '--step') draft.step = next;
  else draft.group = next;
  return { ok: true, consumed: 1 };
}

function applyModeFlag(
  draft: DraftArguments,
  flag: string | undefined,
): AppliedFlag | undefined {
  if (flag === '--player-facing') {
    if (draft.isReferencesOnly || draft.isOutlineOnly) {
      return { ok: false, consumed: 0 };
    }
    draft.isPlayerFacing = true;
    return { ok: true, consumed: 0 };
  }
  if (flag === '--refs-only') {
    if (draft.isOutlineOnly || draft.isPlayerFacing) {
      return { ok: false, consumed: 0 };
    }
    draft.isReferencesOnly = true;
    return { ok: true, consumed: 0 };
  }
  if (flag === '--outline-only') {
    if (draft.isReferencesOnly || draft.isPlayerFacing) {
      return { ok: false, consumed: 0 };
    }
    draft.isOutlineOnly = true;
    return { ok: true, consumed: 0 };
  }
  return undefined;
}

function applyFlag(
  draft: DraftArguments,
  flag: string | undefined,
  next: string | undefined,
): AppliedFlag {
  return (
    applyValueFlag(draft, flag, next) ??
    applyModeFlag(draft, flag) ?? { ok: false, consumed: 0 }
  );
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
    isPlayerFacing: false,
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
      playerFacing: draft.isPlayerFacing,
      ...(draft.step !== undefined && { step: draft.step }),
      ...(draft.group !== undefined && { group: draft.group }),
      ...(draft.out !== undefined && { out: draft.out }),
    },
  };
}

// A player-facing render is an expanding render for the model walk: it prints
// card prose, so the same resolution and appearance checks apply.
function isExpanding(arguments_: RenderArguments): boolean {
  return arguments_.mode === 'full' || arguments_.playerFacing;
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
      resolveCompletesWith: isExpanding(arguments_),
      checkFinalStepAppearance:
        isExpanding(arguments_) &&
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
