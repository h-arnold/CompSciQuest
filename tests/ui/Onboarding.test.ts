// Contract for the onboarding title overlay and the boot transcript. The title
// copy is the approved wording held in DEFAULT_TITLE_COPY, and the transcript
// starts empty: the first published batch is the first log entry. Canonical
// layout: application-and-ui.md §2 and §7.1.
import { afterEach, describe, expect, it } from 'vitest';
import { DEFAULT_TITLE_COPY, TitleScreen } from '../../src/ui/TitleScreen';
import { makeEnvelope } from '../fixtures/persistence';
import {
  findButton,
  findByClass,
  findFirstByClass,
  installFakeDocument,
  loadBootstrap,
  restoreDocument,
  runBootstrap,
  type Bootstrap,
  type BootstrapDependencies,
  type FakeElement,
} from '../fixtures/ui';
import { makeBootSetup } from '../fixtures/uiSetup';

afterEach(restoreDocument);

// User-approved title copy. Paragraphs are separated by literal newlines.
const APPROVED_OBJECTIVE = [
  'Another Computer Science lesson. You sit down. Your AI tutor says hello, because it always says hello. At the front of the room, your teacher slurps his coffee and scrolls through Reddit with the peaceful expression of a man who has outsourced his job.',
  'Then he looks at the shelf behind his desk. It is empty. No rubber ducks. No resin ducks. No wooden ducks on their little wheels. Not even the one in wellies that nobody was allowed to touch.',
  '"Which of you," the teacher says, "stole my collection?"',
  'You put up your hand and answer. It is the wrong answer. You know that before you finish it.',
  'The classroom folds along its grid lines. The whiteboard becomes a wall of humming cable. Your AI tutor is still smiling.',
  'Ready to find a way out?',
].join('\n\n');
const APPROVED_CONTROLS =
  'Use plain commands: look, examine, take and a direction such as east. Talk to someone and choose what to say, or type help for the full list.';

async function boot(bootstrap: Bootstrap, dependencies: BootstrapDependencies) {
  return await runBootstrap(bootstrap, dependencies);
}

function transcriptLines(log: FakeElement): readonly string[] {
  return log.children.map((child) => child.textContent);
}

describe('onboarding copy slots and first log batch', () => {
  it('W7F-11: DEFAULT_TITLE_COPY holds the approved objective and controls wording', () => {
    expect(DEFAULT_TITLE_COPY.objective).toBe(APPROVED_OBJECTIVE);
    expect(DEFAULT_TITLE_COPY.controls).toBe(APPROVED_CONTROLS);
  });

  it('ENG1-ONBOARD-01: title overlay renders objective and controls with unchanged chrome', () => {
    const page = installFakeDocument();
    let continueClicks = 0;
    let newGameClicks = 0;
    const screen = new TitleScreen(
      false,
      () => {
        continueClicks += 1;
      },
      () => {
        newGameClicks += 1;
      },
    );
    page.body.append(screen.element as unknown as FakeElement);
    const overlay = findFirstByClass(page.body, 'title-overlay');

    expect(findByClass(overlay, 'title-objective')).toHaveLength(1);
    expect(findFirstByClass(overlay, 'title-objective').textContent).toBe(
      APPROVED_OBJECTIVE,
    );
    expect(findByClass(overlay, 'title-controls')).toHaveLength(1);
    expect(findFirstByClass(overlay, 'title-controls').textContent).toBe(
      APPROVED_CONTROLS,
    );
    // The controls line now carries the help hint, so no separate prompt is
    // rendered.
    expect(findByClass(overlay, 'title-help-prompt')).toHaveLength(0);

    const heading = overlay.querySelector('h1');
    expect(heading).not.toBeNull();
    expect(heading?.textContent).toBe('CompSciQuest');
    expect(findButton(overlay, 'Continue').disabled).toBe(true);
    expect(findButton(overlay, 'New Game').disabled).toBe(false);
    findButton(overlay, 'New Game').click();
    expect(newGameClicks).toBe(1);
    expect(continueClicks).toBe(0);

    const enabled = new TitleScreen(
      true,
      () => {
        continueClicks += 1;
      },
      () => {
        newGameClicks += 1;
      },
    );
    const enabledElement = enabled.element as unknown as FakeElement;
    expect(findButton(enabledElement, 'Continue').disabled).toBe(false);
    findButton(enabledElement, 'Continue').click();
    expect(continueClicks).toBe(1);
    expect(newGameClicks).toBe(1);
  });

  it('ENG1-ONBOARD-01: copy slots accept supplied copy rather than hardcoded text', () => {
    const page = installFakeDocument();
    let continueClicks = 0;
    let newGameClicks = 0;
    const supplied = { objective: 'OBJ-SLOT', controls: 'CTRL-SLOT' };
    const screen = Reflect.construct(TitleScreen, [
      true,
      () => {
        continueClicks += 1;
      },
      () => {
        newGameClicks += 1;
      },
      supplied,
    ]) as TitleScreen;
    page.body.append(screen.element as unknown as FakeElement);
    const overlay = findFirstByClass(page.body, 'title-overlay');

    expect(findFirstByClass(overlay, 'title-objective').textContent).toBe(
      supplied.objective,
    );
    expect(findFirstByClass(overlay, 'title-controls').textContent).toBe(
      supplied.controls,
    );
    expect(findButton(overlay, 'Continue').disabled).toBe(false);
    findButton(overlay, 'Continue').click();
    expect(continueClicks).toBe(1);
    expect(newGameClicks).toBe(0);
  });

  it('ENG1-ONBOARD-01: New Game boot leaves the transcript empty until the first published batch', async () => {
    const setup = makeBootSetup({
      onNewGame: () => {
        setup.bus.publish([
          {
            type: 'message',
            text: 'A deterministic starting room description.',
          },
        ]);
      },
    });
    const bootstrap = await loadBootstrap();
    const result = await boot(bootstrap, setup.dependencies);

    const overlayBefore = result.root.querySelector('.title-overlay');
    expect(overlayBefore).not.toBeNull();
    const log = findFirstByClass(result.root, 'output-log');
    expect(transcriptLines(log)).toEqual([]);

    findButton(result.root, 'New Game').click();

    expect(setup.bus.records).toHaveLength(1);
    expect(setup.bus.records[0]?.overlayPresentAtPublish).toBe(true);
    expect(result.root.querySelector('.title-overlay')).toBeNull();
    expect(transcriptLines(log)).toEqual([
      'A deterministic starting room description.',
    ]);
  });

  it('ENG1-ONBOARD-01: Continue with a valid save leaves the transcript empty until the restored batch', async () => {
    const dto = makeEnvelope();
    const setup = makeBootSetup({ loadResult: { ok: true, dto } });
    const bootstrap = await loadBootstrap();
    const result = await boot(bootstrap, setup.dependencies);

    const log = findFirstByClass(result.root, 'output-log');
    expect(transcriptLines(log)).toEqual([]);

    findButton(result.root, 'Continue').click();
    expect(setup.game.continueCalls).toEqual([dto]);

    setup.bus.publish([
      { type: 'message', text: 'Restored room description.' },
    ]);

    expect(setup.bus.records).toHaveLength(1);
    expect(setup.bus.records[0]?.overlayPresentAtPublish).toBe(true);
    expect(result.root.querySelector('.title-overlay')).toBeNull();
    expect(transcriptLines(log)).toEqual(['Restored room description.']);
  });
});
