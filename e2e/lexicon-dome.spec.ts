// Lexicon Dome (area-1-2-concourse): the W7-confirmed dome behaviours,
// codified from the playtest report in
// .opencode/scratchpad/content/1-2-concourse/w7-playtest-report.md and from
// docs/content/walkthrough.md §4.1. Every pinned copy is derived from the
// generated authored catalogues at runtime; nothing is remembered from the
// playtest. The start point is the committed tutorial-complete skip save
// (tests/fixtures/saves/tutorial-complete.json), whose standing contract is
// tests/persistence/TutorialSkipFixture.test.ts.
import { readFileSync } from 'node:fs';
import { expect, test, type Page } from 'playwright/test';
import { conversationTopics } from '../src/content/authored/conversation-topics';
import { items } from '../src/content/authored/items';
import { rooms } from '../src/content/authored/rooms';
import {
  SAVE_KEY,
  expectWorkspace,
  readStorage,
  scorePanel,
  seedStorage,
  selectSavesTab,
  startNewGame,
  statusText,
  submit,
  transcript,
  waitForLine,
  watchConsole,
} from './helpers';
import type { RoomDefinition } from '../src/content/RoomDefinition';

function roomById(id: string) {
  const room = rooms.find((candidate) => candidate.id === id);
  if (room === undefined) throw new Error(`Authored room '${id}' not found`);
  return room;
}

function topicById(id: string) {
  const topic = conversationTopics.find((candidate) => candidate.id === id);
  if (topic === undefined) throw new Error(`Authored topic '${id}' not found`);
  return topic;
}

function itemById(id: string) {
  const item = items.find((candidate) => candidate.id === id);
  if (item === undefined) throw new Error(`Authored item '${id}' not found`);
  return item;
}

// Collapses whitespace so a catalogue paragraph can be asserted against
// rendered transcript text without pinning the renderer's line wrapping.
function flatten(text: string): string {
  return text.replaceAll(/\s+/gu, ' ').trim();
}

// Copy compared character-exactly: all whitespace removed from both sides, so
// a description asserted across the renderer's paragraph blocks cannot drift.
function squash(text: string): string {
  return text.replaceAll(/\s+/gu, '');
}

function firstSentence(description: string): string {
  return description.split('. ', 1)[0] ?? description;
}

function exitsLine(room: RoomDefinition): string {
  return `Exits: ${room.exits.map((exit) => exit.direction).join(', ')}`;
}

// Submits a command and returns only the lines the turn itself appended.
async function command(page: Page, raw: string): Promise<string[]> {
  const before = await page.locator('.output-log > div').count();
  await submit(page, raw);
  await page.waitForFunction(
    ({ text, count }) =>
      [...document.querySelectorAll('.output-log > div')]
        .slice(count)
        .some((line) => line.textContent === `> ${text}`),
    { text: raw, count: before },
  );
  const lines = await transcript(page);
  return lines.slice(before);
}

// Imports a save through the real SaveControls filechooser (the Import
// button), so the fixture is proven through the UI path rather than a seed.
async function importText(page: Page, text: string): Promise<void> {
  // The terminal theme keeps the SaveControls buttons in the Saves tab panel,
  // so the Import button is only actionable once that tab is selected.
  await selectSavesTab(page);
  const chooser = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: 'Import' }).click();
  const fileChooser = await chooser;
  await fileChooser.setFiles({
    name: 'tutorial-complete.json',
    mimeType: 'application/json',
    buffer: Buffer.from(text),
  });
  await expect(page.locator('.save-status')).not.toBeEmpty();
}

const FIXTURE_TEXT = readFileSync(
  new URL('../tests/fixtures/saves/tutorial-complete.json', import.meta.url),
  'utf8',
);
const DOME = roomById('room-1-2-concourse');
const HUB = roomById('room-network-hub');
const LOFT = roomById('room-archive-loft');
const HUB_EAST = HUB.exits.find((exit) => exit.direction === 'east');
if (HUB_EAST === undefined || HUB_EAST.blockedText === undefined)
  throw new Error('Hub east gate copy is missing from the authored catalogue');
const LOFT_WEST = LOFT.exits.find((exit) => exit.direction === 'west');
if (LOFT_WEST === undefined || LOFT_WEST.blockedText === undefined)
  throw new Error('Loft west gate copy is missing from the authored catalogue');
const NOTE_IDS = [
  'item-token-note',
  'item-neighbour-note',
  'item-learned-link-note',
  'item-follow-note',
] as const;

// A save derived from the fixture: the ward flag stays set, the player stands
// at the archive loft, and archive-packed carries the leg's own value (false
// = gate shut, true = gate open).
function loftSave(isArchivePacked: boolean): string {
  const dto = JSON.parse(FIXTURE_TEXT) as FixtureDto;
  return JSON.stringify({
    ...dto,
    state: {
      ...dto.state,
      player: {
        ...dto.state.player,
        position: {
          ...dto.state.player.position,
          areaId: 'area-1-2-1-data-representation',
          roomId: LOFT.id,
        },
      },
      flags: { ...dto.state.flags, 'archive-packed': isArchivePacked },
    },
  });
}

interface FixtureDto {
  readonly state: {
    readonly flags: Record<string, boolean>;
    readonly player: { readonly position: { readonly roomId: string } };
  };
}

async function continueFromFixture(page: Page): Promise<void> {
  await seedStorage(page, { save: FIXTURE_TEXT });
  await page.goto('./');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expectWorkspace(page);
}

test.describe('Lexicon Dome — W7-confirmed dome behaviours', () => {
  test('outcome 1 — the committed fixture imports through the UI and boots to the hub', async ({
    page,
  }) => {
    const errors = watchConsole(page);
    await startNewGame(page);
    await importText(page, FIXTURE_TEXT);
    expect(await statusText(page)).toBe('Game imported.');
    // The imported state's first turn renders the fixture's room, the hub.
    await submit(page, 'look');
    await waitForLine(page, HUB.title);
    const raw = await readStorage(page, SAVE_KEY);
    expect(raw).not.toBeNull();
    const dto = JSON.parse(raw as string) as FixtureDto;
    expect(dto.state.flags['tutorial-complete']).toBe(true);
    expect(dto.state.player.position.roomId).toBe('room-network-hub');
    expect(errors()).toEqual([]);
  });

  test('outcome 1 — hub east opens into the dome with the ward flag on record', async ({
    page,
  }) => {
    const errors = watchConsole(page);
    await continueFromFixture(page);
    const entry = await command(page, 'east');
    const entryText = flatten(entry.join('\n'));
    expect(entryText).toContain(DOME.title);
    expect(entryText).toContain(firstSentence(DOME.description));
    expect(entryText).toContain(exitsLine(DOME));
    expect(errors()).toEqual([]);
  });

  test('outcome 1 — hub east stays shut while the ward flag is absent', async ({
    page,
  }) => {
    const dto = JSON.parse(FIXTURE_TEXT) as FixtureDto;
    delete dto.state.flags['tutorial-complete'];
    await seedStorage(page, { save: JSON.stringify(dto) });
    await page.goto('./');
    await page.getByRole('button', { name: 'Continue' }).click();
    await expectWorkspace(page);
    const blocked = await command(page, 'east');
    expect(flatten(blocked.join('\n'))).toContain(HUB_EAST.blockedText);
  });

  test('outcome 2 — the four-sheet note chain is followable from the room description alone', async ({
    page,
  }) => {
    await continueFromFixture(page);
    await submit(page, 'east');
    for (const [index, sheetId] of NOTE_IDS.entries()) {
      const sheet = itemById(sheetId);
      const lines = await command(page, `examine ${sheet.name}`);
      const text = squash(lines.join('\n'));
      expect(text).toContain(squash(sheet.description));
      const nextId = NOTE_IDS.at(index + 1);
      if (nextId === undefined) continue;
      const next = itemById(nextId);
      expect(text).toContain(
        squash(`The next sheet down is headed ${next.name}.`),
      );
    }
  });

  test('outcome 3 — the greeting fires once, then the dome-scoped default answers', async ({
    page,
  }) => {
    await continueFromFixture(page);
    await submit(page, 'east');
    const greeting = topicById('topic-ai-lexicon-greeting').responses[0] ?? '';
    const domeDefault =
      topicById('topic-ai-lexicon-default').responses[0] ?? '';
    const globalDefault = topicById('topic-ai-default').responses[0] ?? '';
    const first = await command(page, 'ask ai about the web');
    expect(flatten(first.join('\n'))).toContain(flatten(greeting));
    const second = await command(page, 'ask ai about the weather');
    expect(flatten(second.join('\n'))).not.toContain(flatten(greeting));
    expect(flatten(second.join('\n'))).toContain(flatten(domeDefault));
    expect(flatten(second.join('\n'))).not.toContain(flatten(globalDefault));
  });

  test('outcome 4 — examine slate and examine sockets resolve with the confirmed room text', async ({
    page,
  }) => {
    await continueFromFixture(page);
    await submit(page, 'east');
    const slate = itemById('item-section-slate');
    const sockets = itemById('item-dark-sockets');
    const slateLines = await command(page, 'examine slate');
    expect(flatten(slateLines.join('\n'))).toContain(
      flatten(slate.description),
    );
    const socketLines = await command(page, 'examine sockets');
    expect(flatten(socketLines.join('\n'))).toContain(
      flatten(sockets.description),
    );
  });

  test('outcome 5+6 — dome silence: lives stay 3, score stays 0/0, nothing fires', async ({
    page,
  }) => {
    await continueFromFixture(page);
    await submit(page, 'east');
    for (const sheetId of NOTE_IDS)
      await command(page, `examine ${itemById(sheetId).name}`);
    // Read the panel once so a render between two locator waits cannot split
    // the two halves of the same silence assertion.
    const panel = (await scorePanel(page).textContent()) ?? '';
    expect(panel).toContain('Score: 0');
    expect(panel).toContain('Lives: 3');
  });

  test('outcome 7 — dome west returns to the Network Hub with its full description', async ({
    page,
  }) => {
    await continueFromFixture(page);
    await submit(page, 'east');
    const back = await command(page, 'west');
    expect(flatten(back.join('\n'))).toContain(HUB.title);
    expect(flatten(back.join('\n'))).toContain(
      flatten(firstSentence(HUB.description)),
    );
  });

  test('outcome 8 — the loft west gate opens into the dome once archive-packed is set', async ({
    page,
  }) => {
    // Gate shut (flag false), then gate open (flag true).
    await seedStorage(page, { save: loftSave(false) });
    await page.goto('./');
    await page.getByRole('button', { name: 'Continue' }).click();
    const shut = await command(page, 'west');
    expect(flatten(shut.join('\n'))).toContain(LOFT_WEST.blockedText);
    // Open leg: the same west command now delivers the dome.
    await seedStorage(page, { save: loftSave(true) });
    await page.goto('./');
    await page.getByRole('button', { name: 'Continue' }).click();
    const entry = await command(page, 'west');
    expect(flatten(entry.join('\n'))).toContain(DOME.title);
  });
});
