// W7 browser evidence for the accepted V4 trace in docs/content/walkthrough.md.
// Non-quiz expectations are never weakened to match broken output.
import { expect, test, type Page } from 'playwright/test';
import { areas } from '../src/content/authored/areas';
import { hazards } from '../src/content/authored/hazards';
import {
  expectHazardOutcome,
  hazardAnnouncement,
} from './w7-hazard-assertions';
import type { Position } from '../src/types/domain';
import {
  SAVE_KEY,
  reachRelayHall,
  readStorage,
  seedStorage,
  startNewGame,
  submit,
  transcript,
  watchConsole,
} from './helpers';

test.beforeEach(async ({ page }) => {
  await seedStorage(page);
});

// Later-area traces begin after the accepted Assistance Ward orientation
// (docs/content/topics/assistance-ward.md §8/§10): hub east/north are gated on
// `tutorial-complete`, produced by puzzle-calibrate-assistance. Take a real New
// Game save so every authored room/item reference is present, add only that
// flag, then continue from it. Every trace step, expectation and assertion
// below stays unchanged.
async function continueFromCompletedWard(page: Page): Promise<void> {
  await startNewGame(page);
  await submit(page, 'save');
  await expect.poll(() => readStorage(page, SAVE_KEY)).not.toBeNull();
  const raw = await readStorage(page, SAVE_KEY);
  if (raw === null) throw new Error('New Game did not write a save');
  const envelope = JSON.parse(raw) as {
    readonly version: number;
    readonly savedAt: string;
    readonly state: Record<string, unknown>;
  };
  await seedStorage(page, {
    save: JSON.stringify({
      ...envelope,
      state: {
        ...envelope.state,
        // Group 4: the hub ports open on the ward calibration mark alone.
        flags: { 'tutorial-complete': true },
      },
    }),
  });
  await page.goto('./');
  await expect(page.getByRole('button', { name: 'Continue' })).toBeEnabled();
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.locator('.workspace')).toBeVisible();
}

interface PlayerView {
  readonly position: Position;
  readonly inventory: readonly string[];
  readonly lives: number;
}

type Owner = { readonly inventory: readonly string[] };

// prettier-ignore
interface SavedState {
  readonly player: PlayerView;
  readonly status: string;
  readonly flags: Readonly<Record<string, boolean>>;
  readonly rooms: Readonly<Record<string, Owner>>;
  readonly npcs: Readonly<Record<string, Owner>>;
  readonly puzzles: Readonly<Record<string, { readonly phase: string }>>;
  readonly progress: readonly {
    readonly worldId: string; readonly areaId: string;
    readonly visitedRooms: readonly string[]; readonly completedTopics: readonly string[];
    readonly earnedScore: number; readonly maxScore: number;
  }[];
}

interface TraceStep {
  readonly raw: string;
  readonly entry?: readonly [title: string, description: string, exits: string];
  readonly flags?: readonly string[];
  readonly puzzles?: readonly string[];
  readonly solvedPuzzles?: readonly string[];
  readonly transfer?: string;
  readonly owner?: readonly [itemId: string, owners: readonly string[]];
  readonly singleOwner?: string;
  readonly rejected?: readonly string[];
  readonly item?: string;
  readonly position?: readonly [roomId: string, lives: number];
  readonly hazard?: string;
  readonly noHazard?: string;
  readonly blocked?: string;
  readonly topic?: string;
}

// Groups 4 and 8: the Relay Tower's non-quiz chain uses these authored flags
// and its nine unsolved-by-quiz puzzles (all other puzzles need teaching).
// prettier-ignore
const GATE_FLAGS = ['type-sorted', 'boolean-bit-linked', 'counting-done', 'integer-binary-linked', 'glyphs-verified', 'mosaic-framed', 'marks-done', 'wave-sampled', 'capacity-sealed', 'signals-done', 'archive-packed', 'ratio-size-units'] as const;
// prettier-ignore
const NON_QUIZ_PUZZLES = ['puzzle-bin-the-values', 'puzzle-tally-the-carries', 'puzzle-verify-the-glyphs', 'puzzle-frame-the-mosaic', 'puzzle-file-the-marks', 'puzzle-sample-the-wave', 'puzzle-climb-the-ladder', 'puzzle-sign-the-signals', 'puzzle-bale-the-archive'] as const;

async function savedGame(page: Page): Promise<SavedState> {
  await submit(page, 'save');
  await expect.poll(() => readStorage(page, SAVE_KEY)).not.toBeNull();
  const raw = await readStorage(page, SAVE_KEY);
  if (raw === null) throw new Error('Save was not written');
  return (JSON.parse(raw) as { state: SavedState }).state;
}

async function savedPlayer(page: Page): Promise<PlayerView> {
  const state = await savedGame(page);
  return state.player;
}

async function command(page: Page, raw: string): Promise<string[]> {
  const before = await page.locator('.output-log > div').count();
  await submit(page, raw);
  await page.waitForFunction(
    ({ commandText, lineCount }) => {
      const lines = [...document.querySelectorAll('.output-log > div')];
      return lines
        .slice(lineCount)
        .some((line) => line.textContent === `> ${commandText}`);
    },
    { commandText: raw, lineCount: before },
  );
  const lines = await transcript(page);
  return lines.slice(before);
}

function joined(lines: readonly string[]): string {
  return lines.join('\n');
}

// prettier-ignore
function expectEntry(lines: readonly string[], title: string, description: string, exits: string): void {
  const text = joined(lines);
  expect(text).toContain(title);
  expect(text).toContain(description);
  expect(text).toContain(`Exits: ${exits}`);
}

// prettier-ignore
async function enter(page: Page, direction: string, title: string, description: string, exits: string): Promise<string[]> {
  const lines = await command(page, direction);
  expectEntry(lines, title, description, exits);
  return lines;
}

// prettier-ignore
async function expectFlags(page: Page, flags: readonly string[]): Promise<void> {
  if (flags.length === 0) return;
  const state = await savedGame(page);
  for (const flag of flags) expect(state.flags[flag]).toBe(true);
}

function expectPuzzle(lines: readonly string[], puzzleId: string): void {
  // Issue 22 supersedes the old `Puzzle <id> solved` transcript line: the
  // solve is confirmed by the flags already checked in runStep, and the
  // friendly topic-completed line is the only completion wording now rendered.
  expect(
    lines.some((line) => line.startsWith(`Puzzle ${puzzleId} solved`)),
  ).toBe(false);
  expect(lines.some((line) => line.startsWith('Topic completed: '))).toBe(true);
}

// prettier-ignore
async function expectPosition(page: Page, roomId: string, lives?: number): Promise<void> {
  const player = await savedPlayer(page);
  expect(player.position.roomId).toBe(roomId);
  if (lives !== undefined) expect(player.lives).toBe(lives);
}

function ownersOf(state: SavedState, itemId: string): string[] {
  return [
    ...(state.player.inventory.includes(itemId) ? ['player'] : []),
    ...Object.entries(state.rooms)
      .filter(([, room]) => room.inventory.includes(itemId))
      .map(([roomId]) => roomId),
    ...Object.entries(state.npcs)
      .filter(([, npc]) => npc.inventory.includes(itemId))
      .map(([actorId]) => actorId),
  ];
}

// prettier-ignore
async function expectOwners(page: Page, itemId: string, expected: readonly string[]): Promise<void> {
  const state = await savedGame(page);
  expect(ownersOf(state, itemId)).toEqual(expected);
}

async function expectTransfer(page: Page, step: TraceStep): Promise<void> {
  if (step.transfer === undefined) return;
  const itemId = step.owner?.[0] ?? step.singleOwner;
  if (itemId === undefined) throw new Error(`No item ID for ${step.transfer}`);
  const owners = ownersOf(await savedGame(page), itemId);
  expect(owners).not.toContain('player');
  expect(owners).toHaveLength(1);
}

// Later puzzles on an already-completed topic have no second completion line;
// assert their persisted solve phase instead (Group 8).
async function expectSolvedPuzzles(
  page: Page,
  puzzleIds: readonly string[] | undefined,
): Promise<void> {
  if (puzzleIds === undefined) return;
  const state = await savedGame(page);
  for (const puzzleId of puzzleIds)
    expect(state.puzzles[puzzleId]?.phase).toBe('solved');
}

// prettier-ignore
async function runStep(page: Page, step: TraceStep): Promise<string[]> {
  const lines = await command(page, step.raw);
  if (step.entry !== undefined) expectEntry(lines, ...step.entry);
  await expectFlags(page, step.flags ?? []);
  const puzzles = step.puzzles ?? [];
  for (const puzzleId of puzzles) expectPuzzle(lines, puzzleId);
  await expectSolvedPuzzles(page, step.solvedPuzzles);
  await expectTransfer(page, step);
  if (step.owner !== undefined) await expectOwners(page, ...step.owner);
  if (step.singleOwner !== undefined) {
    const state = await savedGame(page);
    const owners = ownersOf(state, step.singleOwner);
    expect(owners).toHaveLength(1);
    expect(owners[0]).not.toBe('player');
  }
  if (step.rejected !== undefined) {
    const state = await savedGame(page);
    expect(lines.slice(1).some((line) => line.trim().length > 0)).toBe(true);
    for (const flag of step.rejected) expect(state.flags[flag]).not.toBe(true);
    expect(lines.some((line) => line.includes(' = true.'))).toBe(false);
    expect(lines.some((line) => line.includes(' moved '))).toBe(false);
    expect(lines.some((line) => line.startsWith('Puzzle '))).toBe(false);
    expect(lines.some((line) => line.startsWith('Score ('))).toBe(false);
  }
  if (step.item !== undefined) {
    const player = await savedPlayer(page);
    expect(player.inventory).toContain(step.item);
  }
  if (step.position !== undefined) await expectPosition(page, ...step.position);
  if (step.hazard !== undefined) expectHazardOutcome(lines, step);
  if (step.noHazard !== undefined) expect(lines.some((l) => l.includes(step.noHazard ?? ''))).toBe(false);
  if (step.blocked !== undefined) expect(joined(lines)).toContain(step.blocked);
  if (step.topic !== undefined) expect(lines).toContain(step.topic);
  return lines;
}

// prettier-ignore
async function expectAreaConsistency(page: Page, state: SavedState): Promise<void> {
  const areaById = new Map(areas.map((area) => [area.id, area]));
  for (const progress of state.progress) {
    const area = areaById.get(progress.areaId); if (area === undefined) throw new Error(`Unknown saved area ${progress.areaId}`);
    const visited = new Set(progress.visitedRooms);
    expect(visited.size).toBe(progress.visitedRooms.length);
    expect(visited.size).toBeLessThanOrEqual(area.roomIds.length);
    expect([...visited].every((roomId) => area.roomIds.includes(roomId))).toBe(true);
  }
  const current = state.progress.find((row) => row.areaId === state.player.position.areaId); if (current === undefined) throw new Error(`No saved progress for ${state.player.position.areaId}`);
  const currentArea = areaById.get(current.areaId); if (currentArea === undefined) throw new Error(`Unknown saved area ${current.areaId}`);
  const lines = await page.locator('.score-panel > div').allTextContents(); const shown = lines.filter((line) => areas.some((area) => line.endsWith(` — ${area.name}`)));
  expect(shown).toHaveLength(1); expect(shown[0]).toContain(currentArea.name);
  expect(lines.filter((line) => line === `Score: ${current.earnedScore} / ${current.maxScore}`)).toHaveLength(1);
  expect(lines.filter((line) => line.startsWith('Rooms visited:'))).toEqual([`Rooms visited: ${new Set(current.visitedRooms).size} / ${currentArea.roomIds.length}`]);
  expect(state.progress.filter((row) => row.areaId !== current.areaId).every((row) => shown.every((line) => !line.endsWith(` — ${areaById.get(row.areaId)?.name ?? ''}`)))).toBe(true);
}

// prettier-ignore
test('W7 Beat A — clean boot reaches room-arrival with transcript and score panel', async ({ page }) => {
  const errors = watchConsole(page);
  await page.goto('./');
  await expect(page.getByRole('button', { name: 'Continue' })).toBeDisabled();
  await expect(page.getByRole('button', { name: 'New Game' })).toBeEnabled();
  await page.getByRole('button', { name: 'New Game' }).click();
  await expect(page.locator('.workspace')).toBeVisible();
  const lines = await transcript(page);
  expectEntry(lines, 'The Arrival Bay', 'attention not satisfied', 'east');
  expect(joined(lines)).toContain('An east route glows.');
  await expect(page.locator('.score-panel')).toContainText('Score: 0');
  await expect(page.locator('.score-panel')).toContainText('Lives: 3');
  const player = await savedPlayer(page);
  expect(player.position).toEqual({
    worldId: 'world-wjec-gcse-computer-science-2025-spec',
    areaId: 'area-entry-interface',
    roomId: 'room-arrival',
  });
  expect(player.inventory).toEqual([]);
  expect(player.lives).toBe(3);
  expect(errors()).toEqual([]);
});

// prettier-ignore
test('W7 verified flow — echo, output and up/down history', async ({ page }) => {
  await startNewGame(page);
  await submit(page, 'inventory');
  const lines = await transcript(page);
  expect(lines).toContain('> inventory');
  const echoAt = lines.indexOf('> inventory');
  expect(
    lines
      .slice(echoAt + 1)
      .join('\n')
      .trim().length,
  ).toBeGreaterThan(0);
  const input = page.getByRole('textbox', { name: 'Command' });
  await input.press('ArrowUp');
  await expect(input).toHaveValue('inventory');
  await input.press('ArrowDown');
  await expect(input).toHaveValue('');
});

// prettier-ignore
test('W7 Beat B — AI topics answer in room-arrival and stay room-scoped', async ({ page }) => {
  const errors = watchConsole(page);
  await startNewGame(page);
  const why = await command(page, 'ask ai about why here');
  expect(joined(why)).toContain("You've been pulled into the machine's world");
  expect(joined(why)).toContain('shown me you understand every topic in Unit 1');
  await expect(page.locator('.conversation-panel')).toBeVisible();
  await expect(page.locator('.conversation-panel')).toContainText(
    'Talking with',
  );
  const failure = await command(page, 'ask ai about fail');
  expect(joined(failure)).toContain('Programmers use it to silence a command');
  expect(joined(failure)).toContain("I'd be sorry to see you there");
  const verdict = await command(page, 'ask ai about verdict');
  expect(joined(verdict)).toContain(
    "I can see you haven't been paying attention in computer science",
  );
  await command(page, 'east');
  await expect(page.locator('.conversation-panel')).toBeHidden();
  const whyAtHub = await command(page, 'ask ai about why here');
  expect(joined(whyAtHub)).not.toContain(
    "You've been pulled into the machine's world",
  );
  expect(joined(whyAtHub)).toContain(
    "Computer science hasn't had your full attention",
  );
  const failureAtHub = await command(page, 'ask ai about fail');
  expect(joined(failureAtHub)).not.toContain(
    'Programmers use it to silence a command',
  );
  expect(joined(failureAtHub)).toContain(
    'The east route leads to the Network Hub',
  );
  const globalTopic = await command(page, 'ask ai about unit two');
  expect(joined(globalTopic)).toContain('A fresh sheet lists what comes next');
  expect(errors()).toEqual([]);
});

// prettier-ignore
test('W7 Beat C — hub route text and scoped escape topic', async ({ page }) => {
  const errors = watchConsole(page);
  await continueFromCompletedWard(page);
  const hub = await enter(
    page,
    'east',
    'The Network Hub',
    'The hub copies every packet to every port',
    'west, east, north, south',
  );
  expect(joined(hub)).toContain('A port label clings to the east socket');
  expect(joined(hub)).not.toContain('switches-set');
  await expectPosition(page, 'room-network-hub', 3);
  const escape = await command(page, 'ask ai about escape');
  expect(joined(escape)).toContain('The south route is always open. It leads into the Assistance Ward, a safe checkpoint');
  expect(joined(escape)).toContain("The east and north teaching ports wait for the ward's completion mark.");
  expect(joined(escape)).toContain('Take south. Let the ward write the mark.');
  const whyAtHub = await command(page, 'ask ai about why here');
  expect(joined(whyAtHub)).not.toContain(
    "You've been pulled into the machine's world",
  );
  expect(joined(whyAtHub)).toContain(
    "Computer science hasn't had your full attention",
  );
  // Group 4: the interface detour is retired. The hub has four live exits and
  // no `in` port, so the beat ends with the hub card unchanged.
  await expectPosition(page, 'room-network-hub', 3);
  expect(errors()).toEqual([]);
});

// prettier-ignore
test('W7 Beat E — overheat follows room text, fires once and safe re-entry is calm', async ({ page }) => {
  const errors = watchConsole(page);
  await continueFromCompletedWard(page);
  // The canonical east route is arrival, hub, Lexicon Dome, Relay Dock.
  await command(page, 'east');
  await command(page, 'east');
  await command(page, 'east');
  // Group 1/4: dock then up without the winding key triggers the overheat and
  // returns the player to the Relay Hall.
  const lines = await enter(
    page,
    'up',
    'The Switch Gallery',
    'Heat haze off the racks and faster clicks',
    'down, up',
  );
  const overheatAnnouncement = hazardAnnouncement('hazard-relay-overheat');
  expect(lines.some((line) => line.startsWith('Hazard hazard-relay-overheat:'))).toBe(false);
  expect(lines.some((line) => line.startsWith('Hazard '))).toBe(false);
  expect(lines).toContain(overheatAnnouncement);
  expect(lines).toContain('Lives: 2.');
  expect(lines.indexOf('The Switch Gallery')).toBeLessThan(
    lines.indexOf(overheatAnnouncement),
  );
  await expectPosition(page, 'room-relay-hall', 2);
  const reentry = await enter(
    page,
    'down',
    'The Switch Gallery',
    'Heat haze off the racks and faster clicks',
    'down, up',
  );
  expect(reentry.some((line) => line.includes('hazard-relay-overheat'))).toBe(
    false,
  );
  expect(reentry).not.toContain(overheatAnnouncement);
  await expectPosition(page, 'room-switch-gallery', 2);
  expect(errors()).toEqual([]);
});

// prettier-ignore
test('W7 non-quiz trace — room text, item actions and the Relay Tower gates', async ({ page }) => {
  const errors = watchConsole(page);
  await continueFromCompletedWard(page);
  await command(page, 'east');
  // Group 1: the winding key prevents the entry hazard and the engineer's
  // rehearsal opens the arch to the hall. The quiz itself is out of scope.
  // The arrival step flag drives the two east hops from the hub through the
  // Lexicon Dome to the Relay Dock before the gallery and hall sequence.
  await reachRelayHall(page, true);
  const hallEntry = ['The Relay Hall', 'A route diagram painted on the floor shows five arches', 'down, north, east, south, in'] as const;
  const deckEntry = ['The Counting Deck', 'A stuck lamp drips spare ones into a tray', 'south'] as const;
  const racksEntry = ['The Mark Racks', 'A glyph corner missing and grey dust', 'west'] as const;
  const vaultEntry = ['The Signal Vault', 'Flaking labels and a dry smell', 'north'] as const;
  const loftEntry = ['The Archive Loft', 'The gloom of the archive loft', 'out, west'] as const;
  // prettier-ignore
  const steps: readonly TraceStep[] = [
    { raw: 'east', blocked: 'The east arch stays shut.', position: ['room-relay-hall', 3] },
    { raw: 'south', blocked: 'The south arch stays shut.', position: ['room-relay-hall', 3] },
    { raw: 'in', blocked: 'The lift door stays shut.', position: ['room-relay-hall', 3] },
    { raw: 'take type legend', item: 'item-type-legend' },
    { raw: 'use type legend on bin rack', flags: ['type-sorted'] },
    { raw: 'take boolean type tag', item: 'item-boolean-type-tag' },
    { raw: 'take carry token', item: 'item-carry-token' },
    { raw: 'down', entry: ['The Switch Gallery', 'Heat haze off the racks', 'down, up'], noHazard: 'hazard-relay-overheat' },
    { raw: 'use boolean type tag on training bit switch', flags: ['boolean-bit-linked'], puzzles: ['puzzle-bin-the-values'] },
    { raw: 'up', entry: hallEntry },
    { raw: 'north', entry: deckEntry },
    { raw: 'take integer type tag', item: 'item-integer-type-tag' },
    { raw: 'use carry token on carry lamp', flags: ['counting-done'] },
    { raw: 'south', entry: hallEntry },
    { raw: 'use integer type tag on bin rack', flags: ['integer-binary-linked'], puzzles: ['puzzle-tally-the-carries'] },
    { raw: 'east', entry: racksEntry },
    { raw: 'take stamp pad', item: 'item-stamp-pad' },
    { raw: 'take glyph tile', item: 'item-glyph-tile' },
    { raw: 'take character code slip', item: 'item-character-code-slip' },
    { raw: 'take colour code chip', item: 'item-colour-code-chip' },
    { raw: 'take capacity rule', item: 'item-capacity-rule' },
    { raw: 'use stamp pad on glyph tile', flags: ['glyphs-verified'] },
    { raw: 'use glyph tile on mosaic frame', flags: ['mosaic-framed', 'marks-done'], puzzles: ['puzzle-file-the-marks'] },
    { raw: 'west', entry: hallEntry },
    { raw: 'north', entry: deckEntry },
    { raw: 'use character code slip on tally rod', flags: ['character-code-binary'], solvedPuzzles: ['puzzle-verify-the-glyphs'] },
    { raw: 'use colour code chip on tally rod', flags: ['pixel-colour-binary'], puzzles: ['puzzle-frame-the-mosaic'] },
    { raw: 'south', entry: hallEntry },
    { raw: 'east', entry: racksEntry },
    { raw: 'west', entry: hallEntry },
    { raw: 'south', entry: vaultEntry },
    { raw: 'take tone wedge', item: 'item-tone-wedge' },
    { raw: 'take depth comparison card', item: 'item-depth-comparison-card' },
    { raw: 'take capacity comparison slip', item: 'item-capacity-comparison-slip' },
    { raw: 'use tone wedge on sound bench', flags: ['wave-sampled'] },
    { raw: 'use capacity rule on capacity ladder', flags: ['capacity-sealed', 'signals-done'], puzzles: ['puzzle-sign-the-signals'] },
    { raw: 'north', entry: hallEntry },
    { raw: 'east', entry: racksEntry },
    { raw: 'use depth comparison card on glyph tile', flags: ['bit-depth-sound-image'], solvedPuzzles: ['puzzle-sample-the-wave'] },
    { raw: 'use capacity comparison slip on mosaic frame', flags: ['storage-units-image'], puzzles: ['puzzle-climb-the-ladder'] },
    { raw: 'west', entry: hallEntry },
    { raw: 'in', entry: loftEntry },
    { raw: 'west', blocked: 'The west port stays dark.', position: ['room-archive-loft', 3] },
    { raw: 'take bale cord', item: 'item-bale-cord' },
    { raw: 'take ratio measure', item: 'item-ratio-measure' },
    { raw: 'use bale cord on bale press', flags: ['archive-packed'] },
    { raw: 'out', entry: hallEntry },
    { raw: 'south', entry: vaultEntry },
    { raw: 'use ratio measure on capacity ladder', flags: ['ratio-size-units'], puzzles: ['puzzle-bale-the-archive'] },
    { raw: 'north', entry: hallEntry },
    { raw: 'in', entry: loftEntry },
    // The loft's west port opens into the Lexicon Dome; one more west reaches
    // the Network Hub on the canonical route.
    { raw: 'west', entry: ['The Lexicon Dome', 'The mind map has no centre and no bottom', 'west, east'] },
    { raw: 'west', entry: ['The Network Hub', 'The hub copies every packet to every port', 'west, east, north, south'] },
  ];
  for (const step of steps) await runStep(page, step);
  const state = await savedGame(page);
  expect(state.status).toBe('playing');
  expect(state.player.lives).toBe(3);
  expect(state.player.position.areaId).toBe('area-network-hub');
  expect(state.player.position.roomId).toBe('room-network-hub');
  for (const flag of GATE_FLAGS) expect(state.flags[flag]).toBe(true);
  for (const puzzleId of NON_QUIZ_PUZZLES)
    expect(state.puzzles[puzzleId]?.phase).toBe('solved');
  const allLines = await transcript(page);
  expect(allLines.filter((line) => line.startsWith('Hazard '))).toHaveLength(0);
  for (const hazard of hazards)
    expect(allLines).not.toContain(hazardAnnouncement(hazard.id));
  expect(allLines.filter((line) => /^Lives: \d+\.$/u.test(line))).toEqual([]);
  expect(joined(allLines)).not.toContain('You have won!');
  const total = state.progress.reduce(
    (sum, entry) => sum + entry.earnedScore,
    0,
  );
  await expect(page.locator('.score-panel')).toContainText(`Score: ${total}`);
  await expectAreaConsistency(page, state);
  await page.locator('.output-log').evaluate((log) => { log.scrollTop = log.scrollHeight; });
  await page.reload();
  await expect(page.getByRole('button', { name: 'Continue' })).toBeEnabled();
  await page.getByRole('button', { name: 'Continue' }).click();
  await expectPosition(page, 'room-network-hub', 3);
  expect(errors()).toEqual([]);
});
