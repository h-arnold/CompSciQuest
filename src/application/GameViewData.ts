// View-model owned by this file: the DTOs panels read via Game.getViewData().
// The UI presents these values; it never computes scores or resolves rules.
import type { Position } from '../types/domain';
import type { SpecStatus } from '../core/scoring/SpecTopic';
import type { SessionStatus } from '../core/SessionStatus';
import type { SlotSummary } from './SaveManager';

export const WARD_COMPLETE_LABEL = 'ward complete';

export interface SpecTopicView {
  readonly id: string;
  readonly title: string;
  readonly specReference: string;
  readonly status: SpecStatus;
  readonly complete: boolean;
  readonly label?: string;
}

export interface AreaProgressView {
  readonly worldId: string;
  readonly areaId: string;
  readonly worldName: string;
  readonly areaName: string;
  readonly earnedScore: number;
  readonly maxScore: number;
  readonly visitedRoomCount: number;
  readonly roomCount: number;
  readonly topics: readonly SpecTopicView[];
}

export interface QuizView {
  readonly quizId: string;
  readonly prompt: string;
  readonly options: readonly string[];
  readonly questionNumber: number;
  readonly questionCount: number;
  // Derived at view-build time: passMark is the authored count, while the
  // allowance also reflects the live attempt (wrong answers so far, floored at
  // zero).
  readonly passMark: number;
  readonly remainingWrong: number;
}

export interface ConversationView {
  readonly actorId: string;
  readonly actorName: string;
  readonly prompt?: string; // omitted when there is no suggestion
  readonly options: readonly {
    readonly index: number;
    readonly label: string;
  }[];
}

export interface HintView {
  readonly hintId: string;
  readonly level: number;
  readonly text: string;
}

export interface CommandReferenceEntry {
  readonly command: string;
  readonly description: string;
}

export interface CommandReferenceGroup {
  readonly heading: string;
  readonly entries: readonly CommandReferenceEntry[];
}

export interface CommandReferenceView {
  readonly groups: readonly CommandReferenceGroup[];
  readonly truncated: boolean;
}

export interface GameViewData {
  readonly status: SessionStatus;
  readonly position: Position;
  // Optional so hand-built views can omit it; Game.getViewData() supplies the
  // current room's authored title for the sidebar location line.
  readonly roomName?: string;
  readonly turn: number;
  readonly lives: number;
  readonly score: number;
  readonly areas: readonly AreaProgressView[];
  readonly activeQuiz?: QuizView;
  readonly conversation?: ConversationView;
  readonly hints: readonly HintView[];
  // Supplied by Game.getViewData() on every view; optional so hand-built views
  // can omit them (application-and-ui.md §7.2). No panel derives either value.
  readonly ducksCollected?: number;
  readonly ducksTotal?: number;
  // application-and-ui.md §7.2: optional so hand-built views can omit it;
  // Game.getViewData() supplies ten fresh summaries on every call.
  readonly slots?: readonly SlotSummary[];
  // Optional so hand-built views can omit it; Game.getViewData() builds it
  // from current state on every call and the panel renders it verbatim.
  readonly commandReference?: CommandReferenceView;
}
