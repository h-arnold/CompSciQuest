// State-resolved room prose for the quest renderer (quests.md §6, §8;
// design.md §Resolution rule, §Entry display, §State-change display). A room
// description resolves to the first authored variant whose condition is true
// under the step's entry atoms read closed world, otherwise the authored
// default; a resolved text that a step or an action changes prints beside the
// source of the change. One owner for the reading, the emission and the
// labels, so the entry, the change blocks and a repeat cannot diverge.

import { variantsOf } from '../../../src/content/ConditionalText.ts';
import { asRecord, asText } from '../gates/common.ts';
import { atomOfCondition } from './entryState.ts';
import {
  annotationFacts,
  atomKey,
  atomsAfter,
  type Atom,
  type FactsWalk,
} from './facts.ts';
import { roomName, type RenderIndex } from './index.ts';
import { blockLabel, wrapProse } from './markdown.ts';
import type { StepNode } from './modelTypes.ts';
import {
  roomEntryChanges,
  stepFactSources,
  type FactSourceKind,
} from './producers.ts';

import {
  coveredTextLines,
  substituteMarkers,
  type VariantTextOptions,
} from './variants.ts';

// --- Closed-world condition truth -----------------------------------------

type Truth = 'true' | 'false' | 'unknown';

function allTruth(atoms: ReadonlyMap<string, Atom>, value: unknown): Truth {
  const children = Array.isArray(value) ? value : [];
  let isUnknown = false;
  for (const child of children) {
    const truth = conditionTruth(atoms, child);
    if (truth === 'false') return 'false';
    if (truth === 'unknown') isUnknown = true;
  }
  return isUnknown ? 'unknown' : 'true';
}

function anyTruth(atoms: ReadonlyMap<string, Atom>, value: unknown): Truth {
  const children = Array.isArray(value) ? value : [];
  let isUnknown = false;
  for (const child of children) {
    const truth = conditionTruth(atoms, child);
    if (truth === 'true') return 'true';
    if (truth === 'unknown') isUnknown = true;
  }
  return isUnknown ? 'unknown' : 'false';
}

// A condition under the closed-world reading of an atom set: a literal atom is
// true when the set holds it and false when it does not; a kind outside the
// atom vocabulary (`in-area`, `in-node`, `counter-at-least`, `item-open`,
// `item-unlocked`) is unknown, because the trace cannot settle it. `all` is
// false when any child is false and unknown when any child is unknown with
// none false; `any` is true when any child is true and unknown when any child
// is unknown with none true; `not` flips true and false and preserves unknown.
export function conditionTruth(
  atoms: ReadonlyMap<string, Atom>,
  value: unknown,
): Truth {
  const record = asRecord(value);
  if (record === undefined) return 'unknown';
  const kind = asText(record['kind']);
  if (kind === 'all') return allTruth(atoms, record['of']);
  if (kind === 'any') return anyTruth(atoms, record['of']);
  if (kind === 'not') {
    const inner = conditionTruth(atoms, record['of']);
    if (inner === 'unknown') return 'unknown';
    return inner === 'true' ? 'false' : 'true';
  }
  const atom = atomOfCondition(record);
  if (atom === undefined) return 'unknown';
  return atoms.has(atomKey(atom)) ? 'true' : 'false';
}

// --- Resolution -----------------------------------------------------------

// One closed-world reading of a conditional-text value: a plain string, the
// first authored variant whose condition is true, otherwise the authored
// default, otherwise nothing. Closing the world is what lets a `not(...)` guard
// resolve; the first match mirrors selectText()'s authored order. The room
// description and every player-facing field share the reading, and the
// resolution kind lets the arriving-state clue name the branch without a
// second walk.
export type TextResolution =
  | { readonly kind: 'plain'; readonly text: string }
  | {
      readonly kind: 'variant';
      readonly text: string;
      readonly index: number;
      readonly total: number;
    }
  | { readonly kind: 'default'; readonly text: string }
  | { readonly kind: 'none'; readonly text: string };

export function resolveConditionedText(
  value: unknown,
  atoms: ReadonlyMap<string, Atom>,
): TextResolution {
  if (typeof value === 'string') return { kind: 'plain', text: value };
  if (asRecord(value) === undefined) return { kind: 'none', text: '' };
  const variants = variantsOf(value);
  for (const [index, variant] of variants.entries()) {
    if (conditionTruth(atoms, variant.when) === 'true') {
      return {
        kind: 'variant',
        text: variant.text,
        index: index + 1,
        total: variants.length,
      };
    }
  }
  const fallback = asRecord(value)?.['default'];
  return typeof fallback === 'string' && fallback.length > 0
    ? { kind: 'default', text: fallback }
    : { kind: 'none', text: '' };
}

// The room's description text for the given state, for every caller that needs
// only the prose.
export function resolveRoomDescription(
  data: Readonly<Record<string, unknown>>,
  atoms: ReadonlyMap<string, Atom>,
): string {
  return resolveConditionedText(data['description'], atoms).text;
}

// The context a room description needs. Structural, so ArtefactRenderOptions
// satisfies it without this module importing the artefact printers' options
// (which would close a type cycle through options.ts).
export interface RoomDescriptionOptions {
  readonly index: RenderIndex;
  // The step's entry atoms. Absent only for a caller outside a step render,
  // which keeps the covered-text display instead of resolving.
  readonly roomAtoms?: ReadonlyMap<string, Atom>;
}

// A room entry prints its resolved prose alone: no variant header, no Default
// label, no When bullet list and no other-variants line. A repeat keeps the
// pointer alone for a plain string, but a variant block prints its resolved
// text again because the state may have changed.
export function roomDescriptionLines(
  data: Readonly<Record<string, unknown>>,
  options: RoomDescriptionOptions,
  isRepeat: boolean = false,
): readonly string[] {
  const atoms = options.roomAtoms;
  if (atoms === undefined) {
    const fallback: VariantTextOptions = {
      index: options.index,
      resolveMarkers: true,
      ...(isRepeat && { isRepeat: true }),
    };
    return coveredTextLines('room', data, fallback);
  }
  if (isRepeat && typeof data['description'] === 'string') return [];
  const text = resolveRoomDescription(data, atoms);
  return text.trim().length === 0
    ? []
    : wrapProse(substituteMarkers(options.index, text));
}

// --- State-change blocks --------------------------------------------------

export interface RoomProseAction {
  readonly kind: 'row' | 'topic';
  // The topic ID, or the targeted row key.
  readonly id: string;
}

export interface RoomProseAttribution {
  afterAction(action: RoomProseAction): readonly string[];
  afterRowsForRoom(roomId: string): readonly string[];
  afterStep(): readonly string[];
}

function actionPrefix(
  action: RoomProseAction,
  rowCommands: ReadonlyMap<string, string>,
): string {
  return action.kind === 'row'
    ? `after ${rowCommands.get(action.id) ?? 'this action'}`
    : 'after this action';
}

function changeBlock(
  index: RenderIndex,
  label: string,
  text: string,
): readonly string[] {
  const prose = wrapProse(substituteMarkers(index, text));
  return prose.length === 0 ? [] : [blockLabel(label), '', ...prose];
}

// Several room blocks are one blank line apart, and the whole set carries no
// leading or trailing blank: the caller places the surrounding blanks.
function joinBlocks(blocks: readonly (readonly string[])[]): readonly string[] {
  return blocks
    .filter((block) => block.length > 0)
    .flatMap((block, position) => (position === 0 ? block : ['', ...block]));
}

// The step's final atoms: the entry atoms, every step source in order, then the
// room's entry effects when this step first enters it, matching applyStep() in
// the fact walk. The default step block and the player-facing final change
// share this walk, so source order and entry effects cannot diverge.
export interface StepFinalAtomsOptions {
  // Display-only exclusions, default none. Player-facing mode leaves `take`
  // out of its step change block while the full render keeps it (quests.md §8
  // player-facing item 5), and no other caller filters.
  readonly omitSourceKinds?: readonly FactSourceKind[];
}

export function stepFinalAtoms(
  step: StepNode,
  index: RenderIndex,
  walk: FactsWalk,
  options: StepFinalAtomsOptions = {},
): ReadonlyMap<string, Atom> {
  const omitted = options.omitSourceKinds ?? [];
  let atoms: ReadonlyMap<string, Atom> = annotationFacts(step, index, walk);
  for (const source of stepFactSources(step, index, walk.rowCredits)) {
    if (omitted.includes(source.kind)) continue;
    atoms = atomsAfter(atoms, source.changes);
  }
  if (walk.firstEntry.get(step.effectiveRoom) === step.id) {
    atoms = atomsAfter(atoms, roomEntryChanges(index, step.effectiveRoom));
  }
  return atoms;
}

// The change reporter for one step. An action block judges a single topic or
// row source against the entry atoms; the step block applies every source in
// order, plus the room's entry effects when this step first enters it. One
// block prints per changed room and the label names the room, so the skip is
// per room: only a text this room already printed is dropped. An unchanged
// text never prints.
export function roomProseAttribution(
  step: StepNode,
  index: RenderIndex,
  walk: FactsWalk,
  rowCommands: ReadonlyMap<string, string>,
): RoomProseAttribution {
  const entryAtoms = annotationFacts(step, index, walk);
  const rooms = [...new Set([step.effectiveRoom, ...step.refs.rooms])].filter(
    (id) => index.rooms.has(id),
  );
  const entryText = new Map<string, string>(
    rooms.map((id) => [
      id,
      resolveRoomDescription(index.rooms.get(id)?.data ?? {}, entryAtoms),
    ]),
  );
  const sources = stepFactSources(step, index, walk.rowCredits);
  const printedIn = new Map<string, Set<string>>(
    rooms.map((id) => [id, new Set<string>()]),
  );

  // One block per changed room, in room order, labelled by the change's source.
  const emit = (
    nextAtoms: ReadonlyMap<string, Atom>,
    labelOf: (roomId: string) => string,
    onlyRoomId?: string,
  ): readonly string[] => {
    const blocks: (readonly string[])[] = [];
    for (const roomId of rooms) {
      if (onlyRoomId !== undefined && roomId !== onlyRoomId) continue;
      const text = resolveRoomDescription(
        index.rooms.get(roomId)?.data ?? {},
        nextAtoms,
      );
      const isAlreadyShown = printedIn.get(roomId)?.has(text) === true;
      if (isAlreadyShown || text === (entryText.get(roomId) ?? '')) continue;
      const block = changeBlock(index, labelOf(roomId), text);
      if (block.length === 0) continue;
      printedIn.get(roomId)?.add(text);
      blocks.push(block);
    }
    return joinBlocks(blocks);
  };

  const afterAction = (
    action: RoomProseAction,
    onlyRoomId?: string,
  ): readonly string[] => {
    const source = sources.find(
      (candidate) =>
        candidate.kind === action.kind && candidate.id === action.id,
    );
    if (source === undefined) return [];
    const prefix = actionPrefix(action, rowCommands);
    return emit(
      atomsAfter(entryAtoms, source.changes),
      (roomId) => `Room description ${prefix}: ${roomName(index, roomId)}`,
      onlyRoomId,
    );
  };

  const stepAtoms = (): ReadonlyMap<string, Atom> =>
    stepFinalAtoms(step, index, walk);

  return {
    afterAction: (action) => afterAction(action),
    afterRowsForRoom: (roomId) => {
      const blocks: (readonly string[])[] = [];
      for (const source of sources) {
        if (source.kind !== 'row') continue;
        blocks.push(afterAction({ kind: 'row', id: source.id }, roomId));
      }
      return joinBlocks(blocks);
    },
    afterStep: () =>
      emit(
        stepAtoms(),
        (roomId) =>
          `Room description after this step: ${roomName(index, roomId)}`,
      ),
  };
}
