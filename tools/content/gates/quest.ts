// The tenth gate, `quest-content` (quests.md §9, content-toolchain.md §4).
// `checkQuestContent()` reuses the renderer walk with a status policy
// instead of mode gating, then layers the gate-only rules on the raw tree
// and the typed model: quest-card envelope keys and duplicate, prefix,
// stray-field and misplaced-field checks over the raw tree (including
// subtrees the walk drops), plus primary homes, step-no-refs, unrefed
// repeatables, outline lengths and beat tags over the typed model.
// Sequence contradictions, targeted-row attribution and the delegated
// expansion pins reached via `questSequenceFindings()` (prompt-quote pins
// in questQuotes.ts; glue and shadow pins in questPins.ts) live in
// questSequence.ts over the same facts walk. Index assembly goes through
// the no-validation catalogues path, so this gate never recurses through
// buildCatalogues().

import type {
  Finding,
  ParsedCard,
  ParsedCardSet,
  ValidationOptions,
} from '../contracts.ts';
import { assembleCatalogues, directoryOf } from '../catalogues.ts';
import { asText, finding } from './common.ts';
import { envelopeFindings, GATE, rawTreeFindings } from './questScan.ts';
import { questSequenceFindings } from './questSequence.ts';
import {
  buildRenderIndex,
  REF_SLOTS,
  type IndexEntry,
  type ReferenceSlot,
  type RenderIndex,
} from '../render/index.ts';
import { finalCandidates, walkQuestModel } from '../render/model.ts';
import type {
  QuestCardStatus,
  QuestNode,
  StepNode,
} from '../render/modelTypes.ts';

function isQuestCard(card: ParsedCard): boolean {
  return (
    asText(card.data['kind']) === 'quest' ||
    card.path === 'quests.yaml' ||
    card.path.endsWith('/quests.yaml')
  );
}

function areaOfCard(card: ParsedCard): string {
  return asText(card.data['areaId']) || directoryOf(card.path);
}

function areaOfPath(cards: ParsedCardSet, path: string): string {
  const card = cards.cards.find((entry) => entry.path === path);
  return card === undefined ? directoryOf(path) : areaOfCard(card);
}

function statusOf(card: ParsedCard): QuestCardStatus {
  const status = asText(card.data['status']);
  return status === 'reviewed' || status === 'approved' ? status : 'draft';
}

// Absent quests.yaml warnings run only on the whole-set CLI path, marked by
// requireSpecTopicRegistry; fragment callers stay silent. Areas derive from
// the parsed cards (areaId, path-directory fallback), never the filesystem,
// and a spec-topics card alone creates no area.
function absentFindings(
  cards: ParsedCardSet,
  questCards: readonly ParsedCard[],
  options: ValidationOptions,
): readonly Finding[] {
  if (options.requireSpecTopicRegistry !== true) return [];
  const questAreas = new Set(
    questCards.map((card) => areaOfCard(card)).filter(Boolean),
  );
  const areas: string[] = [];
  for (const card of cards.cards) {
    if (isQuestCard(card) || asText(card.data['kind']) === 'spec-topics') {
      continue;
    }
    const area = areaOfCard(card);
    if (area.length > 0 && !areas.includes(area)) areas.push(area);
  }
  return areas
    .filter((area) => !questAreas.has(area))
    .map((area) =>
      finding(
        `${area}/quests.yaml`,
        area,
        `no quests.yaml found for area '${area}'`,
        GATE,
        'warning',
      ),
    );
}

// --- Model traversal helpers -----------------------------------------------

interface StepWithParent {
  readonly step: StepNode;
  readonly parentRoom: string;
}

function stepsWithParents(quest: QuestNode): readonly StepWithParent[] {
  const out: StepWithParent[] = [];
  for (const entry of quest.entries) {
    if (entry.kind === 'step') {
      out.push({ step: entry, parentRoom: quest.room });
      continue;
    }
    for (const chain of entry.chains) {
      for (const step of chain.steps) {
        out.push({ step, parentRoom: chain.effectiveRoom });
      }
    }
  }
  return out;
}

function statusFinding(
  path: string,
  entry: string,
  message: string,
  isDraft: boolean,
): Finding {
  return isDraft
    ? finding(path, entry, message, GATE, 'warning')
    : finding(path, entry, message, GATE);
}

function ownAreaIds(
  map: ReadonlyMap<string, IndexEntry>,
  cards: ParsedCardSet,
  cardArea: string,
): readonly string[] {
  const ids: string[] = [];
  for (const [id, entry] of map) {
    if (areaOfPath(cards, entry.cardPath) === cardArea) ids.push(id);
  }
  return ids;
}

function addHome(
  homes: Map<string, Set<object>>,
  id: string,
  node: object,
): void {
  const nodes = homes.get(id) ?? new Set<object>();
  nodes.add(node);
  homes.set(id, nodes);
}

function addQuestHomes(
  homes: Map<string, Set<object>>,
  quest: QuestNode,
): void {
  for (const id of quest.hazards) addHome(homes, id, quest);
  for (const entry of quest.entries) {
    if (entry.kind !== 'group') continue;
    for (const id of entry.hazards) addHome(homes, id, entry);
  }
}

function addStepHomes(homes: Map<string, Set<object>>, quest: QuestNode): void {
  const steps = stepsWithParents(quest);
  for (const { step } of steps) {
    for (const id of step.refs.puzzles) addHome(homes, id, step);
    for (const id of step.refs.quizzes) addHome(homes, id, step);
    for (const id of step.refs.hazards) addHome(homes, id, step);
    for (const id of step.refs.hints) addHome(homes, id, step);
  }
}

function primaryHomes(
  quests: readonly QuestNode[],
): ReadonlyMap<string, ReadonlySet<object>> {
  const homes = new Map<string, Set<object>>();
  for (const quest of quests) {
    addQuestHomes(homes, quest);
    addStepHomes(homes, quest);
  }
  return homes;
}

function addRefedId(
  refed: Map<ReferenceSlot, Set<string>>,
  slot: ReferenceSlot,
  id: string,
): void {
  if (id.length > 0) refed.get(slot)?.add(id);
}

function addEffectiveRooms(
  refed: Map<ReferenceSlot, Set<string>>,
  quest: QuestNode,
): void {
  addRefedId(refed, 'rooms', quest.room);
  for (const entry of quest.entries) {
    if (entry.kind !== 'group') continue;
    addRefedId(refed, 'rooms', entry.effectiveRoom);
    for (const chain of entry.chains) {
      addRefedId(refed, 'rooms', chain.effectiveRoom);
    }
  }
}

function addStepReferences(
  refed: Map<ReferenceSlot, Set<string>>,
  quest: QuestNode,
): void {
  const steps = stepsWithParents(quest);
  for (const { step } of steps) {
    addRefedId(refed, 'rooms', step.effectiveRoom);
    for (const slot of REF_SLOTS) {
      const ids = step.refs[slot];
      for (const id of ids) addRefedId(refed, slot, id);
    }
  }
}

function refedSlots(
  quests: readonly QuestNode[],
): ReadonlyMap<ReferenceSlot, ReadonlySet<string>> {
  const refed = new Map<ReferenceSlot, Set<string>>(
    REF_SLOTS.map((slot) => [slot, new Set<string>()]),
  );
  for (const quest of quests) {
    addEffectiveRooms(refed, quest);
    addStepReferences(refed, quest);
  }
  return refed;
}

function primaryFindings(
  path: string,
  cardArea: string,
  cards: ParsedCardSet,
  index: RenderIndex,
  homes: ReadonlyMap<string, ReadonlySet<object>>,
  isDraft: boolean,
): readonly Finding[] {
  const found: Finding[] = [];
  const primaryMaps: readonly ReadonlyMap<string, IndexEntry>[] = [
    index.puzzles,
    index.quizzes,
    index.hazards,
    index.hints,
  ];
  // Homes aggregate every quest in the referring card, for artefacts
  // declared in any area: a double home is a finding wherever the artefact
  // is declared. The nowhere half stays own-area only.
  for (const map of primaryMaps) {
    const own = new Set(ownAreaIds(map, cards, cardArea));
    for (const id of map.keys()) {
      const count = homes.get(id)?.size ?? 0;
      if (count > 1) {
        found.push(
          statusFinding(
            path,
            id,
            `primary artefact '${id}' is refed by ${count} nodes (more than one)`,
            isDraft,
          ),
        );
      } else if (count === 0 && own.has(id)) {
        found.push(
          statusFinding(
            path,
            id,
            `primary artefact '${id}' is refed nowhere`,
            isDraft,
          ),
        );
      }
    }
  }
  return found;
}

function repeatableFindings(
  path: string,
  cardArea: string,
  cards: ParsedCardSet,
  index: RenderIndex,
  refed: ReadonlyMap<ReferenceSlot, ReadonlySet<string>>,
): readonly Finding[] {
  const found: Finding[] = [];
  const repeatables: readonly (readonly [
    ReferenceSlot,
    ReadonlyMap<string, IndexEntry>,
  ])[] = [
    ['rooms', index.rooms],
    ['items', index.items],
    ['scenery', index.scenery],
    ['actors', index.actors],
    ['actorStates', index.actorStates],
    ['topics', index.topics],
    ['nodes', index.nodes],
  ];
  for (const [slot, map] of repeatables) {
    for (const id of ownAreaIds(map, cards, cardArea)) {
      if (!refed.get(slot)?.has(id)) {
        found.push(
          finding(
            path,
            id,
            `unrefed ${slot} artefact '${id}' in this area`,
            GATE,
            'warning',
          ),
        );
      }
    }
  }
  return found;
}

function stepNoReferencesFindings(
  path: string,
  quests: readonly QuestNode[],
  isDraft: boolean,
): readonly Finding[] {
  const found: Finding[] = [];
  for (const quest of quests) {
    const steps = stepsWithParents(quest);
    for (const { step, parentRoom } of steps) {
      const hasReferences = REF_SLOTS.some(
        (slot) => step.refs[slot].length > 0,
      );
      const isRoomChanged = step.effectiveRoom !== parentRoom;
      if (!hasReferences && !isRoomChanged) {
        found.push(
          statusFinding(
            path,
            step.id.length > 0 ? step.id : 'step',
            `step '${step.id}' has no refs and no effective room change from its parent`,
            isDraft,
          ),
        );
      }
    }
  }
  return found;
}

// Gate-only plainTakes rules (quests.md §9): each ID is a portable item,
// appears in the same step's `refs.items` and is not repeated. Shape and
// resolution are the shared walk's findings, so an ID that does not resolve
// to an item is skipped here and reports once.
function plainTakeFindings(
  path: string,
  step: StepNode,
  index: RenderIndex,
): readonly Finding[] {
  const found: Finding[] = [];
  const seen = new Set<string>();
  for (const id of step.plainTakes) {
    const entry = index.items.get(id);
    if (entry === undefined) continue;
    if (entry.data['portable'] !== true) {
      found.push(
        finding(
          path,
          step.id,
          `plain take '${id}' is not a portable item`,
          GATE,
        ),
      );
    }
    if (!step.refs.items.includes(id)) {
      found.push(
        finding(
          path,
          step.id,
          `plain take '${id}' is not refed in this step's 'refs.items'`,
          GATE,
        ),
      );
    }
    if (seen.has(id)) {
      found.push(
        finding(path, step.id, `plain take '${id}' repeats in this step`, GATE),
      );
    }
    seen.add(id);
  }
  return found;
}

function outlineWarnings(
  path: string,
  id: string,
  outline: string,
  kind: string,
  limit: number,
): readonly Finding[] {
  return outline.length > limit
    ? [
        finding(
          path,
          id,
          `${kind} outline is ${outline.length} characters (over ${limit})`,
          GATE,
          'warning',
        ),
      ]
    : [];
}

function beatFindings(
  path: string,
  quest: QuestNode,
  steps: readonly StepNode[],
): readonly Finding[] {
  const found: Finding[] = [];
  const hasNoMidpoint = steps.every(
    (step) => step.effectiveNarrativePoint !== 'midpoint',
  );
  if (hasNoMidpoint) {
    found.push(
      finding(
        path,
        quest.id,
        `quest '${quest.id}' never tags a 'midpoint' step`,
        GATE,
        'warning',
      ),
    );
  }
  const candidates = finalCandidates(quest.entries);
  const isPayoffMissing =
    candidates.length === 0 ||
    candidates.some((step) => step.effectiveNarrativePoint !== 'payoff');
  if (isPayoffMissing) {
    found.push(
      finding(
        path,
        quest.id,
        `quest '${quest.id}' final step is not tagged 'payoff'`,
        GATE,
        'warning',
      ),
    );
  }
  return found;
}

function outlineAndBeatFindings(
  path: string,
  quest: QuestNode,
): readonly Finding[] {
  const found: Finding[] = [
    ...outlineWarnings(path, quest.id, quest.outline, 'root', 240),
  ];
  const steps = stepsWithParents(quest).map(({ step }) => step);
  for (const step of steps) {
    found.push(...outlineWarnings(path, step.id, step.outline, 'step', 120));
  }
  for (const entry of quest.entries) {
    if (entry.kind !== 'group') continue;
    found.push(...outlineWarnings(path, entry.id, entry.outline, 'group', 120));
    for (const chain of entry.chains) {
      found.push(
        ...outlineWarnings(path, chain.id, chain.outline, 'chain', 120),
      );
    }
  }
  found.push(...beatFindings(path, quest, steps));
  return found;
}

// Gate-only completeness over one quests card's typed model. Primary homes
// and refed repeatables aggregate every quest in the card; repeatable and
// nowhere candidates are artefacts declared in this card's own area, while
// a primary double home counts artefacts from any declaring area. An
// authored empty quests list therefore takes the nowhere findings in full.
function cardFindings(
  card: ParsedCard,
  quests: readonly QuestNode[],
  index: RenderIndex,
  cards: ParsedCardSet,
  isDraft: boolean,
): readonly Finding[] {
  const path = card.path;
  const cardArea = areaOfCard(card);
  return [
    ...primaryFindings(
      path,
      cardArea,
      cards,
      index,
      primaryHomes(quests),
      isDraft,
    ),
    ...repeatableFindings(path, cardArea, cards, index, refedSlots(quests)),
    ...stepNoReferencesFindings(path, quests, isDraft),
    ...quests.flatMap((quest) =>
      stepsWithParents(quest).flatMap(({ step }) =>
        plainTakeFindings(path, step, index),
      ),
    ),
    ...quests.flatMap((quest) => outlineAndBeatFindings(path, quest)),
  ];
}

export function checkQuestContent(
  cards: ParsedCardSet,
  options: ValidationOptions = {},
): readonly Finding[] {
  const questCards = cards.cards.filter((card) => isQuestCard(card));
  const found: Finding[] = [
    ...rawTreeFindings(questCards),
    ...envelopeFindings(questCards),
    ...absentFindings(cards, questCards, options),
  ];
  if (questCards.length === 0) return found;
  const index = buildRenderIndex(assembleCatalogues(cards), cards);
  for (const card of questCards) {
    const status = statusOf(card);
    const model = walkQuestModel(
      card.data,
      index,
      card.path,
      areaOfCard(card),
      {
        resolveCompletesWith: true,
        checkFinalStepAppearance: true,
        status,
      },
    );
    const isDraft = status === 'draft';
    found.push(
      ...model.findings,
      ...cardFindings(card, model.quests, index, cards, isDraft),
    );
    for (const quest of model.quests) {
      found.push(
        ...questSequenceFindings(quest, index, card.path, status, cards),
      );
    }
  }
  return found;
}
