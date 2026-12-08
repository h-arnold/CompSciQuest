// Interaction graph facade (INTERACTION_GRAPH_PLAN.md §Graph shape and §Edge
// kinds). The derived graph mirrors the validated, normalised catalogue entries
// that generate src/content/authored/*.ts; it never parses generated TypeScript
// and never maps YAML shorthand a second time. Construction lives in the
// responsibility-scoped modules under ./graph/.

import type { LineIndex } from './emit.ts';
import type { BuiltCatalogues } from './generate.ts';
import {
  emitActorAndNodeEdges,
  emitContainmentEdges,
  emitItemEdges,
  emitRoomEdges,
  emitSpecAndQuizEdges,
  emitVariantEdges,
} from './graph/entities.ts';
import {
  collectFlagsFromConversations,
  collectFlagsFromItems,
  collectFlagsFromOwners,
  collectFlagsFromVariants,
  collectRuleFlags,
  emitFlagNodes,
  emitNodes,
} from './graph/nodes.ts';
import {
  emitHazardEdges,
  emitHintEdges,
  emitPuzzleEdges,
  emitTopicEdges,
} from './graph/rules.ts';
import {
  emitEngineVerbEdges,
  emitTableEdges,
  emitTableFlagNodes,
  type InteractionGraphSources,
} from './graph/tables.ts';
import type { Context, InteractionGraph } from './graph/types.ts';

export type { GraphLink, GraphNode, InteractionGraph } from './graph/types.ts';
export type { InteractionGraphSources } from './graph/tables.ts';

export function emitInteractionGraph(
  build: BuiltCatalogues,
  index: LineIndex,
  sources: InteractionGraphSources = {},
): InteractionGraph {
  const context: Context = {
    build,
    index,
    nodes: [],
    nodesById: new Map(),
    links: new Map(),
    flags: new Map(),
  };
  emitNodes(context);
  collectFlagsFromItems(context);
  collectFlagsFromOwners(context);
  collectFlagsFromConversations(context);
  collectRuleFlags(context);
  collectFlagsFromVariants(context);
  emitFlagNodes(context);
  emitTableFlagNodes(context, sources);
  emitTableEdges(context, sources);
  emitEngineVerbEdges(context);
  emitContainmentEdges(context);
  emitRoomEdges(context);
  emitItemEdges(context);
  emitActorAndNodeEdges(context);
  emitTopicEdges(context);
  emitPuzzleEdges(context);
  emitHazardEdges(context);
  emitHintEdges(context);
  emitSpecAndQuizEdges(context);
  emitVariantEdges(context);
  return {
    directed: true,
    multigraph: false,
    nodes: context.nodes,
    links: Array.from(context.links, ([, link]) => link),
  };
}
