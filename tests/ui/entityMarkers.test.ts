// EM-01 to EM-07 — entity affordance markers in room descriptions.
// Authority: .opencode/scratchpad/entity-markers/plan.md (approved), matrix rows
// EM-01..EM-07, narrative-principles.md N10, application-and-ui.md §6.1/§7.1 and
// content-toolchain.md §2/§4. Only the fake DOM and injected bundle fakes are
// used: no real browser, storage, clock, random source or docs/content card.
import { afterEach, beforeEach, expect, it } from 'vitest';
import type { ContentBundle } from '../../src/content/ContentBundle';
import type { GameEvent } from '../../src/core/events/GameEvent';
import { appendPlain } from '../../src/ui/appendMarkdown';
import { formatEvent } from '../../src/ui/formatEvent';
import { renderBlock } from '../../src/ui/markdown/renderMarkdown';
import type {
  CardSet,
  Finding,
  ParsedCardSet,
} from '../../tools/content/contracts.ts';
import { parseCardSet } from '../../tools/content/schema.ts';
import { validateCards } from '../../tools/content/validate.ts';
import {
  makeActor,
  makeBundle,
  makeItem,
  makeRoom,
  withActors,
  withItems,
  withRooms,
} from '../fixtures/content';
import {
  FakeDocument,
  FakeElement,
  descendants,
  installFakeDocument,
  restoreDocument,
} from '../fixtures/ui';

const ITEM_ID = 'item-token';
const ITEM_NAME = 'Tally Token';
const CLERK_ID = 'npc-clerk';
const CLERK_NAME = 'Head Clerk';
const MENTOR_ID = 'npc-mentor';
const MENTOR_NAME = 'Mentor';
const ROOM_ID = 'room-marker-demo';

const MARKED_DESCRIPTION =
  'A brass ${item:item-token} sits in a tray near ${npc:npc-clerk} and ${npc:npc-mentor}.';

const ALLOWED_CLASSES = ['entity-item', 'entity-npc'];

function markerBundle(): ContentBundle {
  const room = makeRoom({
    id: ROOM_ID,
    title: 'Marker Room',
    description: MARKED_DESCRIPTION,
  });
  const item = makeItem({ id: ITEM_ID, name: ITEM_NAME });
  const clerk = makeActor({
    id: CLERK_ID,
    aliases: ['Clerk'],
    displayName: CLERK_NAME,
  });
  const mentor = makeActor({
    id: MENTOR_ID,
    aliases: [MENTOR_NAME, 'Advisor'],
  });
  const markedRooms = withRooms(makeBundle(), [room]);
  const markedItems = withItems(markedRooms, [item]);
  return withActors(markedItems, [clerk, mentor]);
}

function roomEvent(description: string): GameEvent {
  return {
    type: 'room-entered',
    room: {
      id: ROOM_ID,
      title: 'Marker Room',
      description,
      locations: [
        {
          direction: 'north',
          state: 'open',
          name: 'North Room',
          emoji: '🔓',
        },
      ],
    },
  };
}

function asFake(node: Node): FakeElement {
  if (!(node instanceof FakeElement)) {
    throw new TypeError(
      'The renderer returned a node that is not a fake DOM node',
    );
  }
  return node;
}

function declaredClasses(element: FakeElement): string[] {
  const value = `${element.className} ${element.getAttribute('class') ?? ''}`;
  return value.split(/\s+/).filter(Boolean);
}

function nodesOf(root: FakeElement): FakeElement[] {
  return [root, ...descendants(root)];
}

function assertClean(root: FakeElement): void {
  for (const node of nodesOf(root)) {
    expect(node.innerHTMLWrites, 'no HTML string writes').toEqual([]);
    expect(
      node.attributes.has('style'),
      'no content-owned style attribute',
    ).toBe(false);
  }
}

function renderLines(lines: readonly string[]): FakeElement {
  const container = document.createElement('div') as unknown as FakeElement;
  for (const line of lines) {
    for (const node of renderBlock(line)) {
      container.append(asFake(node));
    }
  }
  return container;
}

beforeEach(() => {
  installFakeDocument(new FakeDocument());
});

afterEach(() => {
  restoreDocument();
});

it('EM-01: valid item and npc markers render as allowlisted spans with resolved names and no markup escape', () => {
  const lines = formatEvent(roomEvent(MARKED_DESCRIPTION), markerBundle());
  expect(lines.join('\n'), 'no HTML strings leave formatEvent').not.toContain(
    '<span',
  );

  const container = renderLines(lines);
  const itemSpans = container.querySelectorAll('.entity-item');
  const npcSpans = container.querySelectorAll('.entity-npc');

  expect(itemSpans).toHaveLength(1);
  expect(npcSpans).toHaveLength(2);
  expect(itemSpans[0]?.textContent).toBe(ITEM_NAME);
  const npcText = npcSpans.map((span) => span.textContent);
  expect(npcText).toHaveLength(2);
  expect(npcText).toContain(CLERK_NAME);
  expect(npcText).toContain(MENTOR_NAME);

  for (const span of [...itemSpans, ...npcSpans]) {
    const classes = declaredClasses(span);
    expect(classes, 'exactly one fixed class from the allowlist').toHaveLength(
      1,
    );
    expect(ALLOWED_CLASSES).toContain(classes[0]);
  }

  expect(container.textContent).toContain('A brass');
  expect(container.textContent).toContain('sits in a tray');
  expect(container.textContent).not.toContain(ITEM_ID);
  expect(container.textContent).not.toContain(CLERK_ID);
  assertClean(container);
});

it('EM-02: malformed markers, unknown kinds and unresolved ids stay literal while a valid marker renders', () => {
  const description =
    'One ${item:item-token} here. Two ${item:} sits. Three ${npc:unknown-actor} waits. Four ${bogus:x} sits. Five ${item:item-token stays open.';
  const lines = formatEvent(roomEvent(description), markerBundle());
  const container = renderLines(lines);

  const spans = container.querySelectorAll('span');
  expect(
    spans,
    'only the valid marker may produce an entity span',
  ).toHaveLength(1);
  expect(spans[0]?.textContent).toBe(ITEM_NAME);
  expect(declaredClasses(spans[0] ?? container)).toEqual(['entity-item']);

  const text = container.textContent;
  for (const literal of [
    '${item:}',
    '${npc:unknown-actor}',
    '${bogus:x}',
    '${item:item-token stays open.',
  ]) {
    expect(text, `${literal} must survive as literal text`).toContain(literal);
  }
  assertClean(container);
});

it('EM-03: the plain echo carries the resolved room line as text and never gains entity markup', () => {
  const lines = formatEvent(roomEvent(MARKED_DESCRIPTION), markerBundle());
  const descriptionLine = lines.find((line) => line.includes('brass'));
  expect(
    descriptionLine,
    'the room description line must be emitted',
  ).toBeDefined();
  const line = descriptionLine ?? '';
  expect(line, 'formatEvent resolves the marker before the echo').toContain(
    ITEM_NAME,
  );

  const parent = document.createElement('div') as unknown as FakeElement;
  appendPlain(parent as unknown as HTMLElement, line);

  expect(parent.textContent).toBe(line);
  expect(parent.querySelectorAll('span')).toEqual([]);
  expect(parent.querySelectorAll('.entity-item')).toEqual([]);
  expect(parent.querySelectorAll('.entity-npc')).toEqual([]);
  expect(parent.innerHTMLWrites).toEqual([]);
});

it('EM-04: formatEvent resolves displayName, first alias and item name but leaves other authored strings untouched', () => {
  const description =
    'Meet ${npc:npc-clerk}, then ${npc:npc-mentor}, and take ${item:item-token}.';
  const text = formatEvent(roomEvent(description), markerBundle()).join(' ');

  expect(text).toContain(CLERK_NAME);
  expect(text).not.toContain(CLERK_ID);
  expect(text).toContain(MENTOR_NAME);
  expect(text).not.toContain(MENTOR_ID);
  expect(text).toContain(ITEM_NAME);
  expect(text).not.toContain(ITEM_ID);

  const authored = 'Ask ${npc:npc-clerk} about ${item:item-token}.';
  expect(
    formatEvent({ type: 'message', text: authored }, markerBundle()),
    'message prose keeps its Markdown rules and is not resolved',
  ).toEqual([authored]);
});

// Sentence-initial capitalisation (EM-04 addition). The canonical name stays
// lowercase in the injected bundle; only rendered sentence starts are changed.
const PAPER_TAPE_ID = 'item-paper-tape';
const PAPER_TAPE_NAME = 'paper tape';
const PREDECESSOR_ID = 'npc-predecessor';
const PREDECESSOR_NAME = 'the predecessor';
const AI_ID = 'npc-the-ai';
const AI_NAME = 'the AI';

function capitalisationBundle(): ContentBundle {
  const room = makeRoom({ id: ROOM_ID, title: 'Marker Room', description: '' });
  const tape = makeItem({ id: PAPER_TAPE_ID, name: PAPER_TAPE_NAME });
  const predecessor = makeActor({
    id: PREDECESSOR_ID,
    aliases: [PREDECESSOR_NAME],
  });
  const theAi = makeActor({ id: AI_ID, aliases: ['AI'], displayName: AI_NAME });
  const markedRooms = withRooms(makeBundle(), [room]);
  const markedItems = withItems(markedRooms, [tape]);
  return withActors(markedItems, [predecessor, theAi]);
}

function renderedDescription(
  description: string,
  bundle: ContentBundle,
): string {
  return renderLines(formatEvent(roomEvent(description), bundle)).textContent;
}

it('EM-04: a sentence-initial item marker capitalises only the first character of the canonical name', () => {
  const text = renderedDescription(
    '${item:item-paper-tape} sits on the desk.',
    capitalisationBundle(),
  );

  expect(text).toContain('Paper tape');
  expect(text).not.toContain('paper tape');
});

it('EM-04: a sentence-initial alias-only actor marker capitalises the first alias', () => {
  const text = renderedDescription(
    '${npc:npc-predecessor} waits by the door.',
    capitalisationBundle(),
  );

  expect(text).toContain('The predecessor');
  expect(text).not.toContain('the predecessor');
});

it('EM-04: a sentence-initial displayName marker capitalises the first character', () => {
  const text = renderedDescription(
    '${npc:npc-the-ai} watches the room.',
    capitalisationBundle(),
  );

  expect(text).toContain('The AI');
  expect(text).not.toContain('the AI');
});

it('EM-04: a marker after sentence-ending punctuation and whitespace is capitalised', () => {
  const text = renderedDescription(
    'A hum. ${npc:npc-the-ai} waits. A click! ${item:item-paper-tape} unwinds. Ready? ${npc:npc-predecessor} nods.',
    capitalisationBundle(),
  );

  expect(text).toContain('The AI');
  expect(text).toContain('Paper tape');
  expect(text).toContain('The predecessor');
});

it('EM-04: mid-sentence markers stay verbatim after a preposition, colon, comma or article', () => {
  const bundle = capitalisationBundle();
  const beside = renderedDescription(
    'Beside ${npc:npc-the-ai} a tape runs.',
    bundle,
  );
  const afterComma = renderedDescription(
    'Look at ${item:item-paper-tape}, then leave.',
    bundle,
  );
  const afterColon = renderedDescription(
    'A note: ${item:item-paper-tape} rests here.',
    bundle,
  );
  const afterArticle = renderedDescription(
    'The ${npc:npc-predecessor} is here.',
    bundle,
  );

  expect(beside).toContain('the AI');
  expect(beside).not.toContain('The AI');
  expect(afterComma).toContain('paper tape');
  expect(afterComma).not.toContain('Paper tape');
  expect(afterColon).toContain('paper tape');
  expect(afterColon).not.toContain('Paper tape');
  expect(afterArticle).toContain('the predecessor');
  expect(afterArticle).not.toContain('The predecessor');
});

it('EM-04: resolution leaves the injected bundle names lowercase', () => {
  const bundle = capitalisationBundle();
  const text = renderedDescription(
    '${npc:npc-the-ai} waits with ${item:item-paper-tape}.',
    bundle,
  );

  expect(text).toContain('The AI');
  // The item marker is mid-sentence after the preposition "with", so it stays lowercase.
  expect(text).toContain('paper tape');
  expect(bundle.actors.getById(AI_ID)?.displayName).toBe(AI_NAME);
  expect(bundle.items.getById(PAPER_TAPE_ID)?.name).toBe(PAPER_TAPE_NAME);
});

const FIXTURE_AREA = 'entity-markers-fixture';
const CARD_PATH = FIXTURE_AREA + '/rooms.yaml';

function areaCard(
  roomDescription: string,
  itemDescription = 'A plain token.',
): string {
  return [
    'kind: area',
    'areaId: ' + FIXTURE_AREA,
    'status: draft',
    'topicIds: []',
    '',
    'definition:',
    '  id: area-' + FIXTURE_AREA,
    '  worldId: world-' + FIXTURE_AREA,
    '  name: Fixture Area',
    '  startRoomId: ' + ROOM_ID,
    '  lives: 3',
    '',
    'worlds:',
    '  - id: world-' + FIXTURE_AREA,
    '    name: Fixture World',
    '    areaIds: [area-' + FIXTURE_AREA + ']',
    '    startAreaId: area-' + FIXTURE_AREA,
    '    lives: 3',
    '',
    'rooms:',
    '  - id: ' + ROOM_ID,
    '    title: Marker Room',
    '    description: ' + JSON.stringify(roomDescription),
    '    exits: []',
    '    score: 0',
    '',
    'items:',
    '  - id: ' + ITEM_ID,
    '    name: ' + ITEM_NAME,
    '    aliases: [token]',
    '    portable: true',
    '    description: ' + JSON.stringify(itemDescription),
    '    initialRoom: ' + ROOM_ID,
    '',
    'actors:',
    '  - id: ' + CLERK_ID,
    '    aliases: [clerk]',
    '    displayName: ' + CLERK_NAME,
    '    initialStateId: actorstate-idle',
  ].join('\n');
}

function cardSet(roomDescription: string, itemDescription?: string): CardSet {
  return {
    files: [
      {
        path: CARD_PATH,
        text: areaCard(roomDescription, itemDescription),
      },
    ],
  };
}

function findingsFor(cards: CardSet): readonly Finding[] {
  const parsed = parseCardSet(cards);
  expect(
    parsed.findings,
    'the marker fixtures must be structurally valid cards',
  ).toEqual([]);
  const parsedCards: ParsedCardSet = {
    cards: Object.entries(parsed.parsed).map(([path, data]) => ({
      path,
      data,
    })),
  };
  return validateCards(parsedCards);
}

function markerFindings(
  findings: readonly Finding[],
  needle: string,
): readonly Finding[] {
  return findings.filter(
    (finding) =>
      finding.gate === 'content-ids' &&
      (finding.message.includes(needle) ||
        /\b(marker|syntax)\b/iu.test(finding.message)),
  );
}

it('EM-05: content validation reports a malformed room marker on its card and room entry under content-ids', () => {
  const findings = findingsFor(cardSet('A ${item:} sits on the desk.'));
  const marker = markerFindings(findings, '${item:}');

  expect(marker.length).toBeGreaterThan(0);
  expect(marker[0]?.path).toBe(CARD_PATH);
  expect(marker[0]?.entry).toBe(ROOM_ID);
});

it('EM-06: content validation reports an unresolved actor id and accepts a resolvable one', () => {
  const unresolved = findingsFor(cardSet('A ${npc:npc-missing} waits here.'));
  const marker = markerFindings(unresolved, 'npc-missing');

  expect(marker.length).toBeGreaterThan(0);
  expect(marker[0]?.path).toBe(CARD_PATH);
  expect(marker[0]?.entry).toBe(ROOM_ID);

  const resolvable = findingsFor(cardSet('A ${npc:npc-clerk} waits here.'));
  expect(
    markerFindings(resolvable, '${npc:npc-clerk}'),
    'a valid marker in a room description raises no marker finding',
  ).toEqual([]);
});

it('EM-07: content validation rejects a marker in an item description under content-ids', () => {
  const findings = findingsFor(
    cardSet('A plain room.', 'Hold the ${item:item-token} tightly.'),
  );
  const marker = markerFindings(findings, '${item:item-token}');

  expect(marker.length).toBeGreaterThan(0);
  expect(marker[0]?.path).toBe(CARD_PATH);
  expect(marker[0]?.entry).toBe(ITEM_ID);
});
