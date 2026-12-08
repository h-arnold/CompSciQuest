// C7 authoring-time topic-overlap gate. It compares an actor's topics that can
// receive the same input and reports every pair whose isActive conditions
// cannot be proved mutually exclusive. The check is deliberately conservative:
// anything it cannot prove stays a finding. The exclusivity reasoner lives in
// src/core/rules/ConditionEntailment.ts so variant shadowing reuses it.

import type { Finding, ParsedCardSet } from '../contracts.ts';
import { isExclusive } from '../../../src/core/rules/ConditionEntailment.ts';
import {
  asRecord,
  asText,
  collection,
  finding,
  stringList,
  type CardEntry,
} from './common.ts';

type DataRecord = Readonly<Record<string, unknown>>;

const ALWAYS_TRUE: DataRecord = { kind: 'all', of: [] };
const ASK_TELL_KINDS: ReadonlySet<string> = new Set(['ask', 'tell', 'askTell']);
const GIVE_SHOW_KINDS: ReadonlySet<string> = new Set(['give', 'show']);

interface TopicInfo {
  readonly entry: CardEntry;
  readonly id: string;
  readonly actorId: string;
  readonly kind: string;
  readonly match: DataRecord;
  readonly isActive: DataRecord;
}

function recordOf(value: unknown): DataRecord {
  return asRecord(value) ?? {};
}

function conditionOf(value: unknown): DataRecord {
  return asRecord(value) ?? ALWAYS_TRUE;
}

function itemIdsOf(topic: TopicInfo): readonly string[] {
  return stringList(topic.match['itemIds']);
}

function isFreeTextClass(topic: TopicInfo): boolean {
  return ASK_TELL_KINDS.has(topic.kind);
}

function isGiveShowClass(topic: TopicInfo): boolean {
  return GIVE_SHOW_KINDS.has(topic.kind) && itemIdsOf(topic).length > 0;
}

function isCandidate(topic: TopicInfo): boolean {
  // A catch-all ask/tell topic is the fallback, not a competing target.
  return ASK_TELL_KINDS.has(topic.kind)
    ? stringList(topic.match['objectIds']).length > 0
    : GIVE_SHOW_KINDS.has(topic.kind) && itemIdsOf(topic).length > 0;
}

function isTopicOverlap(left: TopicInfo, right: TopicInfo): boolean {
  const areBothFreeText = isFreeTextClass(left) && isFreeTextClass(right);
  // Cross-class pairs are out of scope: objectIds name spec topics, itemIds
  // name items.
  const areBothGiveShow = isGiveShowClass(left) && isGiveShowClass(right);
  const isGiveShowOverlap =
    left.kind === right.kind &&
    itemIdsOf(left).some((itemId) => itemIdsOf(right).includes(itemId));
  return areBothFreeText || (areBothGiveShow && isGiveShowOverlap);
}

function topicInfos(cards: ParsedCardSet): readonly TopicInfo[] {
  const topics: TopicInfo[] = [];
  for (const entry of collection(cards, 'conversationTopics')) {
    const actorId = asText(entry.data['actorId']);
    // C6 requires every authored topic to carry actorId. An unbound topic is
    // skipped rather than guessed onto an actor (no test depends on it).
    if (actorId.length === 0) continue;
    const match = recordOf(entry.data['match']);
    topics.push({
      entry,
      id: asText(entry.data['id']),
      actorId,
      kind: asText(match['kind']),
      match,
      isActive: conditionOf(entry.data['isActive']),
    });
  }
  return topics;
}

function nodeTopicIdLists(
  cards: ParsedCardSet,
): readonly (readonly string[])[] {
  return collection(cards, 'conversationNodes').map((node) =>
    stringList(node.data['topicIds']),
  );
}

function isNodeExempt(
  leftId: string,
  rightId: string,
  nodeLists: readonly (readonly string[])[],
): boolean {
  return nodeLists.some((ids) => ids.includes(leftId) && ids.includes(rightId));
}

// Node topics come first in node order, then the remaining actor topics in card
// declaration order (npcs.md §3: node topics before actor topics).
function declarationRank(
  topics: readonly TopicInfo[],
  nodeLists: readonly (readonly string[])[],
): ReadonlyMap<string, number> {
  const rank = new Map<string, number>();
  const assign = (id: string): void => {
    if (id.length > 0 && !rank.has(id)) rank.set(id, rank.size);
  };
  for (const ids of nodeLists) for (const id of ids) assign(id);
  for (const topic of topics) assign(topic.id);
  return rank;
}

function groupByActor(
  topics: readonly TopicInfo[],
): readonly (readonly TopicInfo[])[] {
  const groups: TopicInfo[][] = [];
  const indexByActor = new Map<string, number>();
  for (const topic of topics) {
    const index = indexByActor.get(topic.actorId);
    if (index === undefined) {
      indexByActor.set(topic.actorId, groups.length);
      groups.push([topic]);
    } else {
      groups[index]?.push(topic);
    }
  }
  return groups;
}

function earlierOf(
  left: TopicInfo,
  right: TopicInfo,
  rank: ReadonlyMap<string, number>,
): readonly [TopicInfo, TopicInfo] {
  const leftRank = rank.get(left.id) ?? Number.MAX_SAFE_INTEGER;
  const rightRank = rank.get(right.id) ?? Number.MAX_SAFE_INTEGER;
  return leftRank <= rightRank ? [left, right] : [right, left];
}

function pairFinding(
  left: TopicInfo,
  right: TopicInfo,
  nodeLists: readonly (readonly string[])[],
  rank: ReadonlyMap<string, number>,
): Finding | undefined {
  if (
    isNodeExempt(left.id, right.id, nodeLists) ||
    !isTopicOverlap(left, right) ||
    isExclusive(left.isActive, right.isActive)
  ) {
    return undefined;
  }
  const [earlier, later] = earlierOf(left, right, rank);
  return finding(
    earlier.entry.path,
    earlier.entry.entry,
    `conversation topics '${earlier.id}' and '${later.id}' overlap for actor '${earlier.actorId}'`,
    'npc-content',
  );
}

function groupFindings(
  group: readonly TopicInfo[],
  nodeLists: readonly (readonly string[])[],
  rank: ReadonlyMap<string, number>,
): readonly Finding[] {
  const findings: Finding[] = [];
  for (let first = 0; first < group.length; first += 1) {
    const left = group[first];
    if (left === undefined) continue;
    for (let second = first + 1; second < group.length; second += 1) {
      const right = group[second];
      if (right === undefined) continue;
      const findingOfPair = pairFinding(left, right, nodeLists, rank);
      if (findingOfPair !== undefined) findings.push(findingOfPair);
    }
  }
  return findings;
}

export function checkTopicOverlap(cards: ParsedCardSet): readonly Finding[] {
  const topics = topicInfos(cards).filter((topic) => isCandidate(topic));
  const nodeLists = nodeTopicIdLists(cards);
  const rank = declarationRank(topics, nodeLists);
  return groupByActor(topics).flatMap((group) =>
    groupFindings(group, nodeLists, rank),
  );
}
