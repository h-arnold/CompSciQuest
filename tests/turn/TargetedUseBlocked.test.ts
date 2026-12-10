// CO-1: a matched targetedUses row with unmet `requires` speaks the used
// item's resolved useText.blocked instead of silence (plan Open issues CO-1;
// application-and-ui.md §5.2). The bundle and state are in memory; no authored
// YAML, real storage, clock, Math.random, network or file system is used.
import { describe, expect, it } from 'vitest';
import type { ItemDefinition } from '../../src/content/ItemDefinition';
import { useInteraction } from '../../src/core/commands/InteractionRules';
import type { Effect } from '../../src/core/effects/Effect';
import { createEffectApplier } from '../../src/core/effects/EffectApplier';
import type { TurnContext } from '../../src/core/TurnContext';
import { scopedAliases } from '../fixtures/aliases';
import { makeTurnContext } from '../fixtures/parser';
import {
  catalogueOf,
  makeBundle,
  makeRuntimeState,
  makeStateDto,
} from '../fixtures/persistence';
import { stateSnapshot } from '../fixtures/targetedPuts';

const MATCH_ROOM = 'room-stub-start';
const TARGET_ID = 'item-poster';
const BLOCKED_TOOL_ID = 'item-gill-sans-font';
const BLANK_TOOL_ID = 'item-blank-tool';
const PLAIN_TOOL_ID = 'item-plain-tool';
const BLANK_BLOCKED_TEXT = ' '.repeat(3);
const GATE_FLAG = 'priya-chose-font';
const ROW_FLAG = 'poster-lettered';
const BLOCKED_TEXT = 'Not yet.';
const ROW_TEXT = 'The font letters the poster.';

const ROW_EFFECTS: readonly Effect[] = [
  { kind: 'set-flag', flag: ROW_FLAG, value: true },
  { kind: 'message', text: ROW_TEXT },
];

interface ToolOptions {
  readonly id: string;
  readonly name: string;
  readonly blocked?: string;
}

// A usable item carrying one targeted row on the poster. The row needs the
// gate flag, so an unset flag is the only reason the row is blocked.
function tool(options: ToolOptions): ItemDefinition {
  return {
    id: options.id,
    name: options.name,
    aliases: scopedAliases(options.id),
    portable: true,
    description: `A ${options.name}.`,
    initialRoom: MATCH_ROOM,
    ...(options.blocked !== undefined && {
      useText: { success: 'The font waits.', blocked: options.blocked },
    }),
    targetedUses: [
      {
        targetId: TARGET_ID,
        roomId: MATCH_ROOM,
        requires: [GATE_FLAG],
        effects: ROW_EFFECTS,
      },
    ],
  };
}

function context(flags: Readonly<Record<string, boolean>> = {}): TurnContext {
  const state = makeRuntimeState(
    makeStateDto({
      player: {
        position: {
          worldId: 'world-stub',
          areaId: 'area-stub',
          roomId: MATCH_ROOM,
        },
        inventory: [BLOCKED_TOOL_ID, BLANK_TOOL_ID, PLAIN_TOOL_ID],
        lives: 3,
      },
      flags: { ...flags },
    }),
  );
  const bundle = {
    ...makeBundle(),
    items: catalogueOf([
      tool({
        id: BLOCKED_TOOL_ID,
        name: 'gill sans font',
        blocked: BLOCKED_TEXT,
      }),
      tool({
        id: BLANK_TOOL_ID,
        name: 'blank tool',
        blocked: BLANK_BLOCKED_TEXT,
      }),
      tool({ id: PLAIN_TOOL_ID, name: 'plain tool' }),
      {
        id: TARGET_ID,
        name: 'poster',
        aliases: scopedAliases('poster'),
        portable: false,
        description: 'A poster.',
        initialRoom: MATCH_ROOM,
      },
    ]),
  };
  return makeTurnContext({ state, bundle, command: { kind: 'look' } });
}

function useTool(
  live: TurnContext,
  itemId: string,
): readonly Effect[] | undefined {
  return useInteraction({ kind: 'use', itemId, targetId: TARGET_ID }, live);
}

describe('CO-1 targeted-use blocked text', () => {
  it('CO-1: unmet requires speaks the used item useText.blocked and changes no state', () => {
    const live = context();
    const before = stateSnapshot(live.state);

    const effects = useTool(live, BLOCKED_TOOL_ID);

    expect(effects).toEqual([{ kind: 'message', text: BLOCKED_TEXT }]);
    expect(stateSnapshot(live.state)).toBe(before);

    // The blocked attempt must not mark the use as spoken: a fulfilled retry in
    // the same context still runs the row effects. The row flag is set as well,
    // so a repeat could not run merely because its set-flag would change state.
    const applier = createEffectApplier(live.state, {
      random: live.random,
      bundle: live.bundle,
    });
    applier.apply({ kind: 'set-flag', flag: GATE_FLAG, value: true });
    applier.apply({ kind: 'set-flag', flag: ROW_FLAG, value: true });

    expect(useTool(live, BLOCKED_TOOL_ID)).toEqual(ROW_EFFECTS);
  });

  it('CO-1: a blank useText.blocked stays silent', () => {
    const live = context();

    expect(useTool(live, BLANK_TOOL_ID)).toEqual([]);
  });

  it('CO-1: held requires run the row effects unchanged', () => {
    const live = context({ [GATE_FLAG]: true });

    expect(useTool(live, BLOCKED_TOOL_ID)).toEqual(ROW_EFFECTS);
  });

  it('CO-1: an item without useText.blocked keeps the existing silence', () => {
    const live = context();

    expect(useTool(live, PLAIN_TOOL_ID)).toEqual([]);
  });
});
