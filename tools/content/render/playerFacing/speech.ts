// Player-facing speech (quests.md §8 `Player-facing mode`, item 3). The menu
// is node topics first in declared order, then standing topics in authored
// order; a topic already printed in the scene, a topic with no prompt and a
// topic with no responses print no block at all.

import { asObjectArray, asText } from '../../gates/common.ts';
import { replyLeadIn } from '../artefacts/actors-topics.ts';
import { atomsAfter, type Atom, type FactsWalk } from '../facts.ts';
import type { IndexEntry, RenderIndex } from '../index.ts';
import { blockLabel, wrapLabelledLeadIn } from '../markdown.ts';
import type { StepNode } from '../modelTypes.ts';
import {
  stepFactSources,
  targetedRows,
  topicChanges,
  type FactSource,
} from '../producers.ts';
import { topicAttribution, type TopicAttribution } from '../topics.ts';
import { messageTexts, setStateEffects } from './effects.ts';
import {
  actorStateBlock,
  advanceRoomProse,
  rawProseLines,
  resolvedTextLines,
  visibleName,
  type RoomTracker,
} from './text.ts';

// The actor menu in runtime order. A node's embedded topics keep their declared
// order; a topic ID that the catalogue does not carry is ignored.
export function menuTopicIds(
  step: StepNode,
  index: RenderIndex,
): readonly string[] {
  const ids: string[] = [];
  for (const nodeId of step.refs.nodes) {
    const node = index.nodes.get(nodeId);
    if (node === undefined) continue;
    const embedded = asObjectArray(node.data['topics']);
    for (const topic of embedded) {
      const id = asText(topic['id']);
      if (id.length > 0) ids.push(id);
    }
  }
  ids.push(...step.refs.topics);
  return ids;
}

// A topic prints only when the catalogue carries it with an authored prompt and
// at least one response. The block printer and the state claim share this
// predicate, so a topic that prints nothing never claims a state.
interface PrintingTopic {
  readonly entry: IndexEntry;
  readonly attribution: TopicAttribution;
}

function printingTopic(
  index: RenderIndex,
  topicId: string,
): PrintingTopic | undefined {
  const entry = index.topics.get(topicId);
  if (entry === undefined) return undefined;
  const attribution = topicAttribution(entry.data);
  return attribution.prompt.length === 0 || attribution.replies.length === 0
    ? undefined
    : { entry, attribution };
}

// The state IDs an effect list sets, derived from the one set-actor-state
// reader.
function stateIdsOf(effects: unknown): readonly string[] {
  return setStateEffects(effects).map((effect) => effect.stateId);
}

// The states a credited command row or a printing topic sets in this step, so
// the opening block does not print them early.
export function setStateIds(
  step: StepNode,
  index: RenderIndex,
  walk: FactsWalk,
): ReadonlySet<string> {
  const ids = new Set<string>();
  for (const row of targetedRows(index)) {
    if (walk.rowCredits.get(row.key) !== step.id) continue;
    const rowStates = stateIdsOf(row.row['effects']);
    for (const id of rowStates) ids.add(id);
  }
  const topicIds = menuTopicIds(step, index);
  for (const topicId of topicIds) {
    const topic = printingTopic(index, topicId);
    if (topic === undefined) continue;
    const topicStates = stateIdsOf(topic.entry.data['effects']);
    for (const id of topicStates) ids.add(id);
  }
  return ids;
}

// The renderer's action lead-in: the prompt sits in one pair of parentheses,
// and an already parenthesised prompt keeps its own pair.
function actionProse(prompt: string): string {
  return prompt.startsWith('(') && prompt.endsWith(')')
    ? prompt
    : `(${prompt})`;
}

function topicBlockLines(
  topicId: string,
  step: StepNode,
  index: RenderIndex,
  sources: readonly FactSource[],
  tracker: RoomTracker,
  atoms: ReadonlyMap<string, Atom>,
): readonly string[] {
  const topic = printingTopic(index, topicId);
  if (topic === undefined) return [];
  const { entry, attribution } = topic;
  const lines: string[] = [];
  const speakerId = asText(entry.data['actorId']);
  const speaker =
    speakerId.length === 0
      ? undefined
      : visibleName(index, 'actors', speakerId);
  if (speaker !== undefined) lines.push('', blockLabel(speaker));
  lines.push(
    '',
    ...wrapLabelledLeadIn('Action', actionProse(attribution.prompt)),
    '',
    `\`choose "${attribution.prompt}"\``,
  );
  const source = sources.find(
    (candidate) => candidate.kind === 'topic' && candidate.id === topicId,
  );
  // A refed topic's source carries its changes. A topic reached only through a
  // node is not in step.refs.topics, so its card effects supply the same
  // changes.
  const changes =
    source === undefined ? topicChanges(topicId, index) : source.changes;
  lines.push(
    ...advanceRoomProse(
      index,
      step.effectiveRoom,
      tracker,
      atomsAfter(tracker.atoms, changes),
    ),
  );
  const messages = messageTexts(entry.data['effects']);
  for (const reply of attribution.replies) {
    lines.push('', replyLeadIn(attribution, reply));
    const text = resolvedTextLines(index, reply.value, atoms);
    if (text.length > 0) lines.push('', ...text);
    for (const message of messages) {
      lines.push('', ...rawProseLines(index, message));
    }
  }
  const states = setStateEffects(entry.data['effects']);
  for (const effect of states) {
    const block = actorStateBlock(index, effect.actorId, effect.stateId);
    if (block.length > 0) lines.push('', ...block);
  }
  return lines;
}

export function speechLines(
  step: StepNode,
  index: RenderIndex,
  walk: FactsWalk,
  tracker: RoomTracker,
  atoms: ReadonlyMap<string, Atom>,
): readonly string[] {
  const lines: string[] = [];
  const printed = new Set<string>();
  const sources = stepFactSources(step, index, walk.rowCredits);
  const topicIds = menuTopicIds(step, index);
  for (const topicId of topicIds) {
    if (printed.has(topicId)) continue;
    const block = topicBlockLines(
      topicId,
      step,
      index,
      sources,
      tracker,
      atoms,
    );
    if (block.length === 0) continue;
    printed.add(topicId);
    lines.push(...block);
  }
  return lines;
}
