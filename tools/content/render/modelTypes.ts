// Typed quest tree for the renderer walk (quests.md §2, §5): the node,
// option and model shapes `walkQuestModel()` in model.ts produces and the
// gates and renderer consume. Types only, plus the narrative-point list
// the walk classifies against.

import type { Finding } from '../contracts.ts';
import type { ReferenceSlot } from './index.ts';

export const NARRATIVE_POINTS = [
  'startingPoint',
  'midpoint',
  'payoff',
] as const;

export type NarrativePoint = (typeof NARRATIVE_POINTS)[number];

export type References = Readonly<Record<ReferenceSlot, readonly string[]>>;

export interface StepNode {
  readonly kind: 'step';
  readonly id: string;
  readonly title?: string;
  readonly outline: string;
  readonly effectiveRoom: string;
  readonly effectiveNarrativePoint?: NarrativePoint;
  readonly refs: References;
  // Item IDs the step takes by a plain take (quests.md §5, §6). Not a ref
  // slot: shape and item resolution are the walk's findings, placement and
  // the portability, membership and duplicate rules belong to the gate.
  readonly plainTakes: readonly string[];
}

export interface ChainNode {
  readonly kind: 'chain';
  readonly id: string;
  readonly title?: string;
  readonly outline: string;
  readonly effectiveRoom: string;
  readonly effectiveNarrativePoint?: NarrativePoint;
  readonly steps: readonly StepNode[];
}

export interface GroupNode {
  readonly kind: 'group';
  readonly id: string;
  readonly title?: string;
  readonly outline: string;
  // The room the group itself authors, when it authors one. Inheritance
  // still decides the effective room for its chains and steps (F6).
  readonly declaredRoom?: string;
  readonly effectiveRoom: string;
  readonly effectiveNarrativePoint?: NarrativePoint;
  readonly hazards: readonly string[];
  readonly chains: readonly ChainNode[];
}

export type EntryNode = GroupNode | StepNode;

export interface QuestNode {
  readonly id: string;
  readonly title: string;
  readonly premise: string;
  readonly goal: string;
  readonly outline: string;
  readonly startingPoint: string;
  readonly midpoint: string;
  readonly payoff: string;
  readonly room: string;
  readonly specTopics: readonly string[];
  readonly teaching?: string;
  readonly completesWith: string;
  readonly notYetRefed: boolean;
  readonly hazards: readonly string[];
  readonly entries: readonly EntryNode[];
}

export type QuestCardStatus = 'draft' | 'reviewed' | 'approved';

export interface WalkOptions {
  // Expanding renders (full and slice) resolve completesWith; refs-only and
  // outline-only do not (plan §5.4).
  readonly resolveCompletesWith: boolean;
  // Appearance is a full-render-only check (plan §5.4).
  readonly checkFinalStepAppearance: boolean;
  // Gate mode only (quests.md §9): when present, completesWith blank,
  // resolution and appearance and a blank teaching report at warning level
  // for draft and error level otherwise, and resolution plus appearance are
  // always checked. Renderers omit it and keep the mode gating above.
  readonly status?: QuestCardStatus;
}

export interface QuestModel {
  readonly quests: readonly QuestNode[];
  readonly findings: readonly Finding[];
}
