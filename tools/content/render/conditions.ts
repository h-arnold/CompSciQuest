// Condition, effect and trigger humaniser for the quest renderer
// (quests.md §8, quests-renderer plan §5.8). Printer only: it evaluates
// nothing and adds no condition kind. IDs resolve to catalogue names where the
// index has them, with the ID always shown, and a kind outside the union
// degrades to the kind plus compact JSON rather than dropping silently.

import { asRecord, asText } from '../gates/common.ts';
import {
  roomName,
  specTopicName,
  type IndexEntry,
  type RenderIndex,
} from './index.ts';

function entryName(
  entry: IndexEntry | undefined,
  id: string,
  keys: readonly string[],
): string {
  if (entry === undefined) return id;
  for (const key of keys) {
    const value = asText(entry.data[key]);
    if (value.length > 0) return value;
  }
  return id;
}

// The name plus the ID, or just the ID when the catalogue has no distinct name.
function named(name: string, id: string): string {
  return name === id || name.length === 0 ? id : `${name} (${id})`;
}

// The item's bare display name, with no ID suffix, for a lead-in that already
// sits under the ID-bearing line it describes.
export function itemName(index: RenderIndex, id: string): string {
  return entryName(index.items.get(id), id, ['name']);
}

export function itemLabel(index: RenderIndex, id: string): string {
  return named(itemName(index, id), id);
}

function actorLabel(index: RenderIndex, id: string): string {
  return named(
    entryName(index.actors.get(id), id, ['displayName', 'name']),
    id,
  );
}

function topicLabel(index: RenderIndex, id: string): string {
  return named(entryName(index.topics.get(id), id, ['title', 'prompt']), id);
}

function puzzleLabel(index: RenderIndex, id: string): string {
  return named(entryName(index.puzzles.get(id), id, ['title', 'name']), id);
}

function quizLabel(index: RenderIndex, id: string): string {
  return named(entryName(index.quizzes.get(id), id, ['title', 'name']), id);
}

function nodeLabel(index: RenderIndex, id: string): string {
  return named(entryName(index.nodes.get(id), id, ['title']), id);
}

function roomLabel(index: RenderIndex, id: string): string {
  return named(roomName(index, id), id);
}

// The one reference label shared by topic menus, hint targets and quiz actors:
// every catalogue kind resolves to its name plus ID, or the bare ID when the
// index has no entry that differs from it. An actor state falls through to its
// ID: stateDesc is presentation prose owned by the actorStates artefact
// entry.
export function referenceLabel(index: RenderIndex, id: string): string {
  if (index.rooms.has(id)) return roomLabel(index, id);
  if (index.items.has(id)) return itemLabel(index, id);
  if (index.actors.has(id)) return actorLabel(index, id);
  if (index.topics.has(id)) return topicLabel(index, id);
  if (index.nodes.has(id)) return nodeLabel(index, id);
  if (index.puzzles.has(id)) return puzzleLabel(index, id);
  if (index.quizzes.has(id)) return quizLabel(index, id);
  if (index.specTopics.has(id)) return named(specTopicName(index, id), id);
  return id;
}

function compactJson(value: unknown): string {
  try {
    return JSON.stringify(value) ?? '';
  } catch {
    return '';
  }
}

function unknownKind(kind: string, value: unknown): string {
  const label = kind.length === 0 ? 'unknown' : kind;
  const json = compactJson(value);
  return json.length === 0 ? label : `${label} ${json}`;
}

function conditionList(
  index: RenderIndex,
  record: Readonly<Record<string, unknown>>,
): string {
  const of = record['of'];
  return Array.isArray(of)
    ? of.map((child) => conditionText(index, child)).join(', ')
    : '';
}

export function conditionText(index: RenderIndex, value: unknown): string {
  const record = asRecord(value);
  if (record === undefined) return 'unknown condition';
  const kind = asText(record['kind']);
  switch (kind) {
    case 'flag-set': {
      return `flag \`${asText(record['flag'])}\` set`;
    }
    case 'has-item': {
      return `holding ${itemLabel(index, asText(record['itemId']))}`;
    }
    case 'item-open': {
      return `open ${itemLabel(index, asText(record['itemId']))}`;
    }
    case 'item-unlocked': {
      return `unlocked ${itemLabel(index, asText(record['itemId']))}`;
    }
    case 'visited-room': {
      return `visited room ${roomLabel(index, asText(record['roomId']))}`;
    }
    case 'in-room': {
      return `in room ${roomLabel(index, asText(record['roomId']))}`;
    }
    case 'in-area': {
      return `in area ${asText(record['worldId'])}/${asText(record['areaId'])}`;
    }
    case 'topic-complete': {
      return `completed topic ${topicLabel(index, asText(record['topicId']))}`;
    }
    case 'npc-knows': {
      return `${actorLabel(index, asText(record['actorId']))} knows topic ${topicLabel(index, asText(record['topicId']))}`;
    }
    case 'actor-state': {
      return `${actorLabel(index, asText(record['actorId']))} in state ${asText(record['stateId'])}`;
    }
    case 'in-node': {
      return `${actorLabel(index, asText(record['actorId']))} in node ${nodeLabel(index, asText(record['nodeId']))}`;
    }
    case 'puzzle-solved': {
      return `solved ${puzzleLabel(index, asText(record['puzzleId']))}`;
    }
    case 'quiz-passed': {
      return `passed ${quizLabel(index, asText(record['quizId']))}`;
    }
    case 'counter-at-least': {
      return `counter \`${asText(record['key'])}\` at least ${String(record['value'] ?? 0)}`;
    }
    case 'all': {
      return `all(${conditionList(index, record)})`;
    }
    case 'any': {
      return `any(${conditionList(index, record)})`;
    }
    case 'not': {
      return `not(${conditionText(index, record['of'])})`;
    }
    default: {
      return unknownKind(kind, record);
    }
  }
}

// The `When:` bullet list for one variant condition: an `all` splits into
// one bullet per top-level child (a nested `all` flattens into its parent),
// while `any`, `not` and every other condition stay as a single bullet
// carrying the whole humanised condition.
export function conditionBullets(
  index: RenderIndex,
  value: unknown,
): readonly string[] {
  const record = asRecord(value);
  if (record !== undefined && asText(record['kind']) === 'all') {
    const of = record['of'];
    if (Array.isArray(of)) {
      return of.flatMap((child) => conditionBullets(index, child));
    }
  }
  return [`- ${conditionText(index, value)}`];
}

export function effectList(index: RenderIndex, value: unknown): string {
  const effects = Array.isArray(value) ? value : [];
  return effects.map((effect) => effectText(index, effect)).join('; ');
}

function optionsList(record: Readonly<Record<string, unknown>>): string {
  const options = record['options'];
  return Array.isArray(options) ? options.map(String).join(', ') : '';
}

export function effectText(index: RenderIndex, value: unknown): string {
  const record = asRecord(value);
  if (record === undefined) return 'unknown effect';
  const kind = asText(record['kind']);
  switch (kind) {
    case 'set-flag': {
      return record['value'] === false
        ? `clears flag \`${asText(record['flag'])}\``
        : `sets flag \`${asText(record['flag'])}\``;
    }
    case 'message': {
      return `message:\n  ${asText(record['text'])}`;
    }
    case 'change-lives': {
      return `changes lives by ${String(record['delta'] ?? 0)}: ${asText(record['reason'])}`;
    }
    case 'complete-topic': {
      return `completes topic ${topicLabel(index, asText(record['topicId']))}`;
    }
    case 'grant-item': {
      return `grants ${itemLabel(index, asText(record['itemId']))}`;
    }
    case 'remove-item': {
      return `removes ${itemLabel(index, asText(record['itemId']))}`;
    }
    case 'transfer-item': {
      return `transfers ${itemLabel(index, asText(record['itemId']))} from ${asText(record['fromOwnerId'])} to ${asText(record['toOwnerId'])}`;
    }
    case 'move-player': {
      return `moves the player to ${roomLabel(index, asText(record['roomId']))}: ${asText(record['reason'])}`;
    }
    case 'set-actor-state': {
      return `sets ${actorLabel(index, asText(record['actorId']))} to state ${asText(record['stateId'])}`;
    }
    case 'learn-topic': {
      return `${actorLabel(index, asText(record['actorId']))} learns topic ${topicLabel(index, asText(record['topicId']))}`;
    }
    case 'enter-node': {
      return `${actorLabel(index, asText(record['actorId']))} enters node ${nodeLabel(index, asText(record['nodeId']))}`;
    }
    case 'exit-node': {
      return `${actorLabel(index, asText(record['actorId']))} exits node`;
    }
    case 'set-puzzle-active': {
      return `sets ${puzzleLabel(index, asText(record['puzzleId']))} active`;
    }
    case 'set-puzzle-solved': {
      return `sets ${puzzleLabel(index, asText(record['puzzleId']))} solved`;
    }
    case 'schedule': {
      const event = asRecord(record['event']);
      const id = event === undefined ? '' : asText(event['id']);
      const eventKind = event === undefined ? '' : asText(event['kind']);
      const suffix = eventKind.length === 0 ? '' : ` (${eventKind})`;
      return `schedules ${id}${suffix}`;
    }
    case 'start-quiz': {
      return `starts ${quizLabel(index, asText(record['quizId']))} with ${actorLabel(index, asText(record['actorId']))}`;
    }
    case 'show-hint': {
      return `shows hint ${asText(record['hintId'])} level ${String(record['level'] ?? 0)}: ${asText(record['text'])}`;
    }
    case 'ask-question': {
      return `asks "${asText(record['prompt'])}" (${asText(record['quizId'])}/${asText(record['questionId'])}) options: ${optionsList(record)}`;
    }
    case 'evaluate-answer': {
      return `evaluates option ${String(record['option'] ?? 0)} as ${record['correct'] === true ? 'correct' : 'incorrect'}: ${asText(record['explanation'])}`;
    }
    case 'end-quiz': {
      return `ends ${quizLabel(index, asText(record['quizId']))}: ${record['passed'] === true ? 'passed' : 'failed'} (${asText(record['reason'])})`;
    }
    case 'announce-hazard': {
      const hazardId = asText(record['hazardId']);
      const hazardName = entryName(index.hazards.get(hazardId), hazardId, [
        'name',
        'title',
      ]);
      return `announces hazard ${named(hazardName, hazardId)}: ${asText(record['reason'])}`;
    }
    default: {
      return unknownKind(kind, record);
    }
  }
}

export function triggerText(index: RenderIndex, value: unknown): string {
  const record = asRecord(value);
  if (record === undefined) return 'unknown trigger';
  const kind = asText(record['kind']);
  switch (kind) {
    case 'on-room-enter': {
      return `entering ${roomLabel(index, asText(record['roomId']))}`;
    }
    case 'on-turn': {
      return 'every turn';
    }
    case 'on-verb': {
      return `on verb \`${asText(record['verb'])}\``;
    }
    case 'on-item-used': {
      return `using ${itemLabel(index, asText(record['itemId']))}`;
    }
    case 'on-event': {
      return `on event \`${asText(record['eventType'])}\``;
    }
    case 'on-schedule': {
      return `on scheduled event \`${asText(record['eventId'])}\``;
    }
    default: {
      return unknownKind(kind, record);
    }
  }
}
