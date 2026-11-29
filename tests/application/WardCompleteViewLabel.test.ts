// W7-F4 — Game.getViewData() supplies a ward completion display label for the
// non-assessed tutorial topic when `tutorial-complete` is set, without turning
// the underlying SpecTopic into a coverage claim. All content and collaborators
// are deterministic in-memory fixtures.
import { describe, expect, it } from 'vitest';
import type {
  GameViewData,
  SpecTopicView,
} from '../../src/application/GameViewData';
import {
  authoredGame,
  authoredState,
  SWITCHYARD_WORLD_ID,
} from '../fixtures/authored';

const TUTORIAL_TOPIC_ID = 'tutorial-mechanics';

function wardProgress(): ReturnType<typeof authoredState>['progress'][number] {
  return {
    worldId: SWITCHYARD_WORLD_ID,
    areaId: 'area-assistance-ward',
    visitedRooms: ['room-assistance-intake'],
    completedTopics: [TUTORIAL_TOPIC_ID],
    earnedScore: 0,
    maxScore: 0,
  };
}

function tutorialTopic(view: GameViewData): SpecTopicView | undefined {
  return view.areas
    .flatMap((area) => area.topics)
    .find((topic) => topic.id === TUTORIAL_TOPIC_ID);
}

function displayLabelOf(topic: SpecTopicView): string | undefined {
  const candidate = topic as SpecTopicView & { readonly label?: unknown };
  return typeof candidate.label === 'string' ? candidate.label : undefined;
}

describe('W7-F4 — ward completion label in view data', () => {
  it('W7-F4: the completed tutorial topic carries a display label that is not a coverage claim', () => {
    const { game } = authoredGame({
      state: authoredState({
        roomId: 'room-assistance-intake',
        flags: { 'tutorial-complete': true },
        progress: [wardProgress()],
      }),
    });

    const view = game.getViewData();
    const topic = tutorialTopic(view);
    expect(topic).toBeDefined();
    const found = topic!;
    expect(found.status).toBe('in progress');
    expect(found.complete).toBe(true);

    const label = displayLabelOf(found);
    expect(typeof label).toBe('string');
    expect(label?.trim()).not.toBe('');
    expect(label).not.toBe('covered');
    expect(label).not.toBe(found.status);

    const area = view.areas.find((entry) => entry.topics.includes(found));
    expect(area?.maxScore).toBe(0);
  });

  it('W7-F4: no completion label is supplied while the tutorial-complete flag is absent', () => {
    const { game } = authoredGame({
      state: authoredState({
        roomId: 'room-assistance-intake',
        progress: [wardProgress()],
      }),
    });

    const topic = tutorialTopic(game.getViewData());
    expect(topic).toBeDefined();
    const found = topic!;
    expect(found.status).toBe('in progress');
    expect(displayLabelOf(found)).toBeUndefined();
  });
});
