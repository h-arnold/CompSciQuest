// Red tests for the npc-content gate and the NPC generation handoff. All
// artefacts are declared in-memory; no card is read from disk.
import { describe, expect, it } from 'vitest';
import {
  AREA_ID,
  findingText,
  generatedFile,
  loadGenerator,
  loadValidation,
  parsedCard,
  parsedSet,
  type Finding,
} from '../fixtures/contentToolchain';

type Data = Record<string, unknown>;

// Only the emitted node entries are inspected here: an assertion about the
// node's own fields must not be satisfied (or defeated) by fields on the
// topics embedded inside it. The catalogue body is a JSON array literal.
interface EmittedTopic {
  readonly actorId?: string;
}

interface EmittedNode {
  readonly topics: readonly EmittedTopic[];
}

function emittedNodes(text: string): readonly EmittedNode[] {
  const open = text.indexOf('= [');
  const close = text.lastIndexOf('];');
  expect(
    open !== -1 && close > open,
    'nodes.ts must emit an array of ConversationNode entries',
  ).toBe(true);
  return JSON.parse(text.slice(open + 2, close + 1)) as readonly EmittedNode[];
}

const CONVERSATION_TOPICS_PATH = 'src/content/authored/conversation-topics.ts';
const NODES_PATH = 'src/content/authored/nodes.ts';
const NOT_KNOWN: Data = {
  kind: 'not',
  of: { kind: 'flag-set', flag: 'data-types-known' },
};

function actor(overrides: Data = {}): Data {
  return {
    id: 'npc-archivist',
    aliases: ['archivist'],
    initialStateId: 'actorstate-ready',
    ...overrides,
  };
}

function topic(overrides: Data = {}): Data {
  return {
    id: 'topic-data-types',
    actorId: 'npc-archivist',
    match: { kind: 'askTell', objectIds: ['data-types'] },
    isActive: NOT_KNOWN,
    responses: ['Types sort the world.'],
    strategy: { kind: 'once' },
    effects: [{ kind: 'set-flag', flag: 'data-types-known', value: true }],
    prompt: '(You could ask about data types.)',
    ...overrides,
  };
}

function node(overrides: Data = {}): Data {
  return {
    id: 'node-data-types',
    actorId: 'npc-archivist',
    isSticky: false,
    topicIds: ['topic-data-types'],
    defaultTopicId: 'topic-data-types',
    authoring: { reserved: true, note: 'Reserved teaching beat.' },
    ...overrides,
  };
}

function npcData(overrides: Data = {}): Data {
  return {
    kind: 'npc',
    areaId: AREA_ID,
    actors: [actor()],
    actorStates: [
      { id: 'actorstate-ready', stateDesc: 'Ready.', specialDesc: 'Waits.' },
    ],
    conversationTopics: [topic()],
    conversationNodes: [node()],
    ...overrides,
  };
}

function npcCards(data: Data) {
  return parsedSet(parsedCard(`${AREA_ID}/npcs.yaml`, data));
}

function hasFinding(findings: readonly Finding[], token: string): boolean {
  return findings.some(
    (finding) =>
      finding.gate === 'npc-content' &&
      finding.message.toLowerCase().includes(token.toLowerCase()),
  );
}

function npcFindings(findings: readonly Finding[]): string {
  return findingText(
    findings.filter((finding) => finding.gate === 'npc-content'),
  );
}

describe('npc-content gate', () => {
  it('CT-NPC-01: a topic actorId must bind to a declared actor and is generated', async () => {
    const { validateCards } = await loadValidation();
    const { generateContent } = await loadGenerator();

    const missingData = npcData({
      conversationTopics: [topic({ actorId: 'npc-absent' })],
    });
    const missing = npcCards(missingData);
    const before = JSON.stringify(missing);
    const findings = validateCards(missing);
    expect(
      hasFinding(findings, 'npc-absent'),
      'a topic actorId naming no declared actor must be rejected',
    ).toBe(true);
    expect(JSON.stringify(missing)).toBe(before);

    const bound = npcCards(npcData());
    expect(npcFindings(validateCards(bound))).toBe('');
    const generated = generateContent(bound);
    expect(generated.ok).toBe(true);
    expect(
      generatedFile(generated.files, CONVERSATION_TOPICS_PATH),
      'the optional actorId must be emitted on runtime ConversationTopic',
    ).toContain('actorId');
  });

  it('CT-NPC-02: node actorId is validated against actors and dropped from runtime nodes', async () => {
    const { validateCards } = await loadValidation();
    const { generateContent } = await loadGenerator();

    const unknownActor = npcCards(
      npcData({ conversationNodes: [node({ actorId: 'npc-absent' })] }),
    );
    const unknownFindings = validateCards(unknownActor);
    expect(hasFinding(unknownFindings, 'npc-absent')).toBe(true);

    const foreignDefault = npcCards(
      npcData({
        conversationNodes: [node({ defaultTopicId: 'topic-elsewhere' })],
      }),
    );
    const foreignFindings = validateCards(foreignDefault);
    expect(
      hasFinding(foreignFindings, 'topic-elsewhere'),
      'the default topic must belong to the same actor',
    ).toBe(true);

    const nodeFixture = npcData({ conversationNodes: [node()] });
    const generated = generateContent(npcCards(nodeFixture));
    expect(generated.ok).toBe(true);

    const runtimeNodes = emittedNodes(
      generatedFile(generated.files, NODES_PATH),
    );
    expect(runtimeNodes.length, 'the generated node must be inspected').toBe(1);
    for (const runtimeNode of runtimeNodes) {
      expect(
        Object.hasOwn(runtimeNode, 'actorId'),
        'node actorId is authoring-only and must not reach ConversationNode',
      ).toBe(false);
      expect(
        runtimeNode.topics.length,
        'the node must embed its resolved topics',
      ).toBeGreaterThan(0);
      for (const embeddedTopic of runtimeNode.topics) {
        expect(
          embeddedTopic.actorId,
          'every embedded ConversationTopic keeps its optional actorId',
        ).toBe('npc-archivist');
      }
    }
  });

  it('CT-NPC-03: an unentered node needs a reservation and a reason', async () => {
    const { validateCards } = await loadValidation();

    const unreserved = npcCards(
      npcData({ conversationNodes: [node({ authoring: undefined })] }),
    );
    expect(
      hasFinding(validateCards(unreserved), 'reserved'),
      'a node with no enter-node producer needs authoring.reserved: true and a reason',
    ).toBe(true);

    // The zone-1 reason is carried across verbatim from its card.
    const zoneReason = 'Reserved and deliberately unentered in this card.';
    const reserved = npcCards(
      npcData({
        conversationNodes: [
          node({ authoring: { reserved: true, note: zoneReason } }),
        ],
      }),
    );
    expect(npcFindings(validateCards(reserved))).toBe('');
  });

  it('CT-NPC-04: any active topic may be the default within its own actor', async () => {
    const { validateCards } = await loadValidation();

    const custom = npcCards(
      npcData({
        conversationTopics: [topic({ id: 'topic-foreman-predecessor' })],
        conversationNodes: [
          node({ defaultTopicId: 'topic-foreman-predecessor' }),
        ],
      }),
    );
    expect(
      npcFindings(validateCards(custom)),
      'a catch-all need not be named *-default',
    ).toBe('');

    const foreign = npcCards(
      npcData({
        actors: [actor({ id: 'npc-other' })],
        conversationTopics: [topic({ actorId: 'npc-other' })],
        conversationNodes: [node({ actorId: 'npc-archivist' })],
      }),
    );
    expect(hasFinding(validateCards(foreign), 'topic-data-types')).toBe(true);
  });

  it('CT-NPC-05: node topicIds resolve to concrete topics without reordering responses', async () => {
    const { validateCards } = await loadValidation();
    const { generateContent } = await loadGenerator();

    const unresolved = npcCards(
      npcData({ conversationNodes: [node({ topicIds: ['topic-absent'] })] }),
    );
    expect(hasFinding(validateCards(unresolved), 'topic-absent')).toBe(true);

    const firstReply = 'First authored reply.';
    const secondReply = 'Second authored reply.';
    const resolved = npcCards(
      npcData({
        conversationTopics: [
          topic({ id: 'topic-first', responses: [firstReply] }),
          topic({ id: 'topic-second', responses: [secondReply] }),
        ],
        conversationNodes: [
          node({ topicIds: ['topic-second', 'topic-first'] }),
        ],
      }),
    );
    expect(npcFindings(validateCards(resolved))).toBe('');

    const generated = generateContent(resolved);
    expect(generated.ok).toBe(true);
    const nodesText = generatedFile(generated.files, NODES_PATH);
    expect(nodesText.indexOf(secondReply)).toBeLessThan(
      nodesText.indexOf(firstReply),
    );
  });

  it('CT-NPC-07: the ready state must not author a greeting but other states may', async () => {
    const { validateCards } = await loadValidation();

    const readyData = npcData({
      actorStates: [
        {
          id: 'actorstate-ready',
          stateDesc: 'Ready.',
          specialDesc: 'Waits.',
          onEnter: [{ kind: 'message', text: 'Hello there.' }],
        },
      ],
    });
    const readyCards = npcCards(readyData);
    const readyFindings = validateCards(readyCards);
    expect(
      hasFinding(readyFindings, 'ready'),
      'the silent ready-state decision forbids an authored greeting',
    ).toBe(true);

    const otherData = npcData({
      actorStates: [
        { id: 'actorstate-ready', stateDesc: 'Ready.', specialDesc: 'Waits.' },
        {
          id: 'actorstate-talking',
          stateDesc: 'Talking.',
          specialDesc: 'In conversation.',
          onEnter: [{ kind: 'message', text: 'Carry on.' }],
        },
      ],
    });
    const otherCards = npcCards(otherData);
    const otherFindings = validateCards(otherCards);
    expect(
      npcFindings(otherFindings),
      'the schema still admits onEnter effects on other states',
    ).toBe('');
  });
});
