// Red tests for matrix row I-01 (import transcript). Canonical contracts:
// docs/developer/application-and-ui.md §4 (successful import clears the
// transcript, emits the restored room batch, then one `Game imported.` notice),
// §4.1 (failed import copy), §6.1 (room-entered renders a heading, blank,
// description and exits), §7.1 (the .output-log transcript), §7.2 and §12;
// docs/developer/storage-schema.md §8.2 (LoadFailureReason), §9 (quarantine
// untouched), §11 (import writes no storage key). The engine owns the failed
// import line `That save could not be imported.`; loadFailureMessage is UI-only
// copy for the title-bar status. Graph owners: Game.importSave
// (src/application/Game.ts:L56), GameWindow.renderBatch (L284), SaveControls
// (src/ui/SaveControls.ts:L17), OutputLog.clear (src/ui/OutputLog.ts:L104),
// loadFailureMessage (src/ui/loadFailureMessage.ts:L14) and initialBatch
// (src/application/game/viewBuilders.ts:L14).
import { afterEach, describe, expect, it } from 'vitest';
import { QUARANTINE_KEY } from '../../src/application/SaveManager';
import type { ConditionalText } from '../../src/content/ConditionalText';
import type { GameEvent } from '../../src/core/events/GameEvent';
import { formatEvent } from '../../src/ui/formatEvent';
import { GameWindow } from '../../src/ui/GameWindow';
import { loadFailureMessage } from '../../src/ui/loadFailureMessage';
import {
  authoredBundle,
  authoredGame,
  authoredState,
  eventTypes,
  messageTexts,
} from '../fixtures/authored';
import { FixedClock, makeEnvelope } from '../fixtures/persistence';
import {
  findButton,
  flush,
  inertHighlightPort,
  inertSpeechPort,
  installFakeDocument,
  restoreDocument,
  type FakeElement,
} from '../fixtures/ui';

const LIVE_ROOM_ID = 'room-arrival';
const IMPORTED_ROOM_ID = 'room-relay-hall';
const IMPORTED_NOTICE = 'Game imported.';
// Engine-owned failed-import copy from src/application/Game.ts (§4.1). The UI
// status copy is a separate seam and is derived from loadFailureMessage below.
const IMPORT_FAILURE = 'That save could not be imported.';

type Fixture = ReturnType<typeof authoredGame>;

function roomOf(id: string) {
  const room = authoredBundle.rooms.getById(id);
  if (room === undefined) {
    throw new Error(`Authored room '${id}' is missing from the catalogue.`);
  }
  return room;
}

function validImportText(): string {
  return JSON.stringify(
    makeEnvelope(authoredState({ roomId: IMPORTED_ROOM_ID, turn: 9 }).toDto()),
  );
}

function noop(): void {
  // An injected collaborator that these tests must not call.
}

function mountWindow(
  fixture: Fixture,
  openSaveFile: () => Promise<string>,
): GameWindow {
  return new GameWindow({
    game: fixture.game,
    bundle: authoredBundle,
    bus: fixture.bus,
    storage: fixture.storage,
    clock: new FixedClock(),
    loadResult: { ok: false, reason: 'invalid-json' },
    downloadFile: noop,
    openSaveFile,
    speech: inertSpeechPort(),
    highlight: inertHighlightPort(),
  });
}

function asFake(element: HTMLElement): FakeElement {
  return element as unknown as FakeElement;
}

function logLines(element: HTMLElement): readonly string[] {
  const output = asFake(element).querySelector('.output-log');
  expect(
    output,
    'the .output-log transcript must be mounted (§7.1)',
  ).not.toBeNull();
  return (output ?? asFake(element)).children.map((child) => child.textContent);
}

function statusText(element: HTMLElement): string {
  const status = asFake(element).querySelector('.save-status');
  expect(
    status,
    'the title-bar save status must be mounted (§7.1)',
  ).not.toBeNull();
  return status?.textContent ?? '';
}

// Markdown renderers strip emphasis and heading markers from visible text;
// normalise both sides so assertions pin prose, not renderer structure.
function plain(text: string): string {
  return text
    .replaceAll(/[*#`_]/gu, '')
    .replaceAll(/\s+/gu, ' ')
    .trim();
}

// RoomDefinition.description is ConditionalText since feature-32 S3; today's
// authored rooms are plain strings, so this extracts the same text as before.
function textOf(description: ConditionalText): string {
  return typeof description === 'string' ? description : description.default;
}

// Authored descriptions carry ${kind:id} entity markers (§6.1); the
// transcript renders the resolved display name, so derive the expected
// prefix through the real formatter (message roomDescription:true) against
// the fixture bundle, then unwrap the ${entity-kind:name} marker to the
// visible name the Markdown renderer puts in the transcript text.
function resolvedDescriptionStart(room: {
  readonly description: ConditionalText;
}): string {
  const formatted = formatEvent(
    {
      type: 'message',
      text: textOf(room.description),
      roomDescription: true,
    },
    authoredBundle,
  );
  const resolved = formatted
    .join('\n')
    // Authored descriptions continue a line with a literal backslash and
    // newline; the Markdown renderer drops both, so the expected prefix must
    // drop them too before its own whitespace collapse runs.
    .replaceAll('\\\n', '')
    .replaceAll(/\$\{entity-(?:npc|item|scenery):([^}]*)\}/gu, '$1');
  return plain(resolved).slice(0, 48);
}

function hasRoom(
  lines: readonly string[],
  room: { readonly title: string; readonly description: ConditionalText },
): boolean {
  const rendered = lines.map((line) => plain(line));
  const descriptionStart = resolvedDescriptionStart(room);
  return (
    rendered.includes(room.title) &&
    rendered.some((line) => line.includes(descriptionStart))
  );
}

afterEach(() => {
  restoreDocument();
});

describe('I-01 application seam (application-and-ui.md §4, §4.1; storage-schema.md §11)', () => {
  it('I-01: a successful import publishes one batch with the restored room before exactly one Game imported. notice', () => {
    const { game, bus, storage } = authoredGame({
      state: authoredState({ roomId: LIVE_ROOM_ID }),
    });
    const batchesBefore = bus.batches.length;
    const writesBefore = storage.writes.length;
    const snapshotBefore = storage.snapshot();

    const result = game.importSave(validImportText());

    expect(result.ok).toBe(true);
    expect(bus.batches).toHaveLength(batchesBefore + 1);
    const events: readonly GameEvent[] = bus.batches.at(-1) ?? [];
    expect(eventTypes(events)).toEqual(['room-entered', 'message']);
    expect(events[0]).toMatchObject({
      type: 'room-entered',
      room: { id: IMPORTED_ROOM_ID },
    });
    expect(events).toContainEqual({ type: 'message', text: IMPORTED_NOTICE });
    expect(
      messageTexts(events).filter((text) => text === IMPORTED_NOTICE),
    ).toHaveLength(1);
    expect(game.getViewData().position.roomId).toBe(IMPORTED_ROOM_ID);
    expect(storage.writes).toHaveLength(writesBefore);
    expect(storage.snapshot()).toEqual(snapshotBefore);
  });

  it('I-01: a failed import publishes only the engine-owned failure notice and no room event, leaving state and storage untouched', () => {
    const { game, bus, storage } = authoredGame({
      state: authoredState({ roomId: LIVE_ROOM_ID, turn: 5 }),
    });
    game.save();
    storage.write(QUARANTINE_KEY, 'kept for manual inspection');
    const before = game.getViewData();
    const snapshotBefore = storage.snapshot();
    const writesBefore = storage.writes.length;
    const batchesBefore = bus.batches.length;

    const result = game.importSave('{ not json');

    expect(result.ok).toBe(false);
    expect(bus.batches).toHaveLength(batchesBefore + 1);
    const events: readonly GameEvent[] = bus.batches.at(-1) ?? [];
    expect(eventTypes(events)).not.toContain('room-entered');
    expect(messageTexts(events)).toEqual([IMPORT_FAILURE]);
    expect(game.getViewData().position.roomId).toBe(before.position.roomId);
    expect(game.getViewData().turn).toBe(before.turn);
    expect(storage.writes).toHaveLength(writesBefore);
    expect(storage.snapshot()).toEqual(snapshotBefore);
  });
});

describe('I-01 browser-facing transcript seam (application-and-ui.md §6.1, §7.1)', () => {
  it('I-01: the Import button leaves only the imported room in the transcript with exactly one notice', async () => {
    installFakeDocument();
    const fixture: Fixture = authoredGame({
      state: authoredState({ roomId: LIVE_ROOM_ID }),
    });
    const gameWindow = mountWindow(fixture, async () => validImportText());
    fixture.game.newGame();

    const live = roomOf(LIVE_ROOM_ID);
    const imported = roomOf(IMPORTED_ROOM_ID);
    expect(hasRoom(logLines(gameWindow.element), live)).toBe(true);

    findButton(asFake(gameWindow.element), 'Import').click();
    await flush();

    const after = logLines(gameWindow.element);
    expect(hasRoom(after, imported)).toBe(true);
    expect(after.filter((line) => line === IMPORTED_NOTICE)).toHaveLength(1);
    expect(after.some((line) => plain(line).includes(live.title))).toBe(false);
    expect(hasRoom(after, live)).toBe(false);
  });

  it('I-01: repeating the same import keeps one notice and one imported room entry', async () => {
    installFakeDocument();
    const fixture: Fixture = authoredGame({
      state: authoredState({ roomId: LIVE_ROOM_ID }),
    });
    const gameWindow = mountWindow(fixture, async () => validImportText());
    fixture.game.newGame();
    const live = roomOf(LIVE_ROOM_ID);

    const importButton = findButton(asFake(gameWindow.element), 'Import');
    importButton.click();
    await flush();
    importButton.click();
    await flush();

    const after = logLines(gameWindow.element);
    expect(after.filter((line) => line === IMPORTED_NOTICE)).toHaveLength(1);
    expect(hasRoom(after, roomOf(IMPORTED_ROOM_ID))).toBe(true);
    expect(hasRoom(after, live)).toBe(false);
    expect(fixture.game.getViewData().position.roomId).toBe(IMPORTED_ROOM_ID);
  });

  it('I-01: an invalid-JSON import keeps the pre-import transcript and adds one failure notice', async () => {
    installFakeDocument();
    const fixture: Fixture = authoredGame({
      state: authoredState({ roomId: LIVE_ROOM_ID }),
    });
    const gameWindow = mountWindow(fixture, async () => '{ not json');
    fixture.game.newGame();
    const before = logLines(gameWindow.element);
    const snapshotBefore = fixture.storage.snapshot();

    findButton(asFake(gameWindow.element), 'Import').click();
    await flush();

    const after = logLines(gameWindow.element);
    expect(after.slice(0, before.length)).toEqual(before);
    expect(after.filter((line) => line === IMPORT_FAILURE)).toHaveLength(1);
    expect(after).not.toContain(IMPORTED_NOTICE);
    expect(statusText(gameWindow.element)).toBe(
      loadFailureMessage('invalid-json'),
    );
    expect(fixture.game.getViewData().position.roomId).toBe(LIVE_ROOM_ID);
    expect(fixture.storage.snapshot()).toEqual(snapshotBefore);
  });

  it('I-01: an invalid-shape import keeps the pre-import transcript and adds one failure notice', async () => {
    installFakeDocument();
    const fixture: Fixture = authoredGame({
      state: authoredState({ roomId: LIVE_ROOM_ID }),
    });
    const invalidShape = JSON.stringify({
      version: 1,
      savedAt: '2026-11-24T12:06:00.000Z',
      state: {},
    });
    const gameWindow = mountWindow(fixture, async () => invalidShape);
    fixture.game.newGame();
    const before = logLines(gameWindow.element);

    findButton(asFake(gameWindow.element), 'Import').click();
    await flush();

    const after = logLines(gameWindow.element);
    expect(after.slice(0, before.length)).toEqual(before);
    expect(after.filter((line) => line === IMPORT_FAILURE)).toHaveLength(1);
    expect(after).not.toContain(IMPORTED_NOTICE);
    expect(statusText(gameWindow.element)).toBe(
      loadFailureMessage('invalid-shape'),
    );
    expect(fixture.game.getViewData().position.roomId).toBe(LIVE_ROOM_ID);
  });
});
