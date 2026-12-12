// Slice selection for the quest renderer (quests.md §8). One finder for a step
// and one for a group, shared by the default renderer and the player-facing
// mode so a slice ID can never resolve differently between them.

import type { Finding } from '../contracts.ts';
import { finding } from '../gates/common.ts';
import type {
  ChainNode,
  GroupNode,
  QuestNode,
  StepNode,
} from './modelTypes.ts';

export interface StepLocation {
  readonly quest: QuestNode;
  readonly group?: GroupNode;
  readonly chain?: ChainNode;
  readonly step: StepNode;
}

export interface GroupLocation {
  readonly quest: QuestNode;
  readonly group: GroupNode;
}

// The fields a slice ID is resolved against. `DocumentSelection` satisfies it
// without this module importing the document emitter's types.
export interface SliceSelection {
  readonly areaId: string;
  readonly step?: string;
  readonly group?: string;
}

function stepInGroup(
  group: GroupNode,
  id: string,
): { readonly chain: ChainNode; readonly step: StepNode } | undefined {
  for (const chain of group.chains) {
    const step = chain.steps.find((candidate) => candidate.id === id);
    if (step !== undefined) return { chain, step };
  }
  return undefined;
}

export function findStep(
  quests: readonly QuestNode[],
  id: string,
): StepLocation | undefined {
  for (const quest of quests) {
    for (const entry of quest.entries) {
      if (entry.kind === 'step') {
        if (entry.id === id) return { quest, step: entry };
      } else {
        const nested = stepInGroup(entry, id);
        if (nested !== undefined) return { quest, group: entry, ...nested };
      }
    }
  }
  return undefined;
}

export function findGroup(
  quests: readonly QuestNode[],
  id: string,
): GroupLocation | undefined {
  for (const quest of quests) {
    for (const entry of quest.entries) {
      if (entry.kind === 'group' && entry.id === id) {
        return { quest, group: entry };
      }
    }
  }
  return undefined;
}

export function unknownSlice(selection: SliceSelection): Finding {
  const slice = selection.step === undefined ? 'group' : 'step';
  const id = selection.step ?? selection.group ?? '';
  return finding(
    `${selection.areaId}/quests.yaml`,
    id,
    `unknown ${slice} '${id}'`,
    'quest-content',
  );
}
