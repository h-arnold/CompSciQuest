// YAML card shapes. The Zod schema guards the authoring envelope;
// cross-artifact meaning is owned by validate.ts and the nine gates, not by
// this file. The finding walks live in ./schema/findings.ts and the card set
// entry point in ./schema.ts.
import { z } from 'zod';

const KINDS = [
  'area',
  'npc',
  'quiz',
  'puzzle',
  'hazard',
  'hint',
  'quest',
  'spec-topics',
] as const;

const entryShape = z.object({ id: z.string() }).passthrough();
const entriesShape = z.array(entryShape).optional();
// A covered text field is a non-blank plain string or a strict block whose
// variants are tried in order before its required default
// (conditional-text.md §Content pipeline). Block blankness stays with the
// boot owner in VariantTextValidation, so `default` and variant `text` are
// plain strings here. A variant `when` need only be a mapping here: kind
// presence, stringness and known-ness are owned solely by conditionProblems
// in src/core/rules/ConditionValidation.ts at authoring and boot, while a
// non-mapping `when` stays a shape finding because the variant enumerator
// skips non-record conditions rather than reporting them.
const variantWhenShape = z.record(z.string(), z.unknown());
const variantEntryShape = z
  .object({ when: variantWhenShape, text: z.string() })
  .strict();
const variantBlockShape = z
  .object({
    default: z.string(),
    variants: z.array(variantEntryShape).nonempty(),
  })
  .strict();
const nonBlankTextShape = z
  .string()
  .refine((value) => value.trim().length > 0, {
    message: 'must be a non-blank string; omit the field when absent',
  });
const variantTextShape = z.union([nonBlankTextShape, variantBlockShape], {
  message: 'must be a string or a variant block object',
});
// One alias entry shape for every owner: a plain string or an object with a
// name and an optional scope shorthand. The adapter parses it once through
// parseAliasEntry, so no gate re-reads an authored form (plan §4.3).
const aliasScopeShape = z.union([z.string(), z.array(z.string())]);
const aliasEntryShape = z.union([
  z.string(),
  z.object({ name: z.string(), scope: aliasScopeShape.optional() }),
]);
const aliasesShape = z.array(aliasEntryShape).optional();
const useTextShape = z.object({
  success: variantTextShape,
  blocked: variantTextShape.optional(),
});
// The effect kind is deliberately left as a string. The shape keeps an
// out-of-union kind verbatim so the authoring gate can name it in a finding.
const targetedUseEffectShape = z.object({ kind: z.string() }).passthrough();
const targetedUseShape = z.object({
  targetId: z.string(),
  roomId: z.string(),
  requires: z.array(z.string()).optional(),
  effects: z.array(targetedUseEffectShape),
});
// The put row mirrors the use row: the effect shape stays shared so an
// out-of-union kind is kept verbatim for the authoring gate. Unsupported row
// keys are a validator rule, so no `.strict()` here (targeted-puts plan §2.7).
const targetedPutShape = z.object({
  itemId: z.string().optional(),
  roomId: z.string(),
  effects: z.array(targetedUseEffectShape).optional(),
  text: z.string().optional(),
  speaksItemText: z.boolean().optional(),
  speaksTargetText: z.boolean().optional(),
  destroysItem: z.boolean().optional(),
});
const itemShape = entryShape.extend({
  description: variantTextShape.optional(),
  refusalText: variantTextShape.optional(),
  useText: useTextShape.optional(),
  interactionText: useTextShape.optional(),
  unlockText: variantTextShape.optional(),
  aliases: aliasesShape,
  targetedUses: z.array(targetedUseShape).optional(),
  targetedPuts: z.array(targetedPutShape).optional(),
  // §5.1 lock fields: the fixture kind, its optional lock state and the key
  // list. `unlockedBy` holds non-empty key IDs; whether each names a declared
  // item, and every other cross-field meaning (lock fields need a fixture),
  // belongs to the content-ids gate in common.ts, not to this shape.
  fixture: z.enum(['door', 'container']).optional(),
  lockable: z.boolean().optional(),
  locked: z.boolean().optional(),
  unlockedBy: z.array(z.string().min(1)).optional(),
  // §5.1/§3.2: bare-unlock nudge, a plain string (not variant text) because it
  // is resolved at parse time. Any string passes here, including a blank one:
  // blankness and the `unlockedBy` scope belong to the content-ids gate.
  unlockNudge: z.string().optional(),
  // D3: only the literal `duck` marks an optional collectible; any other
  // value fails this shape (content-toolchain.md §2).
  collection: z.literal('duck').optional(),
});
const itemsShape = z.array(itemShape).optional();
// An actor may carry an optional runtime display form; a supplied non-string
// value fails this shape (content-toolchain.md §2).
const actorShape = entryShape.extend({
  displayName: z.string().optional(),
  aliases: aliasesShape,
});
const actorsShape = z.array(actorShape).optional();
// Authored exits may supply optional in-world denial prose and per-state
// location notes. Every other exit key stays permitted via passthrough.
const exitShape = z
  .object({
    blockedText: z.string().optional(),
    stateText: z.record(z.string(), z.string()).optional(),
  })
  .passthrough();
// Room scenery: the canonical entry carries `id`, scoped `aliases` and a
// conditional `description`. `name` is still read for the pre-migration card
// shape, and presence of an identity is owned by interactionShapeProblems.
const sceneryShape = z
  .object({
    id: z.string().optional(),
    name: z.string().optional(),
    aliases: aliasesShape,
    description: variantTextShape.optional(),
  })
  .passthrough();
const roomShape = entryShape.extend({
  description: variantTextShape.optional(),
  exits: z.array(exitShape).optional(),
  scenery: z.array(sceneryShape).optional(),
});
const roomsShape = z.array(roomShape).optional();
// The response strategy is deliberately an object with any string `kind`, not
// a closed enum: the renderer prints an unknown kind verbatim (QR-ATT-13), so
// an out-of-union kind stays reachable while a scalar or list `strategy` is a
// shape finding naming the topic entry (npcs.md §8, QR-ATT-17).
const strategyShape = z.object({ kind: z.string() }).passthrough().optional();
// A topic response element is a covered text field, so the same variant shape
// applies to each responses[] entry (plan §4.3, conditional-text.md
// §Content pipeline).
const conversationTopicShape = entryShape.extend({
  responses: z.array(variantTextShape).optional(),
  strategy: strategyShape,
});

// One envelope covers every kind; the kind-specific collections are optional
// because a card holds only the collections its kind owns.
export const cardShape = z
  .object({
    kind: z.enum(KINDS),
    areaId: z.string().optional(),
    status: z.enum(['draft', 'reviewed', 'approved']).optional(),
    topicIds: z.array(z.string()).optional(),
    definition: entryShape.optional(),
    worlds: entriesShape,
    rooms: roomsShape,
    items: itemsShape,
    actors: actorsShape,
    actorStates: entriesShape,
    conversationTopics: z.array(conversationTopicShape).optional(),
    conversationNodes: entriesShape,
    quizzes: entriesShape,
    questions: entriesShape,
    puzzles: entriesShape,
    hazards: entriesShape,
    hintSequences: entriesShape,
    quests: entriesShape,
    topics: entriesShape,
  })
  .passthrough();
