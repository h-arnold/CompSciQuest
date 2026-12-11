// Expansion pins for the quest-content gate over one facts walk
// (quests.md §9 as revised; severities are the proposed reading pending
// user decision): PIN 4 glue completeness (menu close before a typed
// successor, first-step movement account); PIN 5 auto-fire outline shadow;
// PIN 6 show-fallback shadow. PIN 2 prompt-quote fidelity lives in
// questQuotes.ts. Sites and predicates are pinned per matrix row QG-70,
// QG-71, QG-74 and QG-75; runtime topic selection is compared in form only
// and never replicated here.

import type { Finding } from '../contracts.ts';
import { asRecord, asText, finding, stringList } from './common.ts';
import { quoteFindings, tracedSteps } from './questQuotes.ts';
import type { FactsWalk } from '../render/facts.ts';
import { roomName, type RenderIndex } from '../render/index.ts';
import type { StepNode } from '../render/modelTypes.ts';
import { effectRecords } from '../render/producers.ts';

type WalkOf = FactsWalk;

// --- PIN 4: glue completeness ----------------------------------------------

const TYPED_VERBS: ReadonlySet<string> = new Set([
  'take',
  'examine',
  'read',
  'put',
  'use',
  'show',
  'unlock',
  'open',
  'close',
  'pull',
  'press',
  'ring',
  'type',
  'go',
  'north',
  'south',
  'east',
  'west',
  'up',
  'down',
  'enter',
  'leave',
  'move',
]);

const MOVEMENT_DIRECTIONS: ReadonlySet<string> = new Set([
  'north',
  'south',
  'east',
  'west',
  'up',
  'down',
  'northeast',
  'northwest',
  'southeast',
  'southwest',
]);

const MOVEMENT_VERBS: ReadonlySet<string> = new Set([
  'go',
  'enter',
  'arrive',
  'move',
  'head',
  'walk',
]);

function isMenuStep(step: StepNode): boolean {
  return step.refs.topics.length > 0 || step.refs.nodes.length > 0;
}

function firstWordToken(outline: string): string {
  return /[A-Za-z]+/u.exec(outline)?.[0]?.toLowerCase() ?? '';
}

function wordTokens(outline: string): ReadonlySet<string> {
  const tokens = new Set<string>();
  for (const match of outline.matchAll(/[A-Za-z]+/gu)) {
    const token = match[0]?.toLowerCase();
    if (token !== undefined) tokens.add(token);
  }
  return tokens;
}

// A typed-beginning step: no menu refs, and its outline opens with a pinned
// typed-command verb.
function isTypedBeginning(step: StepNode): boolean {
  return (
    step.refs.topics.length === 0 &&
    step.refs.nodes.length === 0 &&
    TYPED_VERBS.has(firstWordToken(step.outline))
  );
}

// The trace successor of a step (QG-70): the next step in the same chain, or
// — for a chain's last step or an ungrouped step — the single step of the
// next quest entry when that entry is one step. Sibling chains and following
// group entries are never successors.
function successorOf(walk: WalkOf, stepId: string): StepNode | undefined {
  const current = walk.ordered.find(({ step }) => step.id === stepId);
  if (current === undefined) return undefined;
  const { position } = current;
  const sameChain = walk.ordered.find(
    (other) =>
      other.position.entry === position.entry &&
      other.position.chain === position.chain &&
      other.position.step === position.step + 1,
  );
  const nextEntry = walk.ordered.find(
    (other) =>
      other.position.entry === position.entry + 1 &&
      other.position.chain === -1,
  );
  return sameChain === undefined ? nextEntry?.step : sameChain.step;
}

function menuCloseFindings(path: string, walk: WalkOf): readonly Finding[] {
  const found: Finding[] = [];
  for (const step of tracedSteps(walk)) {
    if (!isMenuStep(step)) continue;
    const successor = successorOf(walk, step.id);
    if (
      successor === undefined ||
      !isTypedBeginning(successor) ||
      /\b(?:bye|goodbye)\b/iu.test(step.outline)
    ) {
      continue;
    }
    found.push(
      finding(
        path,
        step.id,
        `menu step '${step.id}' is followed by typed step '${successor.id}' without a closing token in its outline`,
        'quest-content',
        'warning',
      ),
    );
  }
  return found;
}

// A movement account in the first outline (QG-71): a whole-word direction
// or movement verb, or another room's title (leading article stripped) as a
// substring. The first step's own effective room title never accounts.
function hasMovementAccount(index: RenderIndex, first: StepNode): boolean {
  const words = wordTokens(first.outline);
  for (const word of words) {
    if (MOVEMENT_DIRECTIONS.has(word) || MOVEMENT_VERBS.has(word)) return true;
  }
  const outline = first.outline.toLowerCase();
  for (const roomId of index.rooms.keys()) {
    if (roomId === first.effectiveRoom) continue;
    const title = roomName(index, roomId)
      .replace(/^(?:the|a|an)\s+/isu, '')
      .trim()
      .toLowerCase();
    if (title.length > 0 && outline.includes(title)) return true;
  }
  return false;
}

function firstStepFindings(
  index: RenderIndex,
  path: string,
  walk: WalkOf,
): readonly Finding[] {
  const first = walk.ordered[0]?.step;
  if (first === undefined || hasMovementAccount(index, first)) return [];
  return [
    finding(
      path,
      first.id,
      `first step '${first.id}' in room '${first.effectiveRoom}' has no movement account in its outline`,
      'quest-content',
      'warning',
    ),
  ];
}

function glueFindings(
  index: RenderIndex,
  path: string,
  walk: WalkOf,
): readonly Finding[] {
  return [
    ...menuCloseFindings(path, walk),
    ...firstStepFindings(index, path, walk),
  ];
}

// --- PIN 5 and PIN 6: shadows ----------------------------------------------

// Menu-choice wording (QG-74): a whole-word choose, choosing, pick or
// picking, or the substring "menu line", case-insensitively.
function hasMenuChoiceWording(outline: string): boolean {
  return (
    /\b(?:choose|choosing|pick|picking)\b/iu.test(outline) ||
    outline.toLowerCase().includes('menu line')
  );
}

function startQuizFindings(
  index: RenderIndex,
  path: string,
  walk: WalkOf,
): readonly Finding[] {
  const found: Finding[] = [];
  for (const step of tracedSteps(walk)) {
    if (!hasMenuChoiceWording(step.outline)) continue;
    for (const topicId of step.refs.topics) {
      const entry = index.topics.get(topicId);
      if (entry === undefined) continue;
      const effects = effectRecords(entry.data['effects']);
      for (const effect of effects) {
        if (asText(effect['kind']) !== 'start-quiz') continue;
        found.push(
          finding(
            path,
            step.id,
            `step '${step.id}' outlines a menu choice of topic '${topicId}' whose effects start quiz '${asText(effect['quizId'])}'`,
            'quest-content',
            'warning',
          ),
        );
      }
    }
  }
  return found;
}

// The name and alias words a refed item answers to in an outline (QG-75):
// canonical scoped alias objects carry their word under `name`; a plain
// string entry is the word itself.
function itemTerms(index: RenderIndex, itemId: string): readonly string[] {
  const entry = index.items.get(itemId);
  if (entry === undefined) return [];
  const terms: string[] = [];
  const name = asText(entry.data['name']);
  if (name.length > 0) terms.push(name);
  const aliases = entry.data['aliases'];
  if (Array.isArray(aliases)) {
    for (const alias of aliases) {
      const record = asRecord(alias);
      const term = typeof alias === 'string' ? alias : (record?.['name'] ?? '');
      if (typeof term === 'string' && term.length > 0) terms.push(term);
    }
  }
  return terms;
}

const OBJECT_MATCH_KINDS: ReadonlySet<string> = new Set([
  'ask',
  'tell',
  'askTell',
]);

// Show handling for one actor and item (QG-75): a topic bound to the actor
// whose match is `show` naming the item, or an ask, tell or askTell naming
// it as an object. A give match never counts, and actorless topics never
// count.
function hasShowHandling(
  index: RenderIndex,
  actorId: string,
  itemId: string,
): boolean {
  for (const entry of index.topics.values()) {
    if (asText(entry.data['actorId']) !== actorId) continue;
    const match = asRecord(entry.data['match']);
    if (match === undefined) continue;
    const kind = asText(match['kind']);
    if (kind === 'show' && stringList(match['itemIds']).includes(itemId)) {
      return true;
    }
    if (
      OBJECT_MATCH_KINDS.has(kind) &&
      stringList(match['objectIds']).includes(itemId)
    ) {
      return true;
    }
  }
  return false;
}

// The first default-form topic for an actor in card order (QG-75): askTell
// with empty objectIds. Runtime activation is not replicated; this is the
// static token the warning names.
function defaultTopicId(index: RenderIndex, actorId: string): string {
  for (const entry of index.topics.values()) {
    if (asText(entry.data['actorId']) !== actorId) continue;
    const match = asRecord(entry.data['match']);
    if (match === undefined) continue;
    if (
      asText(match['kind']) === 'askTell' &&
      stringList(match['objectIds']).length === 0
    ) {
      return entry.id;
    }
  }
  return 'no default topic';
}

function showFindingsForActor(
  index: RenderIndex,
  path: string,
  step: StepNode,
  actorId: string,
  shown: readonly string[],
): readonly Finding[] {
  const fallback = defaultTopicId(index, actorId);
  if (shown.length === 0) {
    const anyHandled = step.refs.items.some((itemId) =>
      hasShowHandling(index, actorId, itemId),
    );
    return anyHandled
      ? []
      : [
          finding(
            path,
            step.id,
            `step '${step.id}' shows an item to '${actorId}', who has no handling topic for any of ${step.refs.items
              .map((itemId) => `'${itemId}'`)
              .join(', ')}; the first default topic is '${fallback}'`,
            'quest-content',
            'warning',
          ),
        ];
  }
  return shown.flatMap((itemId): readonly Finding[] =>
    hasShowHandling(index, actorId, itemId)
      ? []
      : [
          finding(
            path,
            step.id,
            `step '${step.id}' shows item '${itemId}' to '${actorId}', who has no handling topic for it; the first default topic is '${fallback}'`,
            'quest-content',
            'warning',
          ),
        ],
  );
}

function showFallbackFindings(
  index: RenderIndex,
  path: string,
  walk: WalkOf,
): readonly Finding[] {
  const found: Finding[] = [];
  for (const step of tracedSteps(walk)) {
    if (
      !/\bshow\b/iu.test(step.outline) ||
      step.refs.actors.length === 0 ||
      step.refs.items.length === 0
    ) {
      continue;
    }
    const outline = step.outline.toLowerCase();
    const shown = step.refs.items.filter((itemId) =>
      itemTerms(index, itemId).some((term) =>
        outline.includes(term.toLowerCase()),
      ),
    );
    for (const actorId of step.refs.actors) {
      found.push(...showFindingsForActor(index, path, step, actorId, shown));
    }
  }
  return found;
}

function shadowFindings(
  index: RenderIndex,
  path: string,
  walk: WalkOf,
): readonly Finding[] {
  return [
    ...startQuizFindings(index, path, walk),
    ...showFallbackFindings(index, path, walk),
  ];
}

export function questPinFindings(
  index: RenderIndex,
  path: string,
  walk: WalkOf,
): readonly Finding[] {
  return [
    ...quoteFindings(index, path, walk),
    ...glueFindings(index, path, walk),
    ...shadowFindings(index, path, walk),
  ];
}
