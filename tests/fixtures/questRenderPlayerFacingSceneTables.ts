// The NPC, puzzle, hint and spec-topic cards for the player-facing scene red
// tests. IDs are distinctive and never appear in authored prose.
import {
  ACTOR_CLERK,
  ACTOR_COMPOSITOR,
  ACTOR_WARDEN,
  FLAG_ACTIVE,
  FLAG_ANNEX,
  FLAG_DRAWER,
  FLAG_LAMP,
  FLAG_MUTED,
  FLAG_PROVED,
  HINT_LADDER,
  ITEM_SAMPLE,
  NODE_CHANGE,
  NODE_MENU,
  PF_AREA_ID,
  PUZZLE_ANNEX,
  PUZZLE_CONFIRM,
  PUZZLE_FIRST,
  PUZZLE_MUTE,
  PUZZLE_PROOF,
  PUZZLE_QUIET,
  PUZZLE_STAGE,
  SPEC_TOPIC,
  STATE_ALERT,
  STATE_ATTENTIVE,
  STATE_CALM,
  STATE_IDLE,
  STATE_LISTENING,
  STATE_QUIET,
  TOPIC_ACTIVE,
  TOPIC_BOUND,
  TOPIC_DUPE,
  TOPIC_EMPTY,
  TOPIC_LOOSE,
  TOPIC_NODE_CHANGE,
  TOPIC_NODE_ONE,
  TOPIC_NODE_TWO,
  TOPIC_REPEATED,
  TOPIC_ROTATING,
  TOPIC_SILENT,
  TOPIC_SILENT_STATE,
  TOPIC_STAGE,
  TOPIC_STANDING,
  TOPIC_UNBOUND,
  type Data,
} from './questRenderPlayerFacingSceneCards';

export function npcsCard(): Data {
  return {
    kind: 'npc',
    areaId: PF_AREA_ID,
    status: 'draft',
    topicIds: [SPEC_TOPIC],
    actors: [
      {
        id: ACTOR_COMPOSITOR,
        displayName: 'the compositor',
        aliases: ['compositor'],
        initialStateId: STATE_LISTENING,
      },
      {
        id: ACTOR_WARDEN,
        displayName: 'the warden',
        aliases: ['warden'],
        initialStateId: STATE_CALM,
      },
      {
        id: ACTOR_CLERK,
        displayName: 'the clerk',
        aliases: ['clerk'],
        initialStateId: STATE_IDLE,
      },
    ],
    actorStates: [
      { id: STATE_LISTENING, stateDesc: 'The compositor listens.' },
      { id: STATE_CALM, stateDesc: 'The warden breathes slowly.' },
      { id: STATE_ALERT, stateDesc: 'The warden straightens.' },
      { id: STATE_IDLE, stateDesc: 'The clerk reads on.' },
      { id: STATE_ATTENTIVE, stateDesc: 'The clerk looks up.' },
      { id: STATE_QUIET, stateDesc: 'The clerk pauses mid-sentence.' },
    ],
    conversationTopics: [
      {
        id: TOPIC_NODE_ONE,
        actorId: ACTOR_COMPOSITOR,
        prompt: 'Ask about the node.',
        responses: ['The node answers first.'],
      },
      {
        id: TOPIC_NODE_TWO,
        actorId: ACTOR_COMPOSITOR,
        prompt: 'Ask about the second node.',
        responses: ['The second node answers next.'],
      },
      {
        id: TOPIC_DUPE,
        actorId: ACTOR_COMPOSITOR,
        prompt: 'Ask about the repeated line.',
        responses: ['The repeated line answers once.'],
      },
      {
        id: TOPIC_STANDING,
        actorId: ACTOR_COMPOSITOR,
        prompt: 'Ask about the standing order.',
        responses: ['The standing order answers after the nodes.'],
      },
      {
        id: TOPIC_EMPTY,
        prompt: 'Ask about nothing at all.',
        responses: [],
      },
      {
        id: TOPIC_ACTIVE,
        match: { kind: 'askTell', objectIds: [SPEC_TOPIC] },
        isActive: { kind: 'flag-set', flag: FLAG_ACTIVE },
        prompt: 'Ask about the active sign.',
        responses: ['The active sign answers plainly.'],
      },
      {
        id: TOPIC_UNBOUND,
        prompt: 'Ask about the loose thread.',
        responses: ['The loose thread answers without a face.'],
      },
      {
        id: TOPIC_BOUND,
        actorId: ACTOR_COMPOSITOR,
        prompt: 'Ask about the font.',
        responses: ['The font is set in gill sans.'],
      },
      {
        id: TOPIC_ROTATING,
        actorId: ACTOR_COMPOSITOR,
        prompt: 'Ask about the permutations.',
        strategy: { kind: 'rotating' },
        responses: [
          'The first permutation.',
          'The second permutation.',
          'The third permutation.',
        ],
      },
      {
        id: TOPIC_LOOSE,
        prompt: 'Ask about the loose end.',
        responses: ['The loose end answers alone.'],
      },
      {
        id: TOPIC_REPEATED,
        prompt: 'Ask about the repeated proof.',
        strategy: { kind: 'rotating' },
        responses: [
          'The first reply.',
          'The second reply.',
          'The third reply.',
        ],
        effects: [{ kind: 'message', text: 'The compositor nods.' }],
      },
      {
        id: TOPIC_SILENT,
        prompt: 'Ask about the silent shelf.',
        responses: [],
        effects: [
          { kind: 'message', text: 'The silent shelf should not speak.' },
        ],
      },
      {
        id: TOPIC_STAGE,
        prompt: 'Ask about the proof.',
        responses: ['The proof takes shape.'],
      },
      {
        id: TOPIC_NODE_CHANGE,
        actorId: ACTOR_COMPOSITOR,
        prompt: 'Ask about the lamp.',
        responses: ['The lamp answers in a low voice.'],
        effects: [{ kind: 'set-flag', flag: FLAG_LAMP, value: true }],
      },
      {
        id: TOPIC_SILENT_STATE,
        actorId: ACTOR_CLERK,
        prompt: 'Ask about the sealed drawer.',
        responses: [],
        effects: [
          {
            kind: 'set-actor-state',
            actorId: ACTOR_CLERK,
            stateId: STATE_QUIET,
          },
        ],
      },
    ],
    conversationNodes: [
      {
        id: NODE_MENU,
        actorId: ACTOR_COMPOSITOR,
        isSticky: false,
        topicIds: [TOPIC_NODE_ONE, TOPIC_NODE_TWO, TOPIC_DUPE],
        defaultTopicId: TOPIC_NODE_ONE,
      },
      {
        id: NODE_CHANGE,
        actorId: ACTOR_COMPOSITOR,
        isSticky: false,
        topicIds: [TOPIC_NODE_CHANGE],
        defaultTopicId: TOPIC_NODE_CHANGE,
      },
    ],
  };
}

export function puzzlesCard(): Data {
  return {
    kind: 'puzzle',
    areaId: PF_AREA_ID,
    status: 'draft',
    topicIds: [SPEC_TOPIC],
    puzzles: [
      {
        id: PUZZLE_PROOF,
        topicId: SPEC_TOPIC,
        score: 1,
        requirements: [{ kind: 'flag-set', flag: 'flag-pf-scene-proof-ready' }],
        onSolve: [],
        dependsOn: [],
      },
      {
        id: PUZZLE_CONFIRM,
        topicId: SPEC_TOPIC,
        score: 1,
        requirements: [],
        onSolve: [{ kind: 'set-flag', flag: FLAG_DRAWER, value: true }],
        dependsOn: [],
      },
      {
        id: PUZZLE_ANNEX,
        topicId: SPEC_TOPIC,
        score: 1,
        requirements: [],
        onSolve: [
          { kind: 'set-flag', flag: FLAG_ANNEX, value: true },
          { kind: 'message', text: 'The annex puzzle settles.' },
        ],
        dependsOn: [],
      },
      {
        id: PUZZLE_STAGE,
        topicId: SPEC_TOPIC,
        score: 1,
        requirements: [],
        onSolve: [{ kind: 'message', text: 'The stage proof closes.' }],
        dependsOn: [],
      },
      {
        id: PUZZLE_FIRST,
        topicId: SPEC_TOPIC,
        score: 2,
        requirements: [{ kind: 'flag-set', flag: 'flag-pf-scene-ready' }],
        onSolve: [
          { kind: 'message', text: 'The first proof lands.' },
          { kind: 'set-flag', flag: FLAG_PROVED, value: true },
          { kind: 'message', text: 'The second proof lands.' },
          { kind: 'grant-item', itemId: ITEM_SAMPLE },
        ],
        dependsOn: [],
      },
      {
        id: PUZZLE_MUTE,
        topicId: SPEC_TOPIC,
        score: 1,
        requirements: [],
        onSolve: [{ kind: 'set-flag', flag: FLAG_MUTED, value: true }],
        dependsOn: [],
      },
      {
        id: PUZZLE_QUIET,
        topicId: SPEC_TOPIC,
        score: 1,
        requirements: [],
        onSolve: [{ kind: 'message', text: 'The quiet proof settles.' }],
        dependsOn: [],
      },
    ],
  };
}

export function hintsCard(): Data {
  return {
    kind: 'hint',
    areaId: PF_AREA_ID,
    status: 'draft',
    topicIds: [SPEC_TOPIC],
    hintSequences: [
      {
        id: HINT_LADDER,
        targets: [PUZZLE_PROOF, SPEC_TOPIC],
        levels: [
          {
            level: 1,
            text: 'Check the font case first.',
            unlock: { kind: 'flag-set', flag: 'flag-pf-scene-hint-one' },
          },
          {
            level: 2,
            text: 'The second hint names the shelf.',
            unlock: { kind: 'flag-set', flag: 'flag-pf-scene-hint-two' },
          },
          {
            level: 3,
            text: 'The third hint names the drawer.',
            unlock: {
              kind: 'counter-at-least',
              key: 'failed-attempts:hint-pf-scene-quiz',
              value: 2,
            },
          },
        ],
        cooldownTurns: 3,
      },
    ],
  };
}

export function specTopicsCard(): Data {
  return {
    kind: 'spec-topics',
    status: 'draft',
    topics: [
      {
        id: SPEC_TOPIC,
        title: 'Data types',
        specReference: '§2.2.2',
        status: 'covered',
        evidence: 'The scene reading exercises the player-facing contract.',
      },
    ],
  };
}
