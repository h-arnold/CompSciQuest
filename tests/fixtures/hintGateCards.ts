// Deterministic conforming hint ladder for the hint-content gate cases.
// CT-GATE-08 controls and the P-05 per-level penalty permutations share this
// builder so the ladder is otherwise conforming (2 ascending levels, agreed
// unlock keys, a resolving target, clean text) and only the penalty rule can
// report. No file system is touched.
import {
  AREA_ID,
  HINTS_PATH,
  parsedCard,
  parsedSet,
  type ParsedCardSet,
} from './contentToolchain';

export interface ConformingHintOptions {
  readonly levelPenalties?: readonly unknown[];
  readonly sequencePenalty?: unknown;
}

function penaltyField(value: unknown): Readonly<Record<string, unknown>> {
  return value === undefined ? {} : { scorePenalty: value };
}

export function conformingHintSet(
  unlockKey: string,
  options: ConformingHintOptions = {},
): ParsedCardSet {
  return parsedSet(
    parsedCard(HINTS_PATH, {
      kind: 'hint',
      hintSequences: [
        {
          id: 'hint-sort-types',
          targets: ['puzzle-sort-types'],
          levels: [
            {
              level: 1,
              text: 'Look for the label on the first bin.',
              unlock: {
                kind: 'counter-at-least',
                key: unlockKey,
                value: 1,
              },
              ...penaltyField(options.levelPenalties?.[0]),
            },
            {
              level: 2,
              text: 'Match each sample to its type bin.',
              unlock: {
                kind: 'counter-at-least',
                key: 'failed-attempts:quiz-data-types',
                value: 2,
              },
              ...penaltyField(options.levelPenalties?.[1]),
            },
          ],
          ...penaltyField(options.sequencePenalty),
          cooldownTurns: 2,
        },
      ],
    }),
    parsedCard(`${AREA_ID}/puzzles.yaml`, {
      kind: 'puzzle',
      puzzles: [{ id: 'puzzle-sort-types' }],
    }),
  );
}
