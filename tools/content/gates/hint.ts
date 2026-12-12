// hint-content gate: ladder, unlock keys, targets, non-revealing text and
// the zero-default penalty.

import type { Finding, ParsedCardSet } from '../contracts.ts';
import {
  asNumber,
  asObjectArray,
  asRecord,
  asText,
  collection,
  finding,
  idsOf,
  stringList,
  type CardEntry,
} from './common.ts';
import { authoredTopics } from './npc.ts';
import { declaredSceneryIds } from './scenery.ts';

const UNLOCK_PREFIXES: readonly string[] = [
  'failed-attempts:',
  'hints-shown:',
  'turns-since:',
];
const ANSWER_PATTERN = /the answer|answer is|correct option|correct answer/u;

function unlockCounterKeys(value: unknown): readonly string[] {
  const condition = asRecord(value);
  if (condition === undefined) return [];
  const kind = asText(condition['kind']);
  if (kind === 'counter-at-least') return [asText(condition['key'])];
  if (kind === 'any' || kind === 'all') {
    return asObjectArray(condition['of']).flatMap((child) =>
      unlockCounterKeys(child),
    );
  }
  return [];
}

// A level may quote a menu prompt verbatim; a double-quoted span equal in
// full (case-preserved) to a parenthesis-stripped authored prompt is replaced
// with `""` before the answer-pattern test, so prose outside the span is still
// tested and no pattern can form across the join.
function withoutQuotedPrompts(
  text: string,
  prompts: ReadonlySet<string>,
): string {
  return text.replaceAll(
    /"([^"]*)"/gu,
    (span: string, quoted: string): string =>
      prompts.has(quoted) ? '""' : span,
  );
}

function levelFindings(
  hint: CardEntry,
  levels: readonly Record<string, unknown>[],
  prompts: ReadonlySet<string>,
): readonly Finding[] {
  return levels.flatMap((level, index) => {
    const found: Finding[] = [];
    const number = asNumber(level['level']);
    if (!Number.isSafeInteger(number) || number !== index + 1) {
      found.push(
        finding(
          hint.path,
          hint.entry,
          `hint levels must ascend from 1 (level ${String(number)})`,
          'hint-content',
        ),
      );
    }
    const keys = unlockCounterKeys(level['unlock']);
    const invalidKey =
      keys.find((key) =>
        UNLOCK_PREFIXES.every(
          (prefix) => !key.startsWith(prefix) || key.length <= prefix.length,
        ),
      ) ?? (keys.length === 0 ? '' : undefined);
    if (invalidKey !== undefined) {
      found.push(
        finding(
          hint.path,
          hint.entry,
          `unlock key '${invalidKey}' is not an agreed counter key`,
          'hint-content',
        ),
      );
    }
    const text = withoutQuotedPrompts(asText(level['text']), prompts);
    if (ANSWER_PATTERN.test(text.toLowerCase())) {
      found.push(
        finding(
          hint.path,
          hint.entry,
          'a hint level must not reveal the answer',
          'hint-content',
        ),
      );
    }
    return found;
  });
}

function ladderFindings(
  hint: CardEntry,
  prompts: ReadonlySet<string>,
): readonly Finding[] {
  const levels = asObjectArray(hint.data['levels']);
  const count =
    levels.length < 2 || levels.length > 4
      ? [
          finding(
            hint.path,
            hint.entry,
            `expected 2–4 hint levels, found ${String(levels.length)}`,
            'hint-content',
          ),
        ]
      : [];
  return [...count, ...levelFindings(hint, levels, prompts)];
}

function targetFindings(
  hint: CardEntry,
  targets: ReadonlySet<string>,
): readonly Finding[] {
  const listed = stringList(hint.data['targets']);
  const missing =
    targets.size === 0 ? listed : listed.filter((id) => !targets.has(id));
  return missing.map((id) =>
    finding(
      hint.path,
      hint.entry,
      `hint target '${id}' does not exist`,
      'hint-content',
    ),
  );
}

function penaltyFindings(hint: CardEntry): readonly Finding[] {
  return asObjectArray(hint.data['levels']).flatMap((level) => {
    const penalty = level['scorePenalty'];
    if (penalty === undefined) return [];
    const value = asNumber(penalty);
    return value === 0 && Number.isSafeInteger(value)
      ? []
      : [
          finding(
            hint.path,
            hint.entry,
            'scorePenalty must default to zero',
            'hint-content',
          ),
        ];
  });
}

export function checkHint(cards: ParsedCardSet): readonly Finding[] {
  // Parenthesis stripping mirrors menuLabel() in src/application/Game.ts and
  // the blank-prompt check in topicPromptFindings() in gates/npc.ts.
  const prompts = new Set(
    authoredTopics(cards)
      .map((topic) =>
        asText(topic.data['prompt']).replaceAll(/[()]/gu, '').trim(),
      )
      .filter((prompt) => prompt.length > 0),
  );
  const targets = new Set([
    ...idsOf(collection(cards, 'puzzles')),
    ...idsOf(collection(cards, 'quizzes')),
    ...idsOf(collection(cards, 'topics')),
    ...idsOf(collection(cards, 'rooms')),
    // Card scenery is a fixture reference target too; the one scenery walk in
    // gates/scenery.ts keeps it out of the room ID set.
    ...declaredSceneryIds(cards),
  ]);
  return collection(cards, 'hintSequences').flatMap((hint) => [
    ...ladderFindings(hint, prompts),
    ...targetFindings(hint, targets),
    ...penaltyFindings(hint),
  ]);
}
