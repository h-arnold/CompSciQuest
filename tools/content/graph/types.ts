// Shared contracts, id normalisation and relation vocabulary for the derived
// interaction graph (INTERACTION_GRAPH_PLAN.md §Graph shape). No behaviour lives
// here: the node and edge modules consume these contracts.

import type { LineIndex } from '../emit.ts';
import type { BuiltCatalogues } from '../generate.ts';

export type Data = Record<string, unknown>;

export interface GraphNode {
  readonly id: string;
  readonly label: string;
  readonly source_file: string;
  readonly source_location: string;
  readonly file_type: 'code';
  readonly _origin: 'derived';
  readonly metadata: {
    readonly node_type: string;
    readonly card_path: string;
    readonly area_id: string;
    readonly namedBy?: string;
  };
}

export interface GraphLink {
  readonly source: string;
  readonly target: string;
  readonly relation: string;
  readonly confidence: 'EXTRACTED';
  readonly source_file: string;
  readonly source_location: string;
  readonly _origin: 'derived';
  readonly metadata: Data;
}

export interface InteractionGraph {
  readonly directed: true;
  readonly multigraph: false;
  readonly nodes: readonly GraphNode[];
  readonly links: readonly GraphLink[];
}

export interface FlagInfo {
  // The field and entry that selected this flag. A strictly higher-priority
  // field advances both together so namedBy always names a field present in the
  // generated entry cited by the node.
  field: string;
  entryId: string;
}

export interface Context {
  readonly build: BuiltCatalogues;
  readonly index: LineIndex;
  readonly nodes: GraphNode[];
  readonly nodesById: Map<string, GraphNode>;
  readonly links: Map<string, GraphLink>;
  readonly flags: Map<string, FlagInfo>;
}

export const NODE_TYPE_OF: Readonly<Record<string, string>> = {
  worlds: 'world',
  areas: 'area',
  rooms: 'room',
  items: 'item',
  actors: 'actor',
  actorStates: 'actor-state',
  conversationTopics: 'conversation-topic',
  nodes: 'conversation-node',
  quizzes: 'quiz',
  questions: 'question',
  puzzles: 'puzzle',
  hazards: 'hazard',
  hints: 'hint-sequence',
  specTopics: 'spec-topic',
};

// Literal generated field keys that may name a flag, ranked by preference
// (lower is stronger). A flag named in several fields advances to the entry of
// the strongest field, so its namedBy key is present in its cited entry line.
// The variant prose fields rank 10-15 in documented order: description,
// useText, interactionText, refusalText, unlockText, then responses, the
// conversation-topic response field (content-toolchain.md §8).
export const FIELD_PRIORITY: Readonly<Record<string, number>> = {
  requirements: 0,
  onSolve: 1,
  isActive: 2,
  effects: 3,
  when: 4,
  unlock: 5,
  trigger: 6,
  targetedUses: 7,
  targetedPuts: 8,
  // Declared on the target like a put row, so it ranks alongside it; ties are
  // resolved by registration order (content-toolchain.md §8).
  unlockedBy: 8,
  preconditions: 9,
  description: 10,
  useText: 11,
  interactionText: 12,
  refusalText: 13,
  unlockText: 14,
  responses: 15,
  onPass: 3,
  onFail: 3,
  onEnterEffects: 3,
  onEnter: 3,
  onExit: 3,
};
export const ASK_MATCH_KINDS = new Set(['ask', 'tell', 'askTell']);
export const GIVE_MATCH_KINDS = new Set(['give', 'show']);

export function isRecord(value: unknown): value is Data {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function asText(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

export function list(value: unknown): readonly unknown[] {
  return Array.isArray(value) ? value : [];
}

export function nodeId(id: string): string {
  return `content_${id.replaceAll(/[-:]/gu, '_')}`;
}

export function areaIdOf(path: string): string {
  const separator = path.indexOf('/');
  return separator === -1 ? '' : path.slice(0, separator);
}
