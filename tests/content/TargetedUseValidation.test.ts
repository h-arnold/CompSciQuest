// TUF-06 and TUF-07: authoring-time validation of the generic `targetedUses`
// field. Parse and validate an in-memory YAML card built here from synthetic
// literals; no YAML card under docs/content is read and nothing is written.

import { describe, expect, it } from 'vitest';
import {
  findingText,
  loadSchema,
  loadValidation,
  type Finding,
} from '../fixtures/contentToolchain';

const ROOMS_PATH = 'zone-alpha/rooms.yaml';
const TARGET_ID = 'item-fixture';
const MISSING_TARGET_ID = 'item-absent';
const BAD_KIND = 'wibble-effect';
const GOOD_EFFECTS = '- { kind: set-flag, flag: flag-alpha, value: true }';

function roomsCard(effectsLine: string, targetId: string): string {
  return `kind: area
areaId: zone-alpha
status: draft
topicIds: [topic-alpha]

definition:
  id: area-alpha
  worldId: world-alpha
  name: Area Alpha
  startRoomId: room-alpha
  lives: 3

worlds:
  - id: world-alpha
    name: World Alpha
    areaIds: [area-alpha]
    startAreaId: area-alpha
    lives: 3

rooms:
  - id: room-alpha
    title: Room Alpha
    description: A synthetic room.
    exits: []
    score: 0

items:
  - id: item-tool
    name: Synthetic tool
    aliases: [tool]
    portable: true
    description: A synthetic tool.
    initialRoom: room-alpha
    targetedUses:
      - targetId: ${targetId}
        roomId: room-alpha
        requires: [flag-gate]
        effects:
          ${effectsLine}
  - id: item-fixture
    name: Synthetic fixture
    aliases: [fixture]
    portable: false
    description: A synthetic fixture.
    initialRoom: room-alpha
`;
}

async function findingsFor(
  effectsLine: string,
  targetId: string,
): Promise<readonly Finding[]> {
  const { parseCardSet } = await loadSchema();
  const { validateCards } = await loadValidation();
  const parsed = parseCardSet({
    files: [{ path: ROOMS_PATH, text: roomsCard(effectsLine, targetId) }],
  });
  expect(parsed.findings, 'the synthetic card must parse cleanly').toEqual([]);
  return validateCards({
    cards: Object.entries(parsed.parsed).map(([path, data]) => ({
      path,
      data,
    })),
  });
}

describe('targeted-use validation (TUF-06 and TUF-07)', () => {
  it('TUF-06: a targeted-use effect outside the pinned union is named in a finding', async () => {
    const invalid = await findingsFor(`- { kind: ${BAD_KIND} }`, TARGET_ID);
    expect(findingText(invalid)).toContain(BAD_KIND);

    const control = await findingsFor(GOOD_EFFECTS, TARGET_ID);
    expect(findingText(control)).not.toContain(BAD_KIND);
    expect(
      findingText(control),
      'a pinned set-flag effect must raise no effect-kind finding',
    ).not.toMatch(/unknown effect kind/iu);
  });

  it('TUF-07: a dangling targeted-use target is named in a finding', async () => {
    const dangling = await findingsFor(GOOD_EFFECTS, MISSING_TARGET_ID);
    expect(findingText(dangling)).toContain(MISSING_TARGET_ID);

    const control = await findingsFor(GOOD_EFFECTS, TARGET_ID);
    expect(findingText(control)).not.toContain(MISSING_TARGET_ID);
  });
});
