// Pure GameEvent → transcript lines (application-and-ui.md §6.1). Internal-state
// events and `topic-suggested` are suppressed at render time; score-changed
// prints once only on a real gain, in friendly wording without a room ID.
// Labels come from the injected bundle.
// Room-description entity markers, on arrival and on a `look` re-read, are
// resolved here before the Markdown lexer runs; other message strings keep
// their authored text byte-for-byte.
import type { ContentBundle } from '../content/ContentBundle';
import { roomEntryLines } from '../core/RoomText';
import type { GameEvent } from '../core/events/GameEvent';

const AUTHOR_MARKER = /\$\{(npc|item):([^}]*)\}/gu;
const SENTENCE_END = /[.!?]\s+$/u;

function topicLabel(bundle: ContentBundle, topicId: string): string {
  return bundle.specTopics.getById(topicId)?.title ?? topicId;
}

function capitaliseFirst(text: string): string {
  const first = text[0];
  return first === undefined ? text : `${first.toUpperCase()}${text.slice(1)}`;
}

function visibleName(
  bundle: ContentBundle,
  kind: string,
  id: string,
): string | undefined {
  if (kind === 'npc') {
    const actor = bundle.actors.getById(id);
    const name = actor?.displayName ?? actor?.aliases[0]?.name;
    return name === undefined || name === '' ? undefined : name;
  }
  const name = bundle.items.getById(id)?.name;
  return name === undefined || name === '' ? undefined : name;
}

function resolveEntityMarkers(text: string, bundle: ContentBundle): string {
  return text.replaceAll(
    AUTHOR_MARKER,
    (marker: string, kind: string, id: string, offset: number): string => {
      const name = visibleName(bundle, kind, id);
      if (name === undefined) return marker;
      const isSentenceStart =
        offset === 0 || SENTENCE_END.test(text.slice(0, offset));
      const visible = isSentenceStart ? capitaliseFirst(name) : name;
      return `\${entity-${kind}:${visible}}`;
    },
  );
}

export function formatEvent(
  event: GameEvent,
  bundle: ContentBundle,
): readonly string[] {
  switch (event.type) {
    case 'message': {
      // The re-read carries the shared room-entry lines already joined; resolve
      // each line separately so the sentence-start rule applies to the
      // description line exactly as it does on arrival (§6.1). Prefer the
      // structured lines when present so internal newlines inside a description
      // line are preserved (look must match room-entered rendering).
      if (event.roomDescription === true) {
        const lines = event.lines ?? event.text.split('\n');
        return lines.map((line) => resolveEntityMarkers(line, bundle));
      }
      return [event.text];
    }
    // Render-time suppression: the event is still emitted and observed for
    // conversationPrompt bookkeeping, but it yields no transcript line; the
    // conversation menu derives its label separately.
    case 'topic-suggested': {
      return [];
    }
    case 'npc-spoke':
    case 'hint-shown': {
      return [event.text];
    }
    case 'answer-evaluated': {
      return [
        `${event.correct ? 'Correct.' : 'Incorrect.'} ${event.explanation}`,
      ];
    }
    case 'room-entered': {
      return roomEntryLines(event.room).map((line) =>
        resolveEntityMarkers(line, bundle),
      );
    }
    case 'question-asked': {
      return [
        event.prompt,
        ...event.options.map((option, index) => `${index + 1}. ${option}`),
      ];
    }
    case 'score-changed': {
      if (event.delta <= 0) return [];
      return [
        `You earned **${event.delta}** ${event.delta === 1 ? 'point' : 'points'}.`,
      ];
    }
    case 'topic-completed': {
      return [`Topic completed: **${topicLabel(bundle, event.topicId)}**.`];
    }
    case 'lives-changed': {
      return [`Lives: **${event.lives}**.`];
    }
    case 'game-over': {
      return [`Game over: ${event.reason}. Final score: ${event.finalScore}.`];
    }
    case 'game-won': {
      return [`You have won! Final score: ${event.finalScore}.`];
    }
    case 'puzzle-activated': {
      return [];
    }
    // Render-time suppression: topic-completed carries the friendly outcome.
    case 'puzzle-solved': {
      return [];
    }
    // Internal-state and bookkeeping events: panels carry state through
    // GameViewData (§7.2) rather than replaying the batch.
    case 'flag-changed':
    case 'item-moved':
    case 'actor-state-changed':
    case 'knowledge-gained':
    case 'node-entered':
    case 'node-exited':
    case 'scheduled':
    case 'quiz-started':
    case 'quiz-ended':
    case 'hazard-triggered':
    case 'conversation-started':
    case 'conversation-ended':
    case 'hint-penalty-applied': {
      return [];
    }
    default: {
      return ['An unrecognised event occurred.'];
    }
  }
}
