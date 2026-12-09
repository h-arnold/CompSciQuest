// TN-01–TN-03: the optional actor displayName through the Zod envelope, the
// canonical adapter/generator and the in-memory fixture mirror
// (content-toolchain.md §2/§5; npcs.md §2). Every card is
// an in-memory string and every collaborator is injected.
import { describe, expect, it } from 'vitest';
import { authoredGame } from '../fixtures/authored';
import {
  cardText,
  conformingCardSet,
  generatedFile,
  loadAdapt,
  loadGenerator,
  loadSchema,
  NPCS_PATH,
  parsedCard,
  parsedSet,
  withCard,
  type CardSet,
  type ParseResult,
  type ParsedCardSet,
} from '../fixtures/contentToolchain';
import { npcBundle } from '../fixtures/npcs';
import {
  CLIVE_ID,
  HAND_MATEO_LINE,
  MATEO_ID,
  messagesOf,
  transportActor,
  transportBundle,
  transportState,
  TUTOR_ID,
} from '../fixtures/transportNames';
import type { ContentBundle } from '../../src/content/ContentBundle';

const ACTORS_PATH = 'src/content/authored/actors.ts';
const ARCHIVIST_ID = 'npc-archivist';
const SCRIBE_ID = 'npc-scribe';
const DISPLAY_NAME = 'Mateo';

const ACTORS_BLOCK = `actors:
  - id: npc-archivist
    aliases: [archivist]
    initialStateId: actorstate-ready`;

const ACTORS_WITH_DISPLAY = `actors:
  - id: npc-archivist
    aliases: [archivist]
    initialStateId: actorstate-ready
    displayName: ${DISPLAY_NAME}
    authoring:
      note: Deliberate author-only note.
  - id: npc-scribe
    aliases: [scribe]
    initialStateId: actorstate-ready`;

function parsedCardSetOf(parsed: ParseResult): ParsedCardSet {
  return parsedSet(
    ...Object.entries(parsed.parsed).map(([path, data]) =>
      parsedCard(path, data),
    ),
  );
}

async function authoredCards(): Promise<{
  cards: CardSet;
  parsed: ParseResult;
}> {
  const base = conformingCardSet();
  const original = cardText(base, NPCS_PATH);
  expect(original, 'the fixture actor block must be declared').toContain(
    ACTORS_BLOCK,
  );
  const cards = withCard(
    base,
    NPCS_PATH,
    original.replace(ACTORS_BLOCK, () => ACTORS_WITH_DISPLAY),
  );
  const { parseCardSet } = await loadSchema();
  const parsed = parseCardSet(cards);
  expect(parsed.findings, 'the optional field must pass the envelope').toEqual(
    [],
  );
  return { cards, parsed };
}

describe('transport display-name authoring (application-and-ui.md §5.3)', () => {
  it('TN-01: an authored displayName is accepted while aliases stay lowercase and an omitted field stays absent', async () => {
    const { parsed } = await authoredCards();
    const cards = parsed.parsed[NPCS_PATH]?.['actors'] as
      readonly Record<string, unknown>[] | undefined;
    expect(cards?.[0]?.['displayName']).toBe(DISPLAY_NAME);
    expect(cards?.[0]?.['aliases']).toEqual(['archivist']);
    expect(cards?.[1]).not.toHaveProperty('displayName');

    const { bundleOf } = await loadAdapt();
    const bundle = bundleOf(parsedCardSetOf(parsed));
    expect(
      bundle.actors.getById(ARCHIVIST_ID),
      'the canonical actor must carry the authored form verbatim',
    ).toHaveProperty('displayName', DISPLAY_NAME);
    expect(bundle.actors.getById(ARCHIVIST_ID)?.aliases).toEqual([
      { name: 'archivist', scope: { kind: 'world' } },
    ]);
    expect(
      bundle.actors.getById(SCRIBE_ID),
      'an absent optional field must not be materialised',
    ).not.toHaveProperty('displayName');
  });

  it('TN-02: generation emits the field verbatim in declaration order, with no timestamp and no authoring key', async () => {
    const { parsed } = await authoredCards();
    const { bundleOf } = await loadAdapt();
    const bundle = bundleOf(parsedCardSetOf(parsed));
    expect(bundle.actors.getById(ARCHIVIST_ID)).toHaveProperty(
      'displayName',
      DISPLAY_NAME,
    );

    const { generateContent } = await loadGenerator();
    const generated = generateContent(parsedCardSetOf(parsed));
    expect(generated.ok, 'generation must still validate').toBe(true);
    const actorsText = generatedFile(generated.files, ACTORS_PATH);
    expect(actorsText).toContain(`"displayName":"${DISPLAY_NAME}"`);
    expect(actorsText.match(/displayName/gu) ?? []).toHaveLength(1);
    expect(
      actorsText.indexOf(ARCHIVIST_ID),
      'the authored actor must stay in declaration order',
    ).toBeLessThan(actorsText.indexOf(SCRIBE_ID));
    expect(actorsText).not.toContain('Deliberate author-only note.');
    expect(actorsText).not.toMatch(/\b20\d\d-\d\d-\d\d/u);
  });

  it('TN-03: the fixture mirror carries an optional field without forcing it on existing fixtures', () => {
    const authored = transportActor({
      id: MATEO_ID,
      aliases: ['mateo'],
      displayName: DISPLAY_NAME,
    });
    const plain = transportActor({ id: TUTOR_ID, aliases: ['the tutor'] });
    const mirrored = npcBundle({ actors: [authored, plain] });

    expect(mirrored.actors.getById(MATEO_ID)).toHaveProperty(
      'displayName',
      DISPLAY_NAME,
    );
    expect(mirrored.actors.getById(TUTOR_ID)).not.toHaveProperty('displayName');
    expect(mirrored.actors.getById(TUTOR_ID)?.aliases).toEqual([
      { name: 'the tutor', scope: { kind: 'world' } },
    ]);
    expect(npcBundle().actors.all[0]).not.toHaveProperty('displayName');

    const harness = transportBundle();
    const bundle: ContentBundle = {
      ...mirrored,
      items: harness.items,
      actorStates: harness.actorStates,
      conversationTopics: harness.conversationTopics,
    };
    const state = transportState({
      heldItems: [CLIVE_ID],
      actorIds: [MATEO_ID],
    });
    const { game } = authoredGame({ bundle, state });
    expect(messagesOf(game.submit('give mateo clive'))).toContain(
      HAND_MATEO_LINE,
    );
  });
});
