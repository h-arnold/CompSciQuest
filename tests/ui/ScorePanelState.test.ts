// Red tests for ENG11-SIDEBAR-STATE-01 (e2e/sidebar-state.spec.ts).
// The sidebar renders only the current progress state and reconciles the
// totals, showing only what the player sees. Canonical UI contract:
// docs/developer/application-and-ui.md §7.1 (ScorePanel in the sidebar aside)
// and §7.2 (ScorePanel reads GameViewData only and never computes scores).
import { afterEach, expect, it } from 'vitest';
import type {
  GameViewData,
  SpecTopicView,
} from '../../src/application/GameViewData';
import { ScorePanel } from '../../src/ui/ScorePanel';
import {
  installFakeDocument,
  makeViewData,
  RecordingGame,
  restoreDocument,
} from '../fixtures/ui';

const CURRENT_WORLD = 'Current World';
const CURRENT_AREA = 'Current Mill';
const OLD_WORLD = 'Old World';
const OLD_AREA = 'Old Quarry';
const EARLIER_WORLD = 'Earlier World';
const EARLIER_AREA = 'Earlier Shore';

const CURRENT_EARNED = 12;
const CURRENT_MAX = 19;
const CURRENT_VISITED = 2;
const CURRENT_ROOMS = 8;
const HEADLINE_SCORE = 41;
const HEADLINE_LIVES = 2;

const TOPIC_TITLE = 'Graph Search Methods';
const TOPIC_STATUS = 'in progress' as const;
const TOPIC_REFERENCE = 'PDF §4.2 page 17 / CURRENT-CITATION-SENTINEL';
const STALE_TOPIC_TITLE = 'Old Sorting Methods';
const STALE_TOPIC_REFERENCE = 'PDF §2.1 page 3 / OLD-CITATION-SENTINEL';

// One current area plus two previously visited areas. All values are injected
// through GameViewData; the panel must present them rather than recompute them.
function makeMultiAreaViewData(): GameViewData {
  return makeViewData({
    position: {
      worldId: 'world-current',
      areaId: 'area-current',
      roomId: 'room-current-1',
    },
    score: HEADLINE_SCORE,
    lives: HEADLINE_LIVES,
    areas: [
      {
        worldId: 'world-old',
        areaId: 'area-old',
        worldName: OLD_WORLD,
        areaName: OLD_AREA,
        earnedScore: 3,
        maxScore: 99,
        visitedRoomCount: 4,
        roomCount: 5,
        topics: [
          {
            id: 'topic-old',
            title: STALE_TOPIC_TITLE,
            specReference: STALE_TOPIC_REFERENCE,
            status: 'covered',
            complete: true,
          },
        ],
      },
      {
        worldId: 'world-earlier',
        areaId: 'area-earlier',
        worldName: EARLIER_WORLD,
        areaName: EARLIER_AREA,
        earnedScore: 6,
        maxScore: 40,
        visitedRoomCount: 7,
        roomCount: 9,
        topics: [],
      },
      {
        worldId: 'world-current',
        areaId: 'area-current',
        worldName: CURRENT_WORLD,
        areaName: CURRENT_AREA,
        earnedScore: CURRENT_EARNED,
        maxScore: CURRENT_MAX,
        visitedRoomCount: CURRENT_VISITED,
        roomCount: CURRENT_ROOMS,
        topics: [
          {
            id: 'topic-current',
            title: TOPIC_TITLE,
            specReference: TOPIC_REFERENCE,
            status: TOPIC_STATUS,
            complete: false,
          },
        ],
      },
    ],
  });
}

// Every visible line is a div inside the details wrapper, so the wrapper's
// children expose the rendered output without reaching into private state.
function renderedLines(panel: ScorePanel): string[] {
  const details = panel.element.querySelector('.score-panel-details');
  expect(details, 'the score panel must expose its detail lines').toBeTruthy();
  return Array.from(
    details?.children ?? [],
    (child) => child.textContent ?? '',
  );
}

afterEach(() => {
  restoreDocument();
});

it('W7C-17 (ENG11-SIDEBAR-STATE-01): renders exactly one area card — the one matching the current position', () => {
  installFakeDocument();
  const game = new RecordingGame({ viewData: makeMultiAreaViewData() });

  const panel = new ScorePanel(game);
  panel.refresh();

  // The panel now shows the true area name on a bold-labelled line rather
  // than a world-and-area card heading.
  const currentHeading = `Area: ${CURRENT_AREA}`;
  const lines = renderedLines(panel);

  expect(lines.filter((line) => line === currentHeading)).toEqual([
    currentHeading,
  ]);
  expect(lines).not.toContain(`Area: ${OLD_AREA}`);
  expect(lines).not.toContain(`Area: ${EARLIER_AREA}`);
  expect(panel.element.textContent ?? '').not.toContain(CURRENT_WORLD);
  expect(panel.element.textContent ?? '').not.toContain(OLD_WORLD);
  expect(panel.element.textContent ?? '').not.toContain(EARLIER_WORLD);
  expect(game.viewDataCalls).toHaveLength(1);
});

it('ENG11-SIDEBAR-STATE-01: reconciles the current card totals with the headline score and lives', () => {
  installFakeDocument();
  const game = new RecordingGame({ viewData: makeMultiAreaViewData() });

  const panel = new ScorePanel(game);
  panel.refresh();

  const lines = renderedLines(panel);
  expect(lines).toContain(`Area score: ${CURRENT_EARNED} / ${CURRENT_MAX}`);
  expect(lines).toContain(
    `Rooms visited: ${CURRENT_VISITED} / ${CURRENT_ROOMS}`,
  );
  expect(lines).toContain(`Total score: ${HEADLINE_SCORE}`);
  expect(lines).toContain(`Lives: ${HEADLINE_LIVES}`);

  // No stale per-area totals may remain alongside the current area.
  expect(lines).not.toContain('Area score: 3 / 99');
  expect(lines).not.toContain('Rooms visited: 4 / 5');
  expect(lines).not.toContain('Area score: 6 / 40');
  expect(lines).not.toContain('Rooms visited: 7 / 9');
});

it('ENG11-SIDEBAR-STATE-01: preserves the topic title and status without the specification citation', () => {
  installFakeDocument();
  const game = new RecordingGame({ viewData: makeMultiAreaViewData() });

  const panel = new ScorePanel(game);
  panel.refresh();

  const panelText = panel.element.textContent ?? '';
  expect(panelText).toContain(TOPIC_TITLE);
  expect(panelText).toContain(TOPIC_STATUS);
  expect(panelText).not.toContain(TOPIC_REFERENCE);
  // W7C-16: the status fallback uses a colon, not an em dash.
  expect(renderedLines(panel)).toContain(`${TOPIC_TITLE}: ${TOPIC_STATUS}`);

  // A stale card would also bring its own topic line into the panel.
  expect(panelText).not.toContain(STALE_TOPIC_TITLE);
  expect(panelText).not.toContain(STALE_TOPIC_REFERENCE);
});

// Sentinel, not product copy: the panel must present whatever display label the
// view supplies for a completed non-assessed topic.
const WARD_LABEL_SENTINEL = 'WARD_LABEL_SENTINEL';

it('W7C-16 (W7-F4): renders the supplied ward label in place of the in progress status', () => {
  installFakeDocument();
  const baseTopic: SpecTopicView = {
    id: 'tutorial-mechanics',
    title: TOPIC_TITLE,
    specReference: TOPIC_REFERENCE,
    status: TOPIC_STATUS,
    complete: true,
  };
  const topic = { ...baseTopic, label: WARD_LABEL_SENTINEL };
  const viewData = makeViewData({
    areas: [
      {
        worldId: 'world-stub',
        areaId: 'area-stub',
        worldName: 'Stub World',
        areaName: 'Stub Area',
        earnedScore: 0,
        maxScore: 0,
        visitedRoomCount: 1,
        roomCount: 2,
        topics: [topic],
      },
    ],
  });
  const game = new RecordingGame({ viewData });

  const panel = new ScorePanel(game);
  panel.refresh();

  const lines = renderedLines(panel);
  expect(lines).toContain(`${TOPIC_TITLE}: ${WARD_LABEL_SENTINEL}`);
  expect(lines).not.toContain(`${TOPIC_TITLE}: ${TOPIC_STATUS}`);
  expect(topic.status).toBe(TOPIC_STATUS);
  expect(topic.label).toBe(WARD_LABEL_SENTINEL);
});
