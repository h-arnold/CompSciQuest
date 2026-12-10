// Red tests for the duck view fields and the plain side-panel line (areas.md §3;
// application-and-ui.md §7.1/§7.2; architecture.md §6.3).
// The fake DOM only inspects text lines; it is not a browser (testing.md).
import { afterEach, describe, expect, it } from 'vitest';
import { ScorePanel } from '../../src/ui/ScorePanel';
import {
  conformingCardSet,
  loadGenerator,
  loadSchema,
  parsedCard,
  parsedSet,
} from '../fixtures/contentToolchain';
import { makeRuntimeState, makeStateDto } from '../fixtures/persistence';
import {
  installFakeDocument,
  type FakeElement,
  RecordingGame,
  restoreDocument,
} from '../fixtures/ui';
import {
  collectedFlag,
  duckBundle,
  duckViewData,
  DUCK_ITEM_ID,
  ducksLine,
  makeDuckGame,
  markedItem,
  START_ROOM_ID,
} from '../fixtures/ducks';

function renderedLines(panel: ScorePanel): string[] {
  const details = panel.element.querySelector('.score-panel-details');
  expect(details, 'the score panel must expose its detail lines').toBeTruthy();
  return Array.from(
    details?.children ?? [],
    (child) => child.textContent ?? '',
  );
}

function viewWith(
  collected: number | undefined,
  total: number | undefined,
): ReturnType<typeof duckViewData> {
  return duckViewData({
    ...(collected !== undefined && { ducksCollected: collected }),
    ...(total !== undefined && { ducksTotal: total }),
  });
}

afterEach(() => {
  restoreDocument();
});

describe('duck view data and score panel (application-and-ui.md §7.2)', () => {
  it('DUCK-52: getViewData exposes N from persisted flags and M from marked items', async () => {
    const bundle = duckBundle([
      markedItem(),
      markedItem({ id: 'item-duck-two', name: 'DAFFY' }),
    ]);
    const base = makeStateDto();
    const state = makeRuntimeState(
      makeStateDto({
        player: { ...base.player, inventory: [] },
        rooms: { [START_ROOM_ID]: { inventory: [] } },
        flags: { [collectedFlag(DUCK_ITEM_ID)]: true },
        progress: [],
        quizAttempts: {},
      }),
    );
    const harness = await makeDuckGame(bundle, state);

    const view = harness.game.getViewData();
    expect(view).toHaveProperty('ducksCollected', 1);
    expect(view).toHaveProperty('ducksTotal', 2);
  });

  it('DUCK-53: the fields are named ducksCollected and ducksTotal and always supplied', async () => {
    const harness = await makeDuckGame(duckBundle([markedItem()]));

    const view = harness.game.getViewData();
    expect(view).toHaveProperty('ducksCollected', 0);
    expect(view).toHaveProperty('ducksTotal', 1);

    installFakeDocument();
    const panel = new ScorePanel(
      new RecordingGame({ viewData: duckViewData() }),
    );
    panel.refresh();
    expect(
      renderedLines(panel).filter((line) => line.startsWith('Ducks collected')),
      'an absent value is treated as zero, so no line is rendered',
    ).toEqual([]);
  });

  it('DUCK-54: the panel renders exactly one plain Ducks collected line', () => {
    installFakeDocument();
    const game = new RecordingGame({ viewData: viewWith(2, 5) });
    const panel = new ScorePanel(game);

    panel.refresh();

    expect(
      renderedLines(panel).filter((line) => line === ducksLine(2, 5)),
      'exactly one plain line must show the supplied tally',
    ).toHaveLength(1);
    expect(game.viewDataCalls).toHaveLength(1);
  });

  it('DUCK-55: the duck-free generated bundle renders no ducks line', async () => {
    const harness = await makeDuckGame(duckBundle([]));
    expect(harness.game.getViewData()).toHaveProperty('ducksTotal', 0);

    installFakeDocument();
    const panel = new ScorePanel(
      new RecordingGame({ viewData: viewWith(0, 0) }),
    );
    panel.refresh();
    expect(
      renderedLines(panel).some((line) => line.includes('Ducks collected')),
      'no duck card is authored in this slice, so no line is shown',
    ).toBe(false);
  });

  it('DUCK-56: the line uses the plain sidebar channel with no Markdown', () => {
    installFakeDocument();
    const panel = new ScorePanel(
      new RecordingGame({ viewData: viewWith(1, 3) }),
    );

    panel.refresh();

    const line = renderedLines(panel).find((text) =>
      text.startsWith('Ducks collected'),
    );
    expect(line).toBe(ducksLine(1, 3));
    expect(line ?? '').not.toMatch(/\*|__|#|`/u);
    expect(
      (panel.element as unknown as FakeElement).innerHTMLWrites,
      'the panel must write text only, never HTML',
    ).toEqual([]);
  });

  it('DUCK-57: no panel computes a tally or decides a game rule', () => {
    installFakeDocument();
    const game = new RecordingGame({
      viewData: viewWith(7, 9),
    });
    const panel = new ScorePanel(game);

    panel.refresh();

    expect(
      renderedLines(panel),
      'the panel must present the supplied values, not recompute them',
    ).toContain(ducksLine(7, 9));
    expect(game.viewDataCalls).toHaveLength(1);
  });

  it('DUCK-58: generated NPC and room prose never mentions the panel or tally', async () => {
    const { parseCardSet } = await loadSchema();
    const parsed = parseCardSet(conformingCardSet());
    expect(parsed.findings).toEqual([]);
    const { generateContent } = await loadGenerator();
    const generated = generateContent(
      parsedSet(
        ...Object.entries(parsed.parsed).map(([path, data]) =>
          parsedCard(path, data),
        ),
      ),
    );
    const allText = generated.files.map((file) => file.text).join('\n');

    expect(allText.toLowerCase()).not.toContain('ducks collected');
    expect(allText).not.toContain(ducksLine(0, 0));
    expect(allText).not.toContain('ducksTotal');
  });

  it('DUCK-59: injected fixtures only; the generated-bundle tally expects M = 0', async () => {
    expect(
      DUCK_ITEM_ID,
      'tests must use a synthetic ID, never item-duck-clive',
    ).toBe('item-duck-test');
    const harness = await makeDuckGame(duckBundle([]));
    expect(harness.game.getViewData()).toHaveProperty('ducksTotal', 0);

    const synthetic = await makeDuckGame(
      duckBundle([markedItem({ id: 'item-duck-fixture-only' })]),
    );
    expect(synthetic.game.getViewData()).toHaveProperty('ducksTotal', 1);
  });
});
