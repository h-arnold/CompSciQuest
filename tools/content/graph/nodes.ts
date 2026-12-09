// Node construction and flag discovery. Nodes are the canonical catalogue
// entries that become src/content/authored/*.ts, plus flags named by canonical
// effects and conditions; prose and counters never create nodes.

import { textVariantsOf } from '../../../src/content/VariantTextValidation.ts';
import type { BuiltCatalogues } from '../generate.ts';
import {
  registerConditionFlags,
  registerEffectFlags,
  registerFlag,
} from './edges.ts';
import {
  NODE_TYPE_OF,
  areaIdOf,
  asText,
  isRecord,
  list,
  nodeId,
  type Context,
  type GraphNode,
} from './types.ts';

function makeNode(
  context: Context,
  id: string,
  nodeType: string,
  ownerId = id,
): GraphNode {
  // A nested entry cites the generated catalogue line of the entry that owns
  // it; a catalogue entry is its own owner.
  const location = context.index[ownerId];
  const path = context.build.cardPaths[ownerId] ?? '';
  return {
    id: nodeId(id),
    label: id,
    source_file: location?.source_file ?? path,
    source_location: location?.source_location ?? 'L1',
    file_type: 'code',
    _origin: 'derived',
    metadata: {
      node_type: nodeType,
      card_path: path,
      area_id: areaIdOf(path),
    },
  };
}

function emitCatalogueNodes(
  context: Context,
  name: string,
  nodeType: string,
): void {
  const entries =
    context.build.catalogues[name as keyof BuiltCatalogues['catalogues']];
  for (const entry of entries) {
    const id = asText(entry['id']);
    if (id.length === 0 || context.nodesById.has(id)) continue;
    const node = makeNode(context, id, nodeType);
    context.nodes.push(node);
    context.nodesById.set(id, node);
  }
}

// Card scenery is nested in its room entry rather than a catalogue of its own,
// but it is a canonical entity an interaction row may name, so it gets one node
// per declared entry citing the room card that owns it.
function emitSceneryNodes(context: Context): void {
  for (const room of context.build.catalogues.rooms) {
    const roomId = asText(room['id']);
    const scenery = list(room['scenery']);
    for (const entry of scenery) {
      if (!isRecord(entry)) continue;
      const id = asText(entry['id']);
      if (id.length === 0 || context.nodesById.has(id)) continue;
      const node = makeNode(context, id, 'scenery', roomId);
      context.nodes.push(node);
      context.nodesById.set(id, node);
    }
  }
}

// One node per canonical catalogue id, in catalogue then declaration order,
// then one node per nested card scenery entry.
export function emitNodes(context: Context): void {
  const outputs = context.build.outputs;
  for (const output of outputs) {
    const nodeType = NODE_TYPE_OF[output.name];
    if (nodeType === undefined) continue;
    emitCatalogueNodes(context, output.name, nodeType);
  }
  emitSceneryNodes(context);
}

function collectUseFlags(
  context: Context,
  id: string,
  uses: readonly unknown[],
): void {
  for (const use of uses) {
    if (!isRecord(use)) continue;
    const requires = list(use['requires']);
    for (const flag of requires) {
      if (typeof flag === 'string') {
        registerFlag(context, flag, 'targetedUses', id);
      }
    }
    registerEffectFlags(context, use['effects'], 'targetedUses', id);
  }
}

// A put row is declared on its target, so the declaring item owns the flag
// entry. `requires` is deferred and not registered (targeted-puts.md §2.5,
// §2.7).
function collectPutFlags(
  context: Context,
  id: string,
  puts: readonly unknown[],
): void {
  for (const put of puts) {
    if (!isRecord(put)) continue;
    registerEffectFlags(context, put['effects'], 'targetedPuts', id);
  }
}

// An unlock row is declared on its target and its effects belong to the key's
// action, but the row is authored on the target, so the declaring item owns the
// flag entry (content-toolchain.md §8).
function collectUnlockKeyFlags(
  context: Context,
  id: string,
  keys: readonly unknown[],
): void {
  for (const key of keys) {
    if (!isRecord(key)) continue;
    registerEffectFlags(context, key['effects'], 'unlockKeys', id);
  }
}

export function collectFlagsFromItems(context: Context): void {
  const items = context.build.catalogues.items;
  for (const entry of items) {
    const id = asText(entry['id']);
    collectUseFlags(context, id, list(entry['targetedUses']));
    collectPutFlags(context, id, list(entry['targetedPuts']));
    collectUnlockKeyFlags(context, id, list(entry['unlockKeys']));
  }
}

export function collectFlagsFromOwners(context: Context): void {
  const rooms = context.build.catalogues.rooms;
  for (const entry of rooms) {
    const id = asText(entry['id']);
    const exits = list(entry['exits']);
    for (const exit of exits) {
      if (isRecord(exit)) {
        registerConditionFlags(
          context,
          exit['preconditions'],
          'preconditions',
          id,
        );
      }
    }
  }
}

export function collectFlagsFromConversations(context: Context): void {
  const topics = context.build.catalogues.conversationTopics;
  for (const entry of topics) {
    const id = asText(entry['id']);
    registerConditionFlags(context, entry['isActive'], 'isActive', id);
    registerEffectFlags(context, entry['effects'], 'effects', id);
  }
  const nodes = context.build.catalogues.nodes;
  for (const entry of nodes) {
    registerEffectFlags(
      context,
      entry['onEnterEffects'],
      'onEnterEffects',
      asText(entry['id']),
    );
  }
  const states = context.build.catalogues.actorStates;
  for (const entry of states) {
    const id = asText(entry['id']);
    registerEffectFlags(context, entry['onEnter'], 'onEnter', id);
    registerEffectFlags(context, entry['onExit'], 'onExit', id);
  }
}

export function collectRuleFlags(context: Context): void {
  const quizzes = context.build.catalogues.quizzes;
  for (const entry of quizzes) {
    const id = asText(entry['id']);
    registerEffectFlags(context, entry['onPass'], 'onPass', id);
    registerEffectFlags(context, entry['onFail'], 'onFail', id);
  }
  const puzzles = context.build.catalogues.puzzles;
  for (const entry of puzzles) {
    const id = asText(entry['id']);
    registerConditionFlags(context, entry['requirements'], 'requirements', id);
    registerEffectFlags(context, entry['onSolve'], 'onSolve', id);
  }
  const hazards = context.build.catalogues.hazards;
  for (const entry of hazards) {
    const id = asText(entry['id']);
    registerConditionFlags(context, entry['when'], 'when', id);
    registerEffectFlags(context, entry['effects'], 'effects', id);
  }
  const hints = context.build.catalogues.hints;
  for (const entry of hints) {
    const id = asText(entry['id']);
    const levels = list(entry['levels']);
    for (const level of levels) {
      if (isRecord(level)) {
        registerConditionFlags(context, level['unlock'], 'unlock', id);
      }
    }
  }
}

// Variant conditions name flags under their top text field (for example
// `useText` for `useText.success`), so FIELD_PRIORITY governs which field a
// variant-only flag cites as its namedBy. The shared enumerator owns the
// field list; registerConditionFlags owns the condition walk.
export function collectFlagsFromVariants(context: Context): void {
  const rooms = context.build.catalogues.rooms;
  const items = context.build.catalogues.items;
  const topics = context.build.catalogues.conversationTopics;
  for (const entry of textVariantsOf(rooms, items, topics)) {
    if (entry.kind !== 'variant') continue;
    const field = entry.field.split('.', 1)[0] ?? entry.field;
    registerConditionFlags(context, entry.when, field, entry.ownerId);
  }
}

// Flags are nodes only when a canonical field names them. Prose is never
// traversed, so counter keys and invented flags cannot enter the graph.
export function emitFlagNodes(context: Context): void {
  for (const [flag, info] of context.flags) {
    if (context.nodesById.has(flag)) continue;
    const namedBy = info.field;
    const origin = context.index[info.entryId];
    const path = context.build.cardPaths[info.entryId] ?? '';
    const node: GraphNode = {
      id: nodeId(flag),
      label: flag,
      source_file: origin?.source_file ?? path,
      source_location: origin?.source_location ?? 'L1',
      file_type: 'code',
      _origin: 'derived',
      metadata: {
        node_type: 'flag',
        card_path: path,
        area_id: areaIdOf(path),
        namedBy,
      },
    };
    context.nodes.push(node);
    context.nodesById.set(flag, node);
  }
}
