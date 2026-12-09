// UK-20..UK-31: unlock-handler refusals, preserved gates, the compatibility
// path and the no-throw paths (application-and-ui.md §5.1/§5.2/§5.3). Every
// collaborator is injected: deterministic in-memory bundle and state, the
// canonical registered unlock handler and directly inspected effects. Rows use
// the canonical `UnlockKey` shape declared on ItemDefinition; only the empty-row
// survival case widens to `EmptyUnlockKeyRow`. No authored YAML, real storage,
// wall clock, Math.random, network or production file is used.
import { describe, expect, it } from 'vitest';
import type { ItemDefinition } from '../../src/content/ItemDefinition';
import type { Effect } from '../../src/core/effects/Effect';
import type { GameState } from '../../src/core/GameState';
import { loadVerbTable } from '../fixtures/parser';
import { FakeRandom, loadEffectApplier } from '../fixtures/persistence';
import {
  flagEffectsOf,
  fixtureItem,
  handleCommand,
  itemsBundle,
  messageTextsOf,
  sceneState,
  UK_KEY_A_ID,
  UK_KEY_A_NAME,
  UK_KEY_B_ID,
  UK_KEY_B_NAME,
  UK_KEY_C_ID,
  UK_KEY_C_NAME,
  UK_ROOM_ID,
  UK_TARGET_ID,
  UK_TARGET_NAME,
  UK_UNLOCK_FLAG,
  unlockCommand,
  withUnlockKeys,
  type AuthoredUnlockKeyRow,
} from '../fixtures/unlockKeys';

const FALLBACK = 'You unlock it.';
const ROW_TEXT = 'The refused row speaks.';
const ROW_EFFECT_FLAG = 'uk-refused-row-effect';

// Full live-state snapshot: flags, inventory, item owners, progress rows,
// score, npcs (including topic uses), puzzles, hints, quiz, counters, schedule
// and status (the matrix's UK-22 list is a subset; conditionalItems.ts uses the
// same whole-state form).
function stateJson(state: GameState): string {
  return JSON.stringify(state);
}

interface UnlockScene {
  readonly rows?: readonly AuthoredUnlockKeyRow[];
  readonly targetExtra?: Record<string, unknown>;
  readonly inventory?: readonly string[];
  readonly roomInventory?: readonly string[];
  readonly flags?: Readonly<Record<string, boolean>>;
  readonly itemId?: string;
  readonly targetId?: string;
  readonly extraItems?: readonly ItemDefinition[];
}

interface UnlockResult {
  readonly effects: readonly Effect[];
  readonly state: GameState;
}

async function runUnlock(options: UnlockScene = {}): Promise<UnlockResult> {
  const table = await loadVerbTable();
  const target = withUnlockKeys(
    fixtureItem(UK_TARGET_ID, UK_TARGET_NAME, {
      portable: false,
      ...options.targetExtra,
    }),
    options.rows,
  );
  const bundle = itemsBundle([
    fixtureItem(UK_KEY_A_ID, UK_KEY_A_NAME),
    fixtureItem(UK_KEY_B_ID, UK_KEY_B_NAME),
    fixtureItem(UK_KEY_C_ID, UK_KEY_C_NAME),
    ...(options.extraItems ?? []),
    target,
  ]);
  const state = sceneState({
    inventory: options.inventory ?? [UK_KEY_A_ID],
    roomInventory: options.roomInventory ?? [UK_TARGET_ID],
    ...(options.flags !== undefined && { flags: options.flags }),
  });
  const effects = await handleCommand(
    table,
    unlockCommand(
      options.itemId ?? UK_KEY_A_ID,
      options.targetId ?? UK_TARGET_ID,
    ),
    state,
    bundle,
  );
  return { effects, state };
}

async function applyAll(
  state: GameState,
  effects: readonly Effect[],
): Promise<void> {
  const applier = await loadEffectApplier(state, {
    random: new FakeRandom([0]),
  });
  for (const effect of effects) applier.apply(effect);
}

function refusalRows(): readonly AuthoredUnlockKeyRow[] {
  return [
    {
      itemId: UK_KEY_A_ID,
      text: ROW_TEXT,
      effects: [{ kind: 'set-flag', flag: ROW_EFFECT_FLAG, value: true }],
    },
    { itemId: UK_KEY_B_ID },
  ];
}

// One refusal scene: a carried key that matches no row, or an explicit empty
// list. Both must change nothing.
function refusalCases(): readonly {
  readonly label: string;
  readonly scene: UnlockScene;
}[] {
  return [
    {
      label: 'wrong carried key',
      scene: {
        rows: refusalRows(),
        inventory: [UK_KEY_C_ID],
        itemId: UK_KEY_C_ID,
      },
    },
    {
      label: 'empty declared list',
      scene: { rows: [], inventory: [UK_KEY_A_ID] },
    },
  ];
}

const INTERNAL_IDS = [
  UK_TARGET_ID,
  UK_KEY_A_ID,
  UK_KEY_B_ID,
  UK_KEY_C_ID,
  UK_ROOM_ID,
  UK_UNLOCK_FLAG,
] as const;

function wrongKeyProblems(lines: readonly string[]): string[] {
  const problems: string[] = [];
  if (lines.length !== 1) problems.push(`wrong key: ${lines.length} lines`);
  const line = lines.join(' ').toLowerCase();
  const names = [UK_KEY_A_NAME, UK_KEY_B_NAME].map((name) =>
    name.toLowerCase(),
  );
  if (names.every((name) => !line.includes(name))) {
    problems.push(`wrong key: no declared key named in '${line}'`);
  }
  if (line.includes(UK_KEY_C_NAME.toLowerCase())) {
    problems.push(`wrong key: the rejected key is named in '${line}'`);
  }
  return problems;
}

function emptyListProblems(lines: readonly string[]): string[] {
  const problems: string[] = [];
  if (lines.length !== 1) problems.push(`empty list: ${lines.length} lines`);
  if (!/no lock/iu.test(lines.join(' '))) {
    problems.push(`empty list: no no-lock meaning in '${lines.join(' ')}'`);
  }
  return problems;
}

function leakProblems(line: string): string[] {
  const problems: string[] = [];
  if (/unlocked:|container-|door-/u.test(line)) {
    problems.push(`flag name leaked in '${line}'`);
  }
  for (const id of INTERNAL_IDS) {
    if (line.includes(id)) problems.push(`internal ID '${id}' in '${line}'`);
  }
  if (/You unlock it\./u.test(line)) {
    problems.push(`generic success leaked in '${line}'`);
  }
  return problems;
}

// Every non-message kind of the pinned Effect union: a refusal may speak one
// message but must not mutate or stage anything.
const STATE_EFFECT_KINDS = new Set<string>([
  'set-flag',
  'change-lives',
  'complete-topic',
  'grant-item',
  'remove-item',
  'transfer-item',
  'move-player',
  'set-actor-state',
  'learn-topic',
  'enter-node',
  'exit-node',
  'set-puzzle-active',
  'set-puzzle-solved',
  'schedule',
  'start-quiz',
  'show-hint',
  'ask-question',
  'evaluate-answer',
  'end-quiz',
  'announce-hazard',
]);

describe('unlock-key refusals and preserved gates (UK-20..UK-31, application-and-ui.md §5.2)', () => {
  it('UK-20: a wrong carried key names the declared keys, sets no flag and keeps the key', async () => {
    const { effects, state } = await runUnlock({
      rows: refusalRows(),
      inventory: [UK_KEY_C_ID],
      itemId: UK_KEY_C_ID,
    });

    const messages = messageTextsOf(effects);
    expect(messages).toHaveLength(1);
    const line = (messages[0] ?? '').toLowerCase();
    expect(
      line.includes(UK_KEY_A_NAME.toLowerCase()) ||
        line.includes(UK_KEY_B_NAME.toLowerCase()),
      `the line must name a declared key: '${line}'`,
    ).toBe(true);
    expect(flagEffectsOf(effects), 'no flag and no row effects').toEqual([]);
    await applyAll(state, effects);
    expect(state.player.inventory).toContain(UK_KEY_C_ID);
  });

  it('UK-21: an explicit empty list says the target has no lock to turn and sets nothing', async () => {
    const { effects } = await runUnlock({ rows: [] });

    const messages = messageTextsOf(effects);
    expect(messages).toHaveLength(1);
    expect(messages[0] ?? '').toMatch(/no lock/iu);
    expect(flagEffectsOf(effects)).toEqual([]);
  });

  it('UK-22: both refusals leave the full state snapshot unchanged and emit no state event', async () => {
    const problems: string[] = [];
    for (const { label, scene } of refusalCases()) {
      const { effects, state } = await runUnlock(scene);
      const before = stateJson(state);
      const banned = effects.filter((effect) =>
        STATE_EFFECT_KINDS.has(effect.kind),
      );
      if (banned.length > 0) {
        problems.push(
          `${label}: emitted ${banned.map((effect) => effect.kind).join(', ')}`,
        );
      }
      await applyAll(state, effects);
      if (stateJson(state) !== before) {
        problems.push(`${label}: state snapshot changed`);
      }
      const texts = messageTextsOf(effects);
      if (texts.some((text) => text.includes(ROW_TEXT))) {
        problems.push(`${label}: the refused row text reached the output`);
      }
    }
    expect(problems).toEqual([]);
  });

  it('UK-23: refusal lines name declared keys through the display helper and leak no flag or ID', async () => {
    const wrongResult = await runUnlock({
      rows: refusalRows(),
      inventory: [UK_KEY_C_ID],
      itemId: UK_KEY_C_ID,
    });
    const emptyResult = await runUnlock({ rows: [] });
    const wrong = messageTextsOf(wrongResult.effects);
    const empty = messageTextsOf(emptyResult.effects);

    expect([
      ...wrongKeyProblems(wrong),
      ...emptyListProblems(empty),
      ...[...wrong, ...empty].flatMap((line) => leakProblems(line)),
    ]).toEqual([]);
  });

  it('UK-24: an already-unlocked target wins over the unlockKeys refusal and writes nothing', async () => {
    const { effects, state } = await runUnlock({
      rows: refusalRows(),
      inventory: [UK_KEY_C_ID],
      itemId: UK_KEY_C_ID,
      flags: { [UK_UNLOCK_FLAG]: true },
    });

    const before = stateJson(state);
    expect(messageTextsOf(effects)).toEqual(['It is already unlocked.']);
    expect(messageTextsOf(effects)).not.toContain(ROW_TEXT);
    expect(flagEffectsOf(effects)).toEqual([]);
    await applyAll(state, effects);
    expect(stateJson(state)).toBe(before);
  });

  it('UK-25: an uncarried key keeps the key-carried line and consults no row', async () => {
    const { effects } = await runUnlock({
      rows: refusalRows(),
      inventory: [],
      roomInventory: [UK_TARGET_ID, UK_KEY_A_ID],
    });

    const messages = messageTextsOf(effects);
    expect(messages).toHaveLength(1);
    expect(messages[0] ?? '').toContain(UK_KEY_A_NAME);
    expect(messages[0] ?? '').toContain(UK_TARGET_NAME);
    expect(flagEffectsOf(effects)).toEqual([]);
    expect(messages.join(' ')).not.toContain(ROW_TEXT);
  });

  it('UK-26: an invisible target keeps the fixed visibility line and changes nothing', async () => {
    const { effects, state } = await runUnlock({
      rows: refusalRows(),
      roomInventory: [],
    });

    expect(messageTextsOf(effects)).toEqual(['You cannot see that here.']);
    expect(flagEffectsOf(effects)).toEqual([]);
    expect(state.flags[UK_UNLOCK_FLAG]).toBeUndefined();
  });

  it('UK-27: the portability nudge comes first and consults no row', async () => {
    const fixtureId = 'item-fixture-bolted-dial';
    const fixtureName = 'Bolted dial';
    const { effects } = await runUnlock({
      rows: refusalRows(),
      extraItems: [
        fixtureItem(fixtureId, fixtureName, { portable: false }),
        fixtureItem('item-fixture-pocket-lock', 'Pocket lock'),
      ],
      targetExtra: { portable: true },
      inventory: [fixtureId],
      itemId: fixtureId,
      targetId: 'item-fixture-pocket-lock',
    });

    const messages = messageTextsOf(effects);
    expect(messages).toHaveLength(1);
    expect(messages[0] ?? '').toMatch(/stays in place/iu);
    expect(messages[0] ?? '').toMatch(/instead/iu);
    expect(messages[0] ?? '').toContain(fixtureName);
    expect(messages[0] ?? '').toContain('Pocket lock');
    expect(flagEffectsOf(effects)).toEqual([]);
  });

  it('UK-28: a target with no unlockKeys keeps the generic success path', async () => {
    const authored = await runUnlock({
      targetExtra: { unlockText: 'The cabinet opens.' },
    });
    expect(messageTextsOf(authored.effects)).toEqual(['The cabinet opens.']);
    expect(flagEffectsOf(authored.effects)).toEqual([
      { flag: UK_UNLOCK_FLAG, value: true },
    ]);

    const plain = await runUnlock();
    expect(messageTextsOf(plain.effects)).toEqual([FALLBACK]);
    expect(flagEffectsOf(plain.effects)).toEqual([
      { flag: UK_UNLOCK_FLAG, value: true },
    ]);
  });

  it('UK-29: an undeclared carried item ID does not throw and falls back to the raw ID', async () => {
    const rawId = 'item-fixture-undeclared';
    const { effects, state } = await runUnlock({ itemId: rawId });
    const before = stateJson(state);
    await applyAll(state, effects);

    const messages = messageTextsOf(effects);
    expect(messages).toHaveLength(1);
    expect(messages[0] ?? '').toContain(rawId);
    expect(flagEffectsOf(effects)).toEqual([]);
    expect(stateJson(state)).toBe(before);
  });

  it('UK-30: an undeclared target ID does not throw and answers a friendly refusal', async () => {
    const { effects, state } = await runUnlock({
      targetId: 'item-fixture-nowhere',
    });
    const before = stateJson(state);
    await applyAll(state, effects);

    expect(messageTextsOf(effects)).toEqual(['You cannot see that here.']);
    expect(flagEffectsOf(effects)).toEqual([]);
    expect(stateJson(state)).toBe(before);
  });

  it('UK-31: an empty ID and an empty row do not throw and set no flag', async () => {
    const cases = [
      { label: 'empty item ID', scene: { itemId: '' } },
      {
        label: 'empty unlockKeys row',
        scene: { rows: [{}], inventory: [UK_KEY_A_ID] },
      },
    ] as const;
    const problems: string[] = [];
    for (const entry of cases) {
      try {
        const { effects } = await runUnlock(entry.scene);
        const flags = flagEffectsOf(effects);
        if (flags.length > 0) {
          problems.push(
            `${entry.label}: set ${flags.map((f) => f.flag).join(', ')}`,
          );
        }
        const nonMessage = effects.filter(
          (effect) => effect.kind !== 'message',
        );
        if (nonMessage.length > 0) {
          problems.push(
            `${entry.label}: emitted ${nonMessage.map((effect) => effect.kind).join(', ')}`,
          );
        }
      } catch (error: unknown) {
        problems.push(`${entry.label}: threw ${String(error)}`);
      }
    }
    expect(problems).toEqual([]);
  });
});
