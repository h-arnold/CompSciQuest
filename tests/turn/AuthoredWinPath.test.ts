// Authored completion and clean-start win acceptance for QUIZ-HINT-11/E2E-4.
// The run uses only generated catalogue data and submitted commands; its only
// save is the final observation of the persisted result. The command path is
// the accepted whole-game V4 trace in docs/content/walkthrough.md §2 and §8
// steps 1–30, including its teaching ladders and scripted hazard lifetimes.
import { describe, expect, it } from 'vitest';
import { createSaveManager } from '../../src/application/SaveManager';
import { createEffectApplier } from '../../src/core/effects/EffectApplier';
import type { GameEvent } from '../../src/core/events/GameEvent';
import { createSession } from '../../src/core/lifecycle/Session';
import { createScoreTracker } from '../../src/core/scoring/ScoreTracker';
import {
  authoredBundle,
  authoredState,
  readSave,
  switchyardProgress,
} from '../fixtures/authored';
import { FakeRandom, FixedClock, MemoryStorage } from '../fixtures/persistence';
import {
  AuthoredRun,
  MILL_FLAGS,
  TRACE_FLAGS,
  lastWinningBatch,
} from './AuthoredWinPathRun';

describe('authored win transition', () => {
  it('QUIZ-HINT-11: all eight authored completion sources win once with the final score and restore derives the end state without an event', () => {
    const state = authoredState({
      roomId: 'room-binary-hall',
      progress: [switchyardProgress()],
    });
    const random = new FakeRandom([0]);
    const dependencies = { random, bundle: authoredBundle };
    const applier = createEffectApplier(state, dependencies);
    const achievements: GameEvent[] = [];
    for (const puzzle of authoredBundle.puzzles.all) {
      achievements.push(
        ...applier.apply({ kind: 'set-puzzle-solved', puzzleId: puzzle.id }),
      );
    }
    for (const quiz of authoredBundle.quizzes.all) {
      achievements.push({
        type: 'quiz-ended',
        quizId: quiz.id,
        passed: true,
        reason: 'authored pass effects applied',
      });
    }
    const completionEffects = [
      ...authoredBundle.quizzes.all.flatMap((quiz) => quiz.onPass),
      ...authoredBundle.puzzles.all.flatMap((puzzle) => puzzle.onSolve),
    ].filter((effect) => effect.kind === 'complete-topic');
    for (const effect of completionEffects)
      achievements.push(...applier.apply(effect));

    const score = createScoreTracker(state, { bundle: authoredBundle });
    const scored = score.observe(achievements);
    const session = createSession(state, authoredBundle);
    const finalBatch = session.observe(scored);
    const wins = finalBatch.filter((event) => event.type === 'game-won');
    expect(wins).toEqual([{ type: 'game-won', finalScore: score.getTotal() }]);
    expect(state.status).toBe('won');

    const storage = new MemoryStorage();
    const manager = createSaveManager({
      storage,
      clock: new FixedClock(),
      bundle: authoredBundle,
    });
    const playingDto = manager.buildDto(state);
    const restored = manager.restore({
      ...playingDto,
      state: { ...playingDto.state, status: 'playing' },
    });
    expect(restored.status).toBe('won');
    expect(restored.score).toBe(score.getTotal());
    expect(createSession(restored, authoredBundle).observe([])).toEqual([]);
  });

  // Rewritten after the Relay Tower regeneration. The retired trace took a
  // first-entry overheat and a carry overflow, and used Switchyard NPCs, rooms,
  // items and flags. The accepted §2 trace carries the clock key into the
  // gallery, the carry token into the deck and the capacity rule into the vault
  // before entering, so steps 1–18 lose no life. The comparison card and slip
  // start in the vault in the accepted cards, so the two link uses are made on
  // a return visit to the mark racks. The Zone A continuation and every final
  // assertion are unchanged.
  it('W7R-QUIZ-01: E2E-4 follows walkthrough §8 steps 1–30, including teaching beats, one scripted hazard life, fourteen quiz handoffs, ten completed topics and one game-won', () => {
    const run = new AuthoredRun();
    // Fixture precondition only: the mandatory Assistance Ward checkpoint is
    // already complete, so the hub's teaching-port gates are open before this
    // downstream trace starts (walkthrough §2 C2.10–C2.12, §3 gate table).
    // The recorded orientation pass is part of that completed checkpoint and
    // satisfies the win check without adding tutorial-mechanics to the ten-topic
    // set. No ward command is added here and no runtime producer is invented.
    run.game.continueGame(
      createSaveManager({
        storage: run.storage,
        clock: new FixedClock(),
        bundle: authoredBundle,
      }).buildDto(
        authoredState({
          flags: {
            'tutorial-complete': true,
            'quiz-passed:quiz-assistance-orientation': true,
          },
        }),
      ),
    );

    // Opening beats A–C (walkthrough §2): the verdict and the two scoped AI
    // topics, then east to the hub and the escape beat before the tower.
    run.submit('ask ai about verdict');
    run.submit('ask ai about why here');
    run.submit('ask ai about failure');
    run.submit('east');
    run.expectRoom('the east route', 'room-network-hub');
    run.submit('ask ai about escape');

    // Step 1: the hub's east teaching port opens into the Lexicon Dome, then
    // its ungated east exit begins the relay dock (walkthrough §2 C2.12-13
    // step 1). The winding key is the pre-entry countermeasure for the heat.
    run.submit('east');
    run.expectRoom('step 1', 'room-1-2-concourse');
    run.submit('east');
    run.expectRoom('step 1', 'room-relay-dock');
    run.step('take clock key');

    // Step 2: carrying the key prevents the overheat. The engineer's rehearsal
    // is an unscored pass that completes switch-to-bit.
    run.submit('up');
    run.expectRoom('step 2', 'room-switch-gallery');
    run.attemptGates(['master-set']);
    run.startQuiz('ask engineer about switch-to-bit', 'quiz-relay-prologue');
    run.submit('ask engineer about lever');

    // Step 3: the targeted key use writes both gallery flags in one turn.
    run.step(
      'use clock key on operating lever',
      'master-set',
      'gallery-cooled',
    );

    // Steps 4–5: the hall's teaching and bins, then the C1 Boolean link and
    // the types puzzle back in the gallery.
    run.submit('up');
    run.expectRoom('step 4', 'room-relay-hall');
    run.attemptGates(['counting-done', 'marks-done', 'signals-done']);
    run.step('take type legend');
    run.step('take carry token');
    run.step('take boolean type tag');
    run.submit('ask predecessor about duck');
    run.startQuiz('ask bin warden about data-types', 'quiz-relay-types');
    run.step('use type legend on type bins', 'type-sorted');
    run.submit('down');
    run.expectRoom('step 5 gallery', 'room-switch-gallery');
    run.step(
      'use boolean type tag on training bit switch',
      'boolean-bit-linked',
    );
    run.expectFlag('type-sorted', 'step 5 bins');
    run.submit('up');
    run.expectRoom('step 5 hall return', 'room-relay-hall');

    // Step 6: the carry token prevents the deck surge; the integer tag and
    // token uses clear the carries puzzle.
    run.submit('north');
    run.expectRoom('step 6', 'room-counting-deck');
    run.startQuiz(
      'ask surveyor about number-conversion',
      'quiz-relay-conversion',
    );
    run.step('take integer type tag');
    run.step('use carry token on carry lamp', 'counting-done');
    run.expectFlag('counting-done', 'step 6 lamp');

    // Steps 7–8: the integer tag links to the hall's type bins (the accepted
    // card's target), then the mark racks teach characters and graphics and
    // the verified tile is framed.
    run.submit('south');
    run.expectRoom('step 7 hall', 'room-relay-hall');
    run.step('use integer type tag on type bins', 'integer-binary-linked');
    run.expectFlag('integer-binary-linked', 'step 7 integer link');
    run.submit('east');
    run.expectRoom('step 7', 'room-mark-racks');
    run.step('take stamp pad');
    run.step('take glyph tile');
    run.step('take character code slip');
    run.step('take colour code chip');
    run.step('take capacity rule');
    run.startQuiz(
      'ask character registrar about character-representation',
      'quiz-relay-characters',
    );
    run.startQuiz(
      'ask framer about graphics-representation',
      'quiz-relay-graphics',
    );
    run.step('use stamp pad on glyph tile', 'glyphs-verified');
    run.step('use glyph tile on mosaic frame', 'mosaic-framed');
    run.submit('west');
    run.expectRoom('step 8 hall', 'room-relay-hall');
    run.submit('north');
    run.expectRoom('step 8 deck', 'room-counting-deck');
    run.step('use character code slip on tally rod', 'character-code-binary');
    run.step('use colour code chip on tally rod', 'pixel-colour-binary');

    // Step 9: filing both result sheets writes marks-done and opens the
    // hall's south arch.
    run.submit('south');
    run.expectRoom('step 9', 'room-relay-hall');
    run.expectFlag('marks-done', 'step 9');

    // Steps 10–11: the capacity rule prevents bit rot; the vault teaches
    // sound and capacity. The comparison card and slip start in the vault and
    // target the racks, so their two link uses are made on the return visit.
    run.submit('south');
    run.expectRoom('step 10', 'room-signal-vault');
    run.step('take tone wedge');
    run.step('take depth comparison card');
    run.step('take capacity comparison slip');
    run.startQuiz('ask sampler about sound-representation', 'quiz-relay-sound');
    run.startQuiz(
      'ask auditor about data-storage-units',
      'quiz-relay-capacity',
    );
    run.step('use tone wedge on sound bench', 'wave-sampled');
    run.step('use capacity rule on capacity ladder', 'capacity-sealed');
    run.submit('north');
    run.expectRoom('step 11 hall', 'room-relay-hall');
    run.submit('east');
    run.expectRoom('step 11 racks', 'room-mark-racks');
    run.step(
      'use depth comparison card on glyph tile',
      'bit-depth-sound-image',
    );
    run.step(
      'use capacity comparison slip on mosaic frame',
      'storage-units-image',
    );

    // Step 12: with both vault siblings complete, the sign off writes
    // signals-done and opens the hall's in arch.
    run.submit('west');
    run.expectRoom('step 12 hall', 'room-relay-hall');
    run.submit('south');
    run.expectRoom('step 12 vault', 'room-signal-vault');
    run.expectFlag('signals-done', 'step 12');

    // Steps 13–15: the loft teaches compression and the cord opens the west
    // port; the ratio link is made back in the vault before the bale puzzle.
    run.submit('north');
    run.expectRoom('step 13 hall', 'room-relay-hall');
    run.submit('in');
    run.expectRoom('step 13', 'room-archive-loft');
    run.attemptGates(['archive-packed']);
    run.step('take bale cord');
    run.step('take ratio measure');
    run.startQuiz(
      'ask packer about data-compression',
      'quiz-relay-compression',
    );
    run.step('use bale cord on bale press', 'archive-packed');
    run.submit('out');
    run.expectRoom('step 14 hall', 'room-relay-hall');
    run.submit('south');
    run.expectRoom('step 14 vault', 'room-signal-vault');
    run.step('use ratio measure on capacity ladder', 'ratio-size-units');
    run.submit('north');
    run.expectRoom('step 14 hall return', 'room-relay-hall');
    run.submit('in');
    run.expectRoom('step 15 loft', 'room-archive-loft');
    run.expectFlag('archive-packed', 'step 15');

    // Step 16: the gated west port opens into the Lexicon Dome with every Relay
    // Tower topic complete and no life spent, then the dome's ungated west
    // returns to the hub (walkthrough §2 step 16).
    run.submit('west');
    run.expectRoom('step 16', 'room-1-2-concourse');
    run.submit('west');
    run.expectRoom('step 16', 'room-network-hub');

    // Steps 17–18: eight Relay Tower topics and eight quizzes complete, all
    // lives intact, no hazards fired and no end event yet.
    // The eight canonical Zone A topics from walkthrough §1, not a slice of
    // the quiz catalogue: the non-assessed ward orientation quiz now precedes
    // them in declaration order.
    const zoneOneTopics = new Set([
      'switch-to-bit',
      'data-types',
      'number-conversion',
      'character-representation',
      'graphics-representation',
      'sound-representation',
      'data-storage-units',
      'data-compression',
    ]);
    const completedAt18 = new Set(
      readSave(run.game, run.storage).dto.state.progress.flatMap(
        (entry) => entry.completedTopics,
      ),
    );
    expect(completedAt18).toEqual(zoneOneTopics);
    expect(run.passedQuizzes.size).toBe(8);
    run.expectLives('step 18', 3);
    expect(run.game.getViewData().lives).toBe(3);
    expect(
      run.events
        .filter((event) => event.type === 'hazard-triggered')
        .map((event) =>
          event.type === 'hazard-triggered' ? event.hazardId : '',
        ),
    ).toEqual([]);
    expect(run.events.filter((event) => event.type === 'game-won')).toEqual([]);

    // Step 19–20: back through the hall to the hub, then north to the
    // concourse; step 21 enters the mill at its start room.
    run.submit('north');
    run.expectRoom('step 20', 'room-1-4-concourse');
    run.expectLives('step 20 area-change reset', 3);
    run.submit('east');
    run.expectRoom('step 21', 'room-pattern-bureau');
    run.expectLives('step 21 area-change reset', 3);

    // Step 21: welcome, pseudo-code, shapes and the Bureau demonstration.
    run.submit('ask loomwright about hello');
    run.submit('ask loomwright about pseudocode');
    run.submit('ask loomwright about shapes');
    run.startQuiz('ask loomwright about demonstration', 'quiz-pattern-bureau');

    // Step 22–23: the warp walk, the dressing ladder, the give and P1.
    run.step('east', 'demo-on-record');
    run.expectRoom('step 22', 'room-warp-walk');
    run.submit('north');
    run.expectRoom('step 23', 'room-threading-order');
    run.submit('ask warp dresser about constructs');
    run.submit('ask warp dresser about order'); // the keyword middle beat
    run.startQuiz(
      'ask warp dresser about demonstration',
      'quiz-threading-order',
    );
    run.step('give warp dresser sequence card', 'card-sequence-given');
    run.step('put shade cards on step hangers', 'dressing-re-ordered');
    run.expectFlag('threading-ordered', 'puzzle-dress-the-warp');
    run.step('take else plate');

    // Step 24: the shed plate and the addressing plate's letter rack (P2).
    run.submit('south');
    run.submit('out');
    run.expectRoom('step 24', 'room-bobbin-window');
    run.step('take shed plate');
    run.step('use addressing plate', 'addressing-plate-re-lettered');

    // Step 25: the scripted dye-pad life, the tally ladders, the count quiz,
    // the give and the ratchet's two actions (P7/P8).
    run.submit('in');
    run.expectHazard('south', 'hazard-dye-pad');
    run.expectRoom('the dye-pad ejection', 'room-pattern-bureau');
    run.expectLives('the dye-pad loss', 2);
    run.submit('east');
    run.submit('south');
    run.expectRoom('the safe weft-counter re-entry', 'room-weft-counter');
    run.submit('ask weft tally about constructs');
    run.step('ask weft tally about dye pad', 'pad-checked');
    run.step('ask weft tally about constructs', 'weft-ratchet-heard');
    run.step('ask weft tally about ratchet', 'pass-count-predicted');
    run.startQuiz('ask weft tally about demonstration', 'quiz-weft-tally');
    run.step('give weft tally count card', 'card-count-given');
    run.step('use slip tooth on counting ratchet', 'slip-tooth-pried');
    run.step('use counting ratchet', 'counting-ratchet-reseated');
    run.expectFlag('weft-counted', 'puzzle-seat-the-ratchet');
    run.step('take bell wire');

    // Step 26–27: the bell wire (P3), then the selection ladder, give and
    // the three plates/trolley actions (P4/P5/P6).
    run.submit('north');
    run.submit('out');
    run.expectRoom('step 26', 'room-bobbin-window');
    run.step('use bell wire on intake bell', 'bell-wire-seated');
    run.expectFlag('bell-mended', 'puzzle-mend-the-bell');
    run.submit('in');
    run.submit('in');
    run.expectRoom('step 27', 'room-colour-court');
    run.submit('ask shed opener about constructs');
    run.submit('ask shed opener about shed'); // the keyword middle beat
    run.startQuiz('ask shed opener about demonstration', 'quiz-colour-court');
    run.step('give shed opener selection card', 'card-selection-given');
    run.step('put shed plate in plate frame', 'shed-plate-returned');
    run.step('put else plate in plate frame', 'else-plate-restored');
    run.step('use pick trolley', 'tray-routed-by-condition');
    run.expectFlag('colours-lifted', 'puzzle-lift-the-shed');

    // Step 28: the until ladder, give and the exit frame/drawer (P9/P10).
    run.submit('out');
    run.submit('down');
    run.expectRoom('step 28', 'room-endless-selvedge');
    run.submit('ask selvedge warden about constructs');
    run.submit('ask selvedge warden about next'); // the keyword middle beat
    run.startQuiz('ask selvedge warden about demonstration', 'quiz-selvedge');
    run.step('give selvedge warden condition card', 'card-condition-given');
    run.step('put until plate on exit frame', 'until-clause-restored');
    run.expectFlag('condition-plate-set', 'puzzle-close-the-selvedge');
    run.step(
      'put rogue thread in counterfoil drawer',
      'rogue-thread-in-drawer',
    );
    run.expectFlag('rogue-thread-filed', 'puzzle-file-the-rogue-thread');

    // Steps 29–30: all four section lights open the rail; the audit is the
    // last of the fourteen quizzes and fires game-won in its own batch.
    run.submit('up');
    run.expectRoom('step 29 warp walk', 'room-warp-walk');
    run.step('east');
    run.expectRoom('step 29 rail', 'room-finished-rail');
    run.startQuiz('ask loomwright about audit', 'quiz-finished-rail');
    run.expectFlag('master-demonstrated', 'quiz-finished-rail');

    expect(run.failures).toEqual([]);
    const allEvents = run.events;
    const hazards = allEvents.filter(
      (event) => event.type === 'hazard-triggered',
    );
    expect(new Set(hazards.map((event) => event.hazardId))).toEqual(
      new Set(['hazard-dye-pad']),
    );
    expect(hazards).toHaveLength(1);
    expect(run.game.getViewData().lives).toBe(2);
    expect(run.game.getViewData().status).toBe('won');
    expect(run.passedQuizzes.size).toBe(14);
    expect(run.passedQuizzes).toEqual(
      new Set(
        authoredBundle.quizzes.all
          .filter((quiz) => quiz.id !== 'quiz-assistance-orientation')
          .map((quiz) => quiz.id),
      ),
    );
    for (const flag of [...TRACE_FLAGS, ...MILL_FLAGS])
      expect(run.flags.has(flag)).toBe(true);
    const solved = allEvents.filter((event) => event.type === 'puzzle-solved');
    expect(solved).toHaveLength(authoredBundle.puzzles.all.length - 1);
    expect(new Set(solved.map((event) => event.puzzleId))).toEqual(
      new Set(
        authoredBundle.puzzles.all
          .filter((puzzle) => puzzle.id !== 'puzzle-calibrate-assistance')
          .map((puzzle) => puzzle.id),
      ),
    );

    const wins = allEvents.filter((event) => event.type === 'game-won');
    expect(wins).toHaveLength(1);
    expect(lastWinningBatch(run.batches)).toBe(run.batches.at(-1));
    const savedDto = readSave(run.game, run.storage).dto;
    const saved = savedDto.state;
    const completed = new Set(
      saved.progress.flatMap((entry) => entry.completedTopics),
    );
    expect(completed).toEqual(
      new Set(
        authoredBundle.quizzes.all
          .filter((quiz) => quiz.topicId !== 'tutorial-mechanics')
          .map((quiz) => quiz.topicId),
      ),
    );
    expect(completed.size).toBe(10);
    expect(completed).toEqual(
      new Set(
        authoredBundle.areas.all.flatMap((area) =>
          authoredBundle.specTopics
            .getByAreaId(area.worldId, area.id)
            .filter((topic) => topic.status === 'covered' && topic.evidence)
            .map((topic) => topic.id),
        ),
      ),
    );
    const finalScore = saved.progress.reduce(
      (total, entry) => total + entry.earnedScore,
      0,
    );
    // The accepted earned total is 35: seven scored Relay Tower quizzes, nine
    // Relay Tower puzzles, five two-point and one three-point Zone A quizzes,
    // and six Zone A puzzles. The retired literal of 43 was the topic cap.
    expect(finalScore).toBe(35);
    expect(wins).toEqual([{ type: 'game-won', finalScore }]);

    const manager = createSaveManager({
      storage: run.storage,
      clock: new FixedClock(),
      bundle: authoredBundle,
    });
    const restored = manager.restore(savedDto);
    expect(restored.status).toBe('won');
    expect(restored.score).toBe(35);
    expect(createSession(restored, authoredBundle).observe([])).toEqual([]);
  });
});
