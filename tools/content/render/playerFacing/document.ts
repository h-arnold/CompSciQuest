// The player-facing document (quests.md §8 `Player-facing mode`, `Flag
// grammar`). It emits scenes only: no quest, group, chain or step heading, no
// root field, no trace line and no spec-topic, status or teaching line.

import type { Finding } from '../../contracts.ts';
import { buildFactsWalk } from '../facts.ts';
import type { RenderIndex } from '../index.ts';
import type { QuestNode } from '../modelTypes.ts';
import {
  findGroup,
  findStep,
  unknownSlice,
  type SliceSelection,
} from '../slices.ts';
import { sceneLines } from './scene.ts';

export const NO_PLAYER_FACING_SCENES =
  'No player-facing scenes authored for this area.';

export interface PlayerFacingSelection extends SliceSelection {
  readonly playerFacing?: boolean;
}

export interface PlayerFacingDocument {
  readonly lines: readonly string[];
  readonly findings: readonly Finding[];
}

function scenesOfQuest(
  quest: QuestNode,
  index: RenderIndex,
): readonly (readonly string[])[] {
  const walk = buildFactsWalk(quest, index);
  const scenes: (readonly string[])[] = [];
  for (const entry of quest.entries) {
    if (entry.kind === 'step') {
      scenes.push(sceneLines(entry, index, walk));
      continue;
    }
    for (const chain of entry.chains) {
      for (const step of chain.steps) {
        scenes.push(sceneLines(step, index, walk));
      }
    }
  }
  return scenes;
}

function separateScenes(
  scenes: readonly (readonly string[])[],
): readonly string[] {
  return scenes.flatMap((scene, position) =>
    position === 0 ? scene : ['', ...scene],
  );
}

export function renderPlayerFacingDocument(
  selection: PlayerFacingSelection,
  quests: readonly QuestNode[],
  index: RenderIndex,
): PlayerFacingDocument {
  if (quests.length === 0) {
    return selection.step === undefined && selection.group === undefined
      ? { lines: [NO_PLAYER_FACING_SCENES], findings: [] }
      : { lines: [], findings: [unknownSlice(selection)] };
  }
  if (selection.step !== undefined) {
    const found = findStep(quests, selection.step);
    return found === undefined
      ? { lines: [], findings: [unknownSlice(selection)] }
      : {
          lines: sceneLines(
            found.step,
            index,
            buildFactsWalk(found.quest, index),
          ),
          findings: [],
        };
  }
  if (selection.group !== undefined) {
    const found = findGroup(quests, selection.group);
    if (found === undefined) {
      return { lines: [], findings: [unknownSlice(selection)] };
    }
    const walk = buildFactsWalk(found.quest, index);
    return {
      lines: separateScenes(
        found.group.chains.flatMap((chain) =>
          chain.steps.map((step) => sceneLines(step, index, walk)),
        ),
      ),
      findings: [],
    };
  }
  return {
    lines: separateScenes(
      quests.flatMap((quest) => scenesOfQuest(quest, index)),
    ),
    findings: [],
  };
}
