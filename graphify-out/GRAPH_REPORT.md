# Graph Report - sunny-canyon  (2026-12-02)

## Corpus Check
- 789 files · ~317,604 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 8 file(s) not represented in the graph (top: (none) 6, .jsonc 1, .css 1)

## Summary
- 5019 nodes · 11614 edges · 522 communities (512 shown, 10 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 522 edges (avg confidence: 0.93)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `f23113d1`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- engine-issue-16-saveconfirm.spec.ts
- GameViewData
- TopicResponse.ts
- InteractionRules.ts
- parser.ts
- UnlockTargetNudge.test.ts
- slotGame.ts
- generateContent
- validateContent.ts
- ScoreTracker
- content/index.ts
- helpers.ts
- verbs/index.ts
- compilerOptions
- ContentBundle
- npcs.ts
- ducks.ts
- transportNames.ts
- parsedCard
- GameEvent
- ui.ts
- commandResolution.ts
- zone1.ts
- GameState.ts
- Game
- scaffold.ts
- Core
- content.ts
- topicOverlap.ts
- SaveManager.ts
- authored.ts
- persistence.ts
- deploy
- TransportNamesAuthoring.test.ts
- engine-issue-11.spec.ts
- activeTopicsFor
- Quiz combat
- terminal-theme.spec.ts
- LoadResult
- scaffold.ts
- Q: acceptedCards() expectedZone1Counts() zone1CardSet() AcceptedContentHandoff.test.ts ContentBundle conversationTopics ConversationTopic ConversationNode validateCards() parseCardSet() CardSet ParsedCardSet
- ScoreTracker.ts
- npc.ts
- SuccessSignalling.test.ts
- content/schema.ts
- Content toolchain
- ItemUseProducers.test.ts
- renderMarkdown.ts
- submit
- engine-issue-15-life-gate.spec.ts
- Documentation style guide
- AuthoringKeyCoverage.test.ts
- asText
- HintFlow.test.ts
- ConversationView.test.ts
- GameViewData.ts
- ImportTranscript.test.ts
- opencode.json
- scripts
- logscroll.spec.ts
- Q: Where is RuntimeGameState canonically declared, which fixture redeclared it, and what repair leaves the canonical owner as the only declaration?
- EffectApplier.ts
- npcRetiredKeywords.ts
- wardW7Infrastructure.ts
- ContentBundle.ts
- authoredBundle
- HintSystem.ts
- mechanics.ts
- SaveActions
- conversationSession.ts
- devDependencies
- HintSystem.ts
- .constructor
- UnlockTargetNudge.test.ts
- Q: Which canonical UI node owns the output-log transcript, its append channels and command echo, and where are the turn-completion points for scroll-to-latest?
- Q: Is there a second owner of scroll-to-latest behaviour or a cross-layer edge after adding OutputLog.scrollToLatest()?
- Q: Which canonical node decides when a scored quiz ends early on an answer whose remaining questions cannot reach the pass mark, and which nodes emit question-asked, quiz-ended and apply onFail?
- NpcGates.test.ts
- authoredGame
- LoadConfirmation.test.ts
- ContentBundle.ts
- markdownTranscript.test.ts
- Q: Where is menu enumeration and the closed node standing topic defect owned for node-standing-enumeration?
- HazardSystem.ts
- W7 round-5 re-test — Assistance Ward (2026-11-27)
- content-generated.spec.ts
- Hazards
- Favicon.test.ts
- Q: Where are authored USE interactions, set-flag effects, content validation and the ItemDefinition seam implemented?
- submit
- markdown.spec.ts
- Q: Where does the YAML schema enforce authoring-only keys, and which artefacts does the stray-key walk reach?
- Q: slice3-examine-npc: where is the current NPC stateDesc read for examine, and is there a canonical lookup helper to reuse?
- Q: Which canonical nodes own Game.importSave, the import transcript clearing, the single Game imported. notice and the loadFailureMessage failure copy for I-01?
- Q: ConversationPanel .refresh() ConversationView formatEvent() OutputLog appendMarkdownBlock() GameViewData GameEvent — which canonical node owns the suggested prompt after the duplicate panel render was removed?
- Q: Where is item schema, effect validation and generation owned in toolchain?
- Q: Where are the ESLint flat config, NPM scripts, strict compilerOptions and Vite base configured?
- Q: Did adding typescript-eslint introduce duplicate canonical configs or cross-layer edges?
- Q: Where are the persistence contracts canonical: SaveManager, StorageAdapter, GameStateDto, LoadResult and LoadFailureReason, Save quarantine, ScoreTracker?
- Q: Where are the runtime seams SaveManager Game createInitial EffectApplier Session BrowserStorage defined and how do they connect?
- Q: Bypass check: do compsciquest:save:v1, door-open: or earnedScore have code paths outside the canonical hubs?
- Q: Revision 1: did removing the root-level lives mirror and stub default restore canonical GameStateDto and initial turn 0?
- Q: Which graph nodes are canonical for content bundle loading, declaration-order catalogues and structural validation gates?
- Q: Which canonical nodes own ContentBundle, validateContent, structural validation gates and score budgets?
- Q: Does the new validator create a hub, cross-layer edge or cycle?
- Q: Is there an existing owner for content validation or effect-scanning that should be reused?
- Q: Which graph nodes are canonical for the parser and one-command turn pipeline seams used by slice parser-turn?
- Q: Which canonical nodes own parser, turn pipeline and event formatting responsibilities?
- Q: Do any bypasses reimplement earnedScore, door-open flags, event bus, unknown message or exits formatting outside their canonical hubs?
- Q: Which canonical node owns content validation for the YAML-first toolchain red tests?
- Q: Which canonical nodes own content validation, content loading, stub bundle and NPC conversation types before adding toolchain modules?
- Q: Revision 1: which canonical nodes own façade Command resolution for put noun in target, and the already-open door/container precondition message?
- Q: Revision 1: which canonical nodes own put-command resolution, short-name alias resolution and the already-open precondition?
- Q: Revision 1 graph audit: any new bypasses, cross-layer edges or unexpected hub?
- Q: Do the new content toolchain nodes bypass the canonical runtime validator or catalogue factory?
- Q: Did the toolchain slice introduce a new catch-all hub, cross-layer import or import cycle?
- Q: ConversationNode ConversationTopic generateContent generateNodes npcData generatedFile topicActorFindings nodeTopicFindings NpcGates.test.ts
- Q: Which canonical nodes own area-like declarations, exit normalisation and todo detection for the content toolchain?
- Q: Do the revision-1 helpers bypass validateContent(), finding() or collection()?
- Q: Where do boot, title overlay, GameViewData, validation and save quarantine live?
- Q: Which canonical node audits covered-topic completion sources?
- Q: Which production nodes own GameWindow, Terminal, OutputLog, ScorePanel, SaveControls and TitleScreen responsibilities?
- Q: Does boot have an existing validation owner other than validateContent(), and where do LoadFailureReason copy and quarantine live?
- Q: Which owner builds the audited area set and drives covered-topic completion in the world-graph gate?
- Q: CT-GATE-08: which node owns the hint-content unlock-key namespace check and why is hints-shown:<hintId> rejected?
- Q: Which gate validates hint unlock counter-key prefixes and which prefixes are agreed?
- Q: C3 generator and handoff contracts: generateContent(), indentJson(), emitCatalogue(), stripAuthoring(), loadContent(), createInitial(), stubBundle, validateContent(), GeneratedFile, specTopics, parsedSet(), topicHeadings
- Q: C3 generated handoff: which canonical nodes own compact emission, YAML-to-DTO adaptation and the initial-state default bundle?
- Q: Why do C-CONTENT-12/17 fail after C3 generation when validate(loadContent(), COVERAGE_TOPIC_IDS) is called?
- Q: Who owns directory-path declaration ordering for generated catalogues, and how should a slash-less root card path be grouped?
- Q: Which UI nodes own the boot title overlay geometry, 360px workspace reflow and transcript live region?
- Q: Where do the generated zone-1 catalogues, title screen, save controls and view fields come from?
- Q: Where is Vitest test collection configured and how do I exclude e2e specs?
- Q: Query formatEvent, GameEvent, TitleScreen, SaveControls and GameViewData so assertions use the real event names and view fields rather than remembered ones
- Q: Does the ES2022-safe copy-then-sort change preserve generator output and satisfy the Array#toSorted lint rule without suppressions?
- Q: Where are the named Playwright boot tests and GameWindow echo path?
- Q: Do hazard and puzzle doc concept nodes expose runtime source_location?
- Q: Which nodes are canonical for hazards, puzzles, scheduler, effects and phase-4 ordering in the hazards-puzzles slice?
- Q: Where is the canonical production Game factory used by main.ts for UI-BOOT-18 wiring?
- Q: Where are the canonical owners for hazard/puzzle/scheduler/effect/score behaviour in the hazards-puzzles slice?
- Q: Why did H-SCHED-04 fail on fixture wiring after the scheduler was implemented?
- Q: Which collaborators canonically own game-over, score awards and hazard events so test seams should delegate to them?
- Q: validateContent() hazardContentFindings() puzzleGraphFindings() content:validate content:scaffold content:generate verbatimModuleSyntax allowImportingTsExtensions loadValidation() loadScaffolder() loadGenerator() ValidationModule
- Q: Which canonical module owns validation and what value imports must carry the .ts extension for plain Node ESM resolution?
- Q: room-scoping: which ConditionEvaluator node is canonical for in-room/in-area, visited-room and topic-complete?
- Q: Which canonical nodes own condition scoping (in-room/in-area and progress-wide visited-room/topic-complete), and are there duplicate owners or bypasses after the room-scoping change?
- Q: Where are the canonical owners for the amended event-returning phase-4 composition, hazard triggers, puzzle counters and per-puzzle scoring?
- Q: How are commands parsed and what event names/view fields exist for assertions?
- Q: DialogueSystem TopicResolver ConversationTopic ConversationNode ActorState NpcStateDto ResolvedTopic TopicMatch ResponseStrategy ConversationPanel ConditionEvaluator EffectApplier
- Q: P-TAKE-01: where is takeHandler() and which canonical nodes gate take/drop and define ItemDefinition?
- Q: P-TAKE-01: where is the canonical take/drop handler and which item fields drive its refusal?
- Q: F1: does an authored refusalText of '' on a non-portable item use the fallback in takeHandler()?
- Q: Where are the NPC runtime seams: TopicResolver, DialogueSystem, ConversationTopic/Node, ActorState, NpcStateDto, EffectApplier and the Game facade?
- Q: F1: which handler selects refusalText for a non-portable take, and where is the fallback literal produced?
- Q: Where is room-entered built and formatted, and which nodes carry the catalogue room summary?
- Q: How are use, put and show commands produced and which handlers map them today?
- Q: Where are QuizSystem, HintSystem and the composed reaction wired?
- Q: npcs slice: NPC runtime behaviour seam locations (DialogueSystem, TopicResolver, ConversationFlow, ConversationTopic/Node, ActorState, NpcStateDto, TopicMatch, ResolvedTopic, ResponseStrategy)
- Q: Where is the authoring-only refusalText check implemented and what are the other gate owners in tools/content/schema.ts?
- Q: NPC slice: where is the node-default catch and node expiry implemented and why do NODE-02 and GAP-05 share the same shape
- Q: NPC slice: locate DialogueSystem, TopicResolver, ConversationTopic, ConversationNode, ActorState, NpcStateDto, ResolvedTopic, TopicMatch, ResponseStrategy, ConversationPanel, ConditionEvaluator, EffectApplier
- Q: Where are the canonical connected authored-effects seams for room entry, USE/PUT/SHOW, quiz and hint delivery?
- Q: Which canonical nodes own the quizzes-hints slice seam, quiz-passed condition, panel rendering and score guard?
- Q: Which nodes own quiz and hint delivery in the quiz-hints slice?
- Q: Which canonical nodes own W7 room/event rendering and the observed non-quiz runtime failures?
- Q: Quiz and hint revision contracts: seeded Random persistence, set-flag no-op, answer aliases, automatic hint cadence
- Q: Why did the QUIZ-HINT-07 room-context hint resolve to the Binary Hall instead of the switch floor?
- Q: How should a quiz retry re-set emit while ScoreTracker awards once, and which object owns the injected initial state?
- Q: C7 npc topic overlap gate: where do checkNpc, validateCards, ValidationOptions and Condition exclusivity live and is there an existing overlap owner?
- Q: Where are canonical card sets, coverage topic IDs and quiz/hint wiring defined and consumed by tests?
- Q: How does the generator aggregate card collections and validate coverage headings, and which fixture helpers mirror that order?
- Q: Where is the canonical authored win path command sequence and whole-game V4 trace that owns quiz handoffs, hazard lives, teaching ladders and game-won?
- Q: Where are the area-change life reset and the ten Zone A InteractionRules rows owned?
- Q: Where are the W7 walkthrough harness, authored win path, area progress and life reset defined?
- Q: Why did 'ask loomwright about welcome' answer with the pseudo-code text in the Bureau?
- Q: Where does the progress panel render the spec topic title, specReference and status that the citation removal must change?
- Q: Where is the sidebar progress-panel spec topic line rendered, and who owns it?
- Q: Which canonical nodes own TitleScreen copy slots, GameWindow first-batch transcript seeding and overlay dismissal for onboarding?
- Q: Where is the area-entry life reset implemented and which node owns the issue 15 quiz and puzzle gate?
- Q: Which canonical nodes own the TitleScreen copy slots and the boot transcript seed, and is there a duplicate owner or bypass?
- Q: Where does the area-entry life reset live, and how are quizzes/puzzles mapped to the departed area for the issue-15 gate?
- Q: How can authored spec topics be made visible in the sidebar for browser verification without playing the whole quiz?
- Q: Where does the progress panel render spec topic lines and how are citations removed for ENG25-CITATION-01?
- Q: Do ordinary browser commands autosave the game state?
- Q: Where does the area-entry life reset gate live and how can it be exercised in a browser?
- Q: How to override the Playwright baseURL in a scratchpad config?
- Q: Can the Playwright MCP browser tools be called directly from a browser-tester subagent session?
- Q: Which canonical nodes own the title-screen copy slots and the first transcript lines?
- Q: Which production node owns the sidebar progress panel and how does it render area cards from GameViewData?
- Q: Bypass check: does any source outside ScorePanel reimplement the per-area Score / Rooms visited sidebar lines?
- Q: Which production node owns sidebar area-card rendering and how should it select the current area from GameViewData?
- Q: ENG2-HELP-01: which nodes are canonical for the command table, help output and parser alias resolution?
- Q: ENG2-HELP-01: which nodes are canonical for the command table, parser aliases and help reply?
- Q: ENG11 browser QA: how should the W7 expectAreaConsistency helper assert sidebar state after the current-area-only change, and where does the headline score come from in a saved v1 DTO?
- Q: Which production nodes own the sidebar progress panel and how does ScorePanel.renderArea/refresh render area cards from GameViewData for ENG11?
- Q: Revision 1: how to make the documented talk-to syntax resolvable and remove the literal ? alias from Parser.ts without inventing aliases?
- Q: Why does generated help text with newlines display as one dense paragraph in the transcript?
- Q: Can the session's configured Playwright MCP browser tools be used for browser exploration in this subagent?
- Q: ENG2-HELP-01 — which nodes are canonical for the command table, help text, parser aliases and transcript log?
- Q: ENG2-HELP-01 revision 2: which node owns go <direction> alias resolution when help advertises direction shortcuts?
- Q: Revision 2: which node owns go <shortcut> resolution and how to bind shortcuts to canonical Directions without a second direction list?
- Q: Which node canonically owns formatEvent transcript rendering for ENG8-LOGID-01 and which events must be suppressed?
- Q: Which node canonically owns transcript formatting and suppression of internal-state GameEvent lines for ENG8-LOGID-01?
- Q: Which node canonically owns transcript rendering for ENG8-LOGID-01 and which events are suppressed?
- Q: Does the W7 trace step's entry title precede the hazard message?
- Q: Where are the canonical seams for bare quiz answers and ask about <topic> NPC inference?
- Q: ENG9: which canonical nodes own bare-number quiz answers and ask-about actor inference, and is there an existing presence owner to reuse?
- Q: inventoryHandler() takeHandler() ItemDefinition ContentBundle .getById() formatEvent() verbs/index.ts transferItem() topicLabel
- Q: ENG13-INVENTORY-01: which nodes own the inventory reply and the raw-ID fallback convention?
- Q: Can the Playwright MCP browser drive the app in this session?
- Q: ENG13-INVENTORY-01 — which nodes own inventory rendering, catalogue name resolution and item-moved suppression?
- Q: Why did the first focused e2e run see a moved-from debug line when browser exploration did not?
- Q: Does the exact option text alias work as a bare phrase during a quiz, or only as answer <option text>?
- Q: ENG9 browser QA: where are the bare quiz answer and inferred ask command seams, and which view/event names should e2e assert?
- Q: Can the session's configured Playwright MCP browser tools be used for browser exploration in this subagent when Chrome channel is missing?
- Q: ENG22-SUCCESSIDS-01: which canonical node formats puzzle-solved and topic-completed transcript lines, and where is topicLabel() defined?
- Q: Which canonical node formats GameEvents into transcript lines for ENG22-SUCCESSIDS-01, and is there a duplicate owner?
- Q: Where is help text generated and which canonical node owns COMMAND_TABLE / helpText() for the ask and answer syntax?
- Q: Is there an existing owner for detail-suffix help rendering that detailSuffix() duplicates?
- Q: Where is the canonical help copy generated and which node owns COMMAND_TABLE / helpText() for ask and answer syntax?
- Q: Can the Playwright MCP browser drive the app in this session?
- Q: Which canonical nodes own formatEvent transcript rendering and suppression of puzzle-solved for ENG22-SUCCESSIDS-01?
- Q: Where is the browser-rendered help copy generated and which nodes own the issue-9 ask/bare-answer forms?
- Q: ENG22-SUCCESSIDS-01 scope extension: which node emits the derived complete-topic effect on a puzzle solve, causing duplicate topic-completed events when onSolve already declares it?
- Q: Which canonical node derives a puzzle's completion effect, and is there a duplicate derivation bypassing it?
- Q: E2E-22-01: does a single puzzle solve still print the friendly completion line twice?
- Q: ENG28-ACTIVATION-01: which node canonically owns formatEvent transcript rendering and suppression of puzzle-activated, and is the effect/event pipeline unchanged?
- Q: ENG28-ACTIVATION-01: which canonical node owns formatEvent transcript rendering for puzzle-activated, and is render-time suppression the only compliant change?
- Q: Can the Playwright MCP browser tools drive the app in this engine-issue-28 session?
- Q: ENG28-ACTIVATION-01 which nodes own puzzle-activated suppression and the effect pipeline?
- Q: Which canonical node owns formatEvent transcript rendering for ENG10-FEEDBACK-01 answer-evaluated prefixes, and is there a duplicate owner?
- Q: Which authored question prompt should enterSwitchFloorQuiz() wait for in the merged app (q-dr-01 or another)?
- Q: Can the Playwright MCP browser tools drive the app in this browser-tester session?
- Q: Where are the canonical Save/Download confirmation routing nodes and the bus-publish seam for engine-issue-16?
- Q: Which canonical node owns answer-evaluated transcript feedback in ENG10-FEEDBACK-01, and is the fixed Correct./Incorrect. prefix duplicated anywhere else in src?
- Q: ENG16-SAVECONFIRM-01: which canonical node owns the Save/Download confirmation path and should GameWindow.makeActions() route through it?
- Q: ENG10 e2e: why did the quiz panel stay hidden when the ask command was submitted immediately after the second east?
- Q: ENG10 browser QA: which seam reliably enters the switchyard quiz and which event names/fields own answer feedback?
- Q: Can the Playwright MCP browser drive the app in this engine-issue-16 session?
- Q: Why do two engine-issue-9 quick-answer browser tests fail on the engine-issue-16 branch?
- Q: ENG16-SAVECONFIRM-01: where do the canonical Save/Download confirmation lines come from and how do sidebar buttons reach them?
- Q: How should browser-tester run e2e on a different port without touching playwright.config.ts for engine-issue-16?
- Q: Where are the quiz pass requirement and remaining wrong-answer allowance derived for the view and rendered in the panel?
- Q: Where are the quiz pass-mark requirement and remaining wrong-answer allowance derived and rendered for ENG30-PASSMARK-01?
- Q: Where is the canonical QuizView shape that the engine-issue-30 pass-mark presentation drift affects?
- Q: Can the Playwright MCP browser tools be called directly from a browser-tester subagent session?
- Q: Where are the quiz pass requirement and remaining wrong-answer allowance derived and rendered for ENG30-PASSMARK-01?
- Q: Where does autosave hook into Game.submit and where is the quarantine download button defined?
- Q: Where do autosave after submit and the quarantined-save download button live?
- Q: ENG24 autosave: why does the post-observer trace assertion fail even though the saved DTO has final state?
- Q: Which canonical nodes own autosave on Game.submit and the five SaveControls buttons for ENG24-AUTOSAVE-01 and ENG31-REMOVEQUARANTINE-01?
- Q: Why do 11 unrelated e2e tests fail on the port-5224 run?
- Q: Where are QuizView.remainingWrong and the fresh-start save writes defined, and which doc sections own them?
- Q: ENG24-FRESHSTART-01/DEDUP-01: which nodes own fresh-start state construction and the live save write?
- Q: ENG30-REMAINING-02: where is remainingWrong derived and which QuizView node is canonical for the red tests?
- Q: Where are QuizView.remainingWrong, createFreshState and the fresh-start save writes defined, and which seam owns them?
- Q: Does any second node implement a conditional use effect or authored useText mapping outside the canonical producer?
- Q: Where is the conditional use producer, authored useText mapping and condition gate owned for W6S-01..04?
- Q: ENG24-REANCHOR-UNIT-02: which node owns typed restart and its fresh-state save, and where is the inherited no-write loop?
- Q: Where are the pass-line requirementLine helper, the unused QUARANTINE_DOWNLOAD_NAME export, the restart fresh-start writes, and the quiz view fields defined for ENG30 re-anchoring and fresh-start QA?
- Q: Revision round 1: where are the two stale e2e expectations that New Game leaves storage empty and typed load restores a seeded score-7 save, now that .newGame() writes a fresh save?
- Q: ward-w7-fixes: canonical owners for parser aliases, unlock denial, quiz starts, hint targets
- Q: Which seams own load confirmation, transient hint clearing on quiz retry, and the quiz requirement aria-live region?
- Q: Why does typing hint after a switchyard quiz retry say there is nothing more to suggest, and how should the browser e2e reach a fresh hint?
- Q: W7F-01..14: which canonical owners implement parser aliases, unlock splitting, gate denial, blockedText shape/adapt, quiz idempotence, transfer announcement, title copy and room hint targets?
- Q: Which canonical nodes supply the approved title copy, help aliases and gate fallback that the four stale e2e assertions must re-anchor?
- Q: Why do four W7 browser tests still fail after the string re-anchor, and is it caused by this slice?
- Q: Which canonical nodes own browser save seeding and continuation for gated later-area e2e traces?
- Q: Which accepted sources own the hub escape reply and interface room prose re-anchored in W7 Beat C, and the 23-room bundle count?
- Q: After the W6 handoff regeneration, which accepted sources own the revised hub and interface room prose asserted by W7 Beat C?
- Q: Which code paths own wrong-order unlock refusal and arrival scenery examine
- Q: Where is the canonical authored win path command sequence and whole-game V4 trace that owns quiz handoffs, hazard lives, teaching ladders and game-won?
- Q: Which canonical nodes own the WR2-B1 wrong-order unlock refusal, WR2-B2 item-first unlock preservation and WR2-E1 arrival scenery examine contracts?
- Q: Who owns arrival register/record/mark scenery prose for WR2-E1?
- Q: Who owns wrong-order unlock refusal for a non-portable item offered as the key-like item (WR2-B1)?
- Q: Bypass check on WR2-B1 refusal literal and WR2-E1 arrival scenery prose: any reimplementation outside the canonical hub?
- Q: Where is the approved dial blocked string pinned in tests, and which authority superseded it in round 2?
- Q: Why cannot the ten turns-since hint ladders unlock through ordinary browser commands on the clean win?
- Q: Do the record and mark aliases in the room-arrival SCENERY entry make resolveScenery ambiguous?
- Q: Why is Continue disabled after reloading a full authored win save?
- Q: Is the zone-1 turns-since hint dead end a content-authoring issue rather than an engine bug, and what content options exist?
- Q: Why did eleven e2e tests fail after the round-2 ward card regeneration, and how were stale expectations re-anchored?
- Q: Why does a crafted v1 save with empty room inventories make 'unlock practice cabinet with practice key' return 'I don't understand that.'?
- Q: Can the coverage graph supply the round-2 dial blocked string, the saving keyword and the state-true hub/Interface prose?
- Q: Where does putHandler() choose toOwnerId for an authored item fixture and how is putInteraction() reused?
- Q: Does mapping every item PUT target to the current room break existing parser verb contracts?
- Q: Why does a clean authored win save fail hasValidReferences and disable Continue after reload?
- Q: ward-round3-fixes: which canonical nodes own exact quiz option text resolution, the existing answer paths and the outside-quiz unknown path?
- Q: Which canonical node owns exact displayed quiz option text as an answer, and where should the WR3-A1 fix and shared option-text normalisation live?
- Q: Which node owns grant-item inventory mutation and how does it keep one owner per item?
- Q: Does grant-item need a new helper to remove authored initialRoom copies?
- Q: Can a Playwright e2e test retry quiz starts until a target option is not the final question?
- Q: Does a wrong free-text quiz answer receive the quiz's out-of-range string?
- Q: ward-round3-fixes: which canonical nodes own exact quiz option text resolution, answer N/bare N and the outside-quiz unknown path?
- Q: Why did the full-win e2e fail after the F3 ownership fix, and which failures were e2e fixture mistakes rather than product gaps?
- Q: WR4-B1/B2/C1: which canonical nodes own put/take placement feedback, transfer-item ownership and out-of-room give feedback?
- Q: Where are item ownership and current-room visibility owned, and can a block placed in a visible fixture stay nameable?
- Q: Can out-of-room give/show with an unresolvable item emit the canonical absence line without a new Command variant or content card?
- Q: Who owns the fallback source owner for a take when no visible open container branch applies (WR4-B1 closed-cabinet retrieval)?
- Q: Where do putHandler(), takeHandler(), describeTarget(), ItemVisibility, formatEvent(), GameEvent, TitleScreen, SaveControls and GameViewData live, and what real event names and view fields should browser assertions use?
- Q: Does the assistance orientation quiz always present questions in the authored questionIds order?
- Q: Why does a save written immediately after 'place practice block in practice cabinet' get quarantined as invalid-content on reload?
- Q: WR4 persistence blocker: which canonical SaveManager nodes reject a state.rooms key that is a fixture item ID holding a placed item?
- Q: Which SaveManager reference validation quarantines a fixture-owned item inventory key, and what is the smallest canonical fix?
- Q: After the SaveManager fix, does a save written with the practice block placed in the fixture cabinet reload with Continue enabled, and is the invalid-json quarantine path still intact?
- Q: Where is the out-of-room give/show absence feedback handled and is a new Command variant required?
- Q: WR4-C1-FIX browser QA: which canonical nodes own out-of-room give/show feedback and the real transcript/state fields?
- .prettierrc.json
- Q: Where is P-TAKE-01 takeHandler and what governs portable items?
- Q: Find a document heading node named Room entry text
- Q: graphify section '6.1' — which document owns the event to view mapping?
- Q: Which coverage-graph nodes document the tutorial-complete gate for hub east/north?
- Q: Where are use interaction effects, ItemDefinition and useHandler owned?
- node-shims.d.ts
- TabBar
- Q: Which canonical node enumerates the conversation menu and how do closed node topics remain standing topics under npcs.md section 5?
- Q: Where is the authoring-only key set and the stray-authoring-key placement check owned, and which collections does the walk visit?
- Q: Query formatEvent, GameEvent, GameWindow, OutputLog, scrollToLatest, pinnedToLatest for UI-LOGSCROLL scroll geometry E2E
- Q: MD-RENDER-01: which canonical UI node owns the marked DOM-only renderer boundary for transcript and panel Markdown?
- Q: Which canonical UI node owns the Markdown-to-DOM renderer boundary and is there an existing owner to reuse?
- Q: Where is the stray authoring-key guard defined and is AUTHORING_KEYS the sole owner?
- Q: Which canonical UI node owns the Markdown-to-DOM renderer boundary and is there an existing owner to reuse?
- Q: pinnedToLatest node in graphify-out/graph.json
- Q: MD-RENDER-01: which canonical UI node owns the Markdown to DOM boundary?
- Q: MD-RENDER-01: is there an existing link allowlist or text-node helper to reuse?
- Q: MD-RENDER-01: why do seven tests fail after the renderer is implemented?
- Q: FakeElement FakeDocument .createTextNode() installFakeDocument() OutputLog appendLine() — which node owns the fake text-node tagName casing that caused markdown renderer test failures?
- Q: MD-RENDER-02/11/15: which canonical nodes own the ___person___ bold-italic shape, raw HTML newline preservation and rejected-link label text?
- Q: MD-RENDER-01 round 1: which canonical nodes own bold-italic emphasis, raw-HTML leaf text and rejected-link labels in the markdown renderer?
- Q: MD-RENDER-01 round 1: after adding plainText() and boldItalicMarker(), are there duplicate canonical nodes, bypasses or new cross-layer edges?
- Q: MD-RENDER-01 round 1: is there an existing plain-token-text extractor or triple-marker detector to reuse before adding plainText() and boldItalicMarker()?
- Q: Which UI nodes own transcript echo, panel channels and the fake DOM for MD-UI-01 to MD-UI-10?
- Q: QuizPanel .refresh() requirementLine() FakeElement createTextNode() OutputLog — how is the quiz requirement rendered and how does the fake text node expose tagName for UI-PASSMARK-A11Y-03?
- Q: MD-UI-01: which canonical UI nodes own the plain/Markdown transcript channels and how do appendPlain, appendMarkdownBlock and appendMarkdownInline reuse them?
- Q: MD-UI-01 reviewer-FAIL round: which graph nodes own block/inline markdown channels, quiz requirement order and GameWindow event routing?
- Q: MD-UI-01 round 1: which canonical UI node owns block vs inline transcript channels after removing the NUMBERED_OPTION heuristic, and can the first MD-UI-09 test stay green?
- Q: MD-UI-01 round 2: which canonical UI node owns ordered-list numbering (OL start) and the transcript block channel for formatted event lines?
- Q: MD-HELP and MD-STATUS: which canonical nodes own generated help, room entry lines and status copy?
- Q: COMMAND_TABLE helpText() CommandSpec DIRECTIONS describeRoom() scoreHandler() formatEvent() topicLabel() RoomSummary — which canonical nodes own grouped help and room-entry text?
- Q: MD-HELP-01/MD-STATUS-01 round 1: which canonical nodes own the 21-verb COMMAND_TABLE group split, the Saves help section, and the four-entry room heading?
- Q: Which canonical nodes own generated help text, transcript rendering and the four-part room heading for the MD-HELP-01/MD-STATUS-01 e2e updates?
- Q: MD-CSS-01–07: which canonical node owns transcript styling, and are there competing stylesheets or inline style writers to bypass?
- Q: MD-CSS-01–07 browser QA: which canonical nodes own transcript CSS, table/fence DOM shape and the Pages footer link?
- Q: CommandSpec CommandTableModule ParserLike PutFixture npcState resolveNpcRaw import owners for tests/parser/CommandTable.test.ts
- Q: MD-STATUS-02 roomEntryLines room description paragraph break look message; W6H-COUNTS-01 accepted card item count
- Q: Do style.css, .output-log and .table-scroll exist as labels in graphify-out/graph.json for MD-CSS browser QA?
- Q: Does the coverage graph (docs/graphify-out/graph.json) describe the Markdown transcript CSS requirements in spec sections 8 and 10.12?
- package.json
- ConditionalUseSeam.test.ts
- Q: Which UI node owns resize/reflow re-pinning of the overflowing transcript, and can an existing owner of scroll positioning be reused?
- Q: Which node owns the authoring-key placement rule in the YAML content schema, and where is the authoring-only key set?
- Parser.ts
- Q: Which surface duplicates the authored conversation prompt in slice2-convprompt (UI-CONVPROMPT-01)?
- Q: describeTarget() examineHandler() ActorState DialogueSystem describeScenery() message() SINGLE_ALIASES Command ParsedCommand EffectApplier .react() inferAskActor() — where is examine-on-NPC wording owned?
- Q: Is there a second owner of the panel prompt render after removing the duplicate?
- Q: DialogueSystem .react() endConversation() ConversationFlow.ts ActorState byeCommand npcHandler() message() formatEvent CommandTable.ts — silent bye acknowledgement
- markdown.spec.ts
- Q: Which canonical UI node owns block Markdown ordered-list rendering and which authored catalogue supplies the ward calibration topic response?
- Q: Does the running Assistance Ward load the regenerated intake prose, tally token description and Nia default dialogue?
- Q: Where do the shared unknown-command response, the hint cooldown refusal, the out-of-quiz answer message and the sidebar topic label live?
- Q: Where are the canonical owners for shared unknown command feedback, hint cooldown refusal, out-of-quiz answer, ward completion label and published topic-completion notices?
- GameViewData.ts
- Q: Does the ConversationPanel conversation menu expose option numbers to assistive technology, or does Playwright's snapshot merely omit them?
- LoadConfirmation.test.ts
- Q: Where does the YAML schema enforce authoring-only keys, and which artefacts does the stray-key walk reach?
- SaveDto
- Testing strategy
- Q: Is the Goodbye. acknowledgement reimplemented outside DialogueSystem?
- Q: Which existing owner applies a message effect into buffered events in core?
- Q: Where is the in-conversation bye acknowledgement and conversation-exit seam owned?
- Q: Which surface owns the authored conversation prompt after slice2-convprompt, and what do ConversationPanel.refresh and formatEvent render?
- Q: Which real authored content IDs drive the arrival AI yes/no suggested prompt?
- Q: After the application viewData split, are areaViews, quizView and hintViews duplicated or bypassed?
- Q: After adding the targeted-use seam, are there duplicate canonical nodes or bypasses of the targetedUses hubs?
- Q: Where are the canonical owners for shared unknown feedback, hint cooldown refusal, out-of-quiz answer, sidebar ward label and published topic-completion filtering?
- Q: Bypass audit: do the new shared strings or the publish filter reappear outside their canonical hubs?
- markdownRendering.test.ts
- Q: Where are the canonical SaveManager slot API, validation reasons and in-memory persistence fixtures for the slots-core red tests?
- Q: Which hand built SaveManager fakes in tests need the new slot methods so typecheck stays green?
- Q: Do any production files bypass slotKey, cursor advancement or validate outside SaveManager?
- Q: Where do the canonical save slot API, envelope, cursor key and validation contracts live?
- Q: What canonical cursor and rngSeed contracts should the four slots-core fixture mistakes assert?
- Q: Where are the canonical SlotBank, SlotStatus and SlotSummary definitions and what should the fixture do?
- Q: Game MetaAction SaveManager .saveSlot() .loadSlot() .slotSummaries() .dispatch() .getViewData() GameViewData Random .seed() GameState
- Q: Where do the meta classifier, Game facade, slot SaveManager and view builders live, and can they be shared without duplication?
- Q: Do C-05, E-02 and E-04 slot tests conflict with canonical validation and save semantics?
- Q: Game MetaAction .saveSlot() .loadSlot() .slotSummaries() GameViewData makeStateDto() makeBundle() .validate() Position 4.1 Meta actions 7.2 View data
- Q: Which canonical nodes own GameWindow, ScorePanel, SaveControls, SaveActions, GameViewData.slots, SlotSummary and the save-slot and load-slot meta actions for the slots UI slice?
- Q: Does any existing production node render slot summaries as sidebar rows before SlotsPanel is added?
- Q: Which nodes own SlotsPanel, slot summaries and the aside mount order for slots-ui QA?
- Q: Which nodes own slot keys, slot summaries and the accessibility keyboard order constant for the slots e2e pass?
- Q: Do the accepted arrival AI card and generated bundle contain the phrase Failure is deletion for topic-ai-failure?
- Q: Which canonical anchors re anchor the twelve stale E2E expectations?
- Q: Which canonical nodes own the calibration checklist reply rendering and its test, and how should the W6-REGEN assertion survive response reordering?
- Q: Which canonical node owns the hint-content unlock-key check for nested any/all counter-at-least Conditions?
- Q: Which canonical nodes own Game.importSave, the import transcript clearing, the single Game imported. notice and the loadFailureMessage failure copy for I-01?
- MemoryContentIo
- Player voice conversation menu labels
- GameStateDto
- Q: Which canonical nodes own the UI DOM layout, help copy, Markdown renderer and save/slot panels for the terminal-theme slice?
- Q: Is there an existing owner for import transcript clearing that a new GameWindow field would duplicate, and does the application need a UI edge?
- Q: Where is AUTHORING_KEYS defined, what is its membership, and how does strayFindings use it for the stray-authoring-key walk per content-toolchain.md §2 D4 and §5 authoring-block handling?
- CalibrationReplyMarkdown.test.ts
- Q: Which node owns the hint-content unlock counter-key validation and is there an existing collector for nested any/all counter-at-least keys?
- contentToolchain.ts
- CommandTable.ts
- Q: Is COLLECTION_KEYS a duplicate canonical node across tools/content/schema.ts and tools/content/generate.ts, and is there a bypass of the AUTHORING_KEYS stray-key hub?
- Q: Where are AUTHORING_KEYS, COLLECTION_KEYS, strayFindings(), shapeFinding() and parseCardSet() defined, and how does AKP-06 probe authoring-block keys?
- Q: Which canonical nodes own YAML quiz option shorthand to DTO mapping for generator and bundle?
- Q: Which canonical nodes own the three item use producer test files and authored use set-flag effects?
- Q: Which canonical nodes own the authored room, quiz and count fixtures that pin stale Switchyard IDs after the Relay Tower card regeneration?
- Q: Is RuntimeGameState a duplicate canonical node across src/core/GameState.ts and tests/fixtures/persistence.ts, and how was it resolved?
- Q: How must a crafted valid v1 save be shaped so that actor and item resolution work in browser QA seeding for the Lexicon Dome flows
- Q: Does the gated area-change lives reset apply on both legs through room-1-2-concourse in the return direction from room-archive-loft
- Q: fixture-tutorial-skip standing contract check for tests/fixtures/saves/tutorial-complete.json
- adapt.ts
- Q: Which canonical owners fix the bell-wire reply, the scenery unlock name and the case-rail/whist-table/plate-frame aliases, and where do the flag tables live after the line-cap split?
- Q: Where should the browser theme preference live without duplicating game save storage?
- Q: Dead code pass: which helpers made unreachable by dropping ask/tell, free text and keyword topic matching?
- Q: How can the Game tabpanel own ARIA wiring while the native main landmark and its five transcript children stay intact for the frozen layout tests?
- asObjectArray
- Q: Which node owns the visual order of the Help, Game and Saves tabs while Game remains the default?
- Q: Which node owns the dark palette values and what values keep DOS styling and contrast after the background moves to #00004d?
- Q: Can the pre-existing Vite dev server on port 5173 be used for terminal-theme browser exploration in this worktree?
- Q: W6-15/W6-16 duplication round: COLLECTION_KEYS is a canonical label defined twice (tools/content/schema.ts L146 13 members used by strayFindings; tools/content/generate.ts L122 8 members used in collectCard). Minimal no-behaviour-change resolution?
- Q: Which canonical nodes own the terminal theme tab strip, help renderer, theme preference and save button seam for terminal-theme browser QA?
- Q: Which CSS rule owns title overlay button colours and focus ring contrast in both themes?
- Q: After graphify update, are the retired nodes gone and are there duplicate hubs, bypasses or cross-layer imports?
- Q: Which canonical nodes own YAML quiz option shorthand to DTO mapping and generated question emission (GEN-QOPT-01/02)?
- Q: Is there a duplicate canonical node or a bypass for quiz option stringification after adding optionTextOf()?
- Q: Where are the canonical whole-game V4 trace and accepted Relay Tower NPC handoff topics after regeneration?
- Q: Where are the canonical ContentBundle, QuizSystem, HintSystem and HintSequence owners for re-anchoring quiz/hint Vitest fixtures after the Relay Tower card regeneration?
- Q: What are the authored Assistance Ward orientation quiz answers and the exact Priya recovery commands?
- Q: Where are the SaveControls export and import seam and the v1 save envelope validated?
- Q: W7 Relay Tower finding 5: do hints lagging the room and outliving the puzzle indicate a code defect in HintSystem?
- Q: Which canonical nodes own the stale re-anchored tests for w6-lexicon-dome W6-01 zone1CardSet accepted card set, W6-12/W6-13 room-1-2-concourse RoomEntryTranscript, W6-13/W6-14 AuthoredWinPath W7R-QUIZ-01 hub east/loft west dome hop?
- Q: Where is the themed title overlay button rule and overlay padding defined for the terminal theme recheck?
- Q: Which canonical UI nodes own the Game/Help/Saves tabs, Saves panel controls, help text and themed title overlay buttons for terminal-theme E2E?
- Q: Which canonical nodes and E2E guards own stale content fixtures after the Relay Tower reauthor?
- Q: How to reanchor four stale E2E fixtures after the Relay Tower reauthor: quick-answers quiz seam, w7-full-win interface detour step, w7-opening-walkthrough signal vault route, ward-give-feedback orientation completion line
- Q: Four failing e2e specs after reanchor: quick-answers quiz seam, w7-full-win interface detour step, w7-opening-walkthrough signal vault route, ward-give-feedback orientation completion line
- Q: Where does the Topic completed line appear for the Assistance Ward orientation checkpoint, and what does the save quiz state hold after completion?
- Q: Where should restart clear the output-log transcript so both the typed alias and the Restart button cover it?
- Q: Does GameWindow SaveActions restart clear the output log for both typed restart and the Restart button?
- Q: Which seams and authored strings anchor the restart-clears-transcript E2E and the stale dial/saving prose pins?
- Q: Does a completed quiz legitimately persist the reset quiz shape (endQuiz calls resetQuiz, index 0, questionIds [], answers [], activeQuizId omitted)?
- Q: Where does the Topic completed line appear for a shared-topic quiz, and what does the dial turn show?
- Q: Why does a second explicit hint inside the cooldown print the refusal twice in the mill threading-order context?
- Q: Why does a second explicit hint inside the cooldown print the refusal twice in the mill threading-order context?
- Q: Does the rotating topic-ai-default reply deterministically after a prior default use in one session
- Q: Which nodes own the GitHub Pages deploy workflow steps and job dependencies?
- Q: Where is the four-sheet note chain copy and the dome greeting defined?
- Q: formatEvent GameEvent TitleScreen SaveControls GameViewData QuizView real names for round-2 re-anchor assertions
- Q: round-2 e2e repair: which hazard-free quiz anchor replaces quiz-relay-prologue and how is it reached
- Q: Which engine channels carry task success and failure feedback to the player, and where is the success signalling contract documented?
- Q: How do the Lexicon Dome E2E tests start past the ward and what should they pin?
- Q: Which nodes own quizView(), the quiz bundle fixtures and the active-quiz view wiring for the conversation-session fixture fix?
- NPCs and conversation
- QuizOptionNormalisation.test.ts
- Q: Conversation session refactor browser QA: where do session lifecycle, menu enumeration, view data and event formatting live?
- Q: Which canonical node decides when a scored quiz finishes early, and are there parallel pass-reachability implementations outside it?
- Q: HintSystem resolveContext() sequenceForTarget() hintViews() GameViewData HintPanel hintTargetId(): who owns explicit target precedence and the settled hint view clears?
- Q: Where do the canonical single speaker handover, conversation view enumeration, bare integer topic selection and conversation end ordering live for slice-menu-speaker?
- Q: Where does the second-talk single-speaker handover belong and why does the C-02 talk ai fixture fail?
- Q: Where does the second-talk single-speaker handover belong and why does the C-02 talk ai fixture fail?
- Q: Why does the addressed-actor-already-talking regression fail and where is the single speaker handover gated?
- Q: Where do the canonical single speaker handover, conversation view enumeration, bare integer topic selection and conversation end ordering live for slice-menu-speaker?
- Q: Why is the conversation region hidden after talk ai in Intake and Demonstration rather than naming the AI?
- Q: Where is the authored set-actor-state effect applied and why does it clear the engine talking role for C-05?
- Q: Which e2e specs type retired ask/tell commands and where is reachRelayHall defined?
- Q: Which tests and fixtures pin retired conversation behaviour and which kept files import the shared wardW7Fixes fixture before the conversation session refactor?
- Q: Which canonical owners resolve typed hint targets, room ladder selection by stuck counter, and plate frame slot aliases for W7PM-09 and W7PM-10?
- Q: Where are the regenerated Pattern Mill deferral copy, reward joins and Bobbin Window exit sentence verified in the running app?
- Q: Pattern Mill W7 findings: ratchet ratchet use, plate put phrases, npc give show item loss, section lights, weft hint ladder, give word order, score grammar
- Q: putInteraction() transferItem() useHandler() examineHandler() sceneryInRoom() HintSystem explicitHint() formatEvent() resolveGameCommand() ParseResult ScoreTracker GiveShowMatch
- Q: Which E2E file and driver own the full authored win, and where is the suite declaration?
- Q: Which code seams and authored hint IDs decide Weft Counter ladder selection, else plate slot wording and Warp Walk section lights?
- tsconfig.json
- Q: Can a seeded else plate save leave the plate in both the player inventory and room-colour-court?
- Q: Where are the conversation session lifecycle, activeTopicsFor menu selection, Game.getViewData conversation source, endQuiz session close and the npc content special keyword gate implemented?
- Q: Why does the TN-08 chrome test see an empty panel, and which canonical owner supplies the conversation view name?
- Q: seedConversation conversationOf sessionState sessionGame
- Q: Review finding 1: should quizView keep the empty prompt branch for a quiz with no current question?
- Q: Cleanup: where are quizView, the bare integer comment and the catch-all comment owned?
- Q: Where is the content:verify npm script chain configured and what nodes own it?
- Q: Where is the Direction union defined and which nodes own the content:verify Prettier gate?
- Q: Where are the canonical nodes for authored conversation topic completion, flag-changed and topic-completed events, menu prompt labels and the E-02 Priya success-signalling pins?
- ConversationMenuSelection.test.ts
- CommandTable.ts
- Q: Why does the out of range menu message now say 1 to 5 after node standing enumeration landed?
- Q: hintViews() .getViewData() GameViewData HintPanel resolveContext() sequenceForTarget() hintTargetId() HintSystem explicitHint() quizEnded() puzzleSolved() quizView(): who owns the hint view clear and target completion filter?
- Q: Where are the targeted bell-wire use reply, the unlock scenery target display name and the exact-noun scenery examine resolution owned?
- Q: Dead-code cleanup verification after conversation refactor and ward special match migration: are AskTellMatch/isAskTellMatch, findDeclaredObjectPhrase, retiredKeywordFindings, the talking role or any zero-reference export genuinely unreachable?
- Q: Preexisting menu index: which nodes enumerate the printed conversation options versus the typed topic index?
- Q: Which canonical nodes own the authored hint auto-offer threshold and the stuck-turn crossing tests after the Relay Tower threshold change?
- DialogueSystem.ts
- Q: Does the out-of-range conversation menu message diverge when a gated line is printed?
- Q: Which canonical node owns addressed-actor name resolution for talk-to the engineer versus talk-to engineer in the Relay Switch Gallery?
- Q: Which canonical nodes own repeated completed use and second take feedback so stale success text is not replayed?
- Q: OutputLog SaveControls GameEvent GameViewData GameWindow TitleScreen ScorePanel SaveManager RoomSummary .importSave() .clear() .openImport() — who owns import transcript clearing and the single Game imported. notice for I-01?
- Q: Does isTargetComplete() in hintViews() hide unrelated ladders that share a spec topic when one quiz passes?
- Q: Why did the printed Warp Dresser number appear to select the wrong topic before the prompt relabelling?
- PuzzleSystem.ts
- engine-issue-30-passmark.test.ts
- DuckPanel.test.ts
- RecordingGame
- eslint.config.js
- messageTexts
- Assistance Ward — W7 revision progress
- displayNames.ts
- PuzzleItemProtection.ts
- CalibrationReplyMarkdown.test.ts
- Q: Which canonical node owns leading-article stripping for the addressed-actor command seam and how is it reused without a second resolver?
- Q: Which canonical owners handle repeated completed uses and second takes without replaying stale success text or moving state?
- Q: QuizPanel HintPanel quiz-ended getViewData() hintViews() PassMarkQuizView QuizView.remainingWrong GameViewData
- Q: preexisting-menu-index: why does the number printed beside the dressing order line not select the dressing order teaching at the Warp Dresser?
- Q: QuizPanel HintPanel getViewData() hintViews() GameViewData PassMarkQuizView SaveControls TitleScreen quizEnded() evaluateAnswer() endQuiz
- Q: SuccessSignalling.test.ts completingPriyaTurn() priyaSetup() authoredReply() conversationTopics topic-completed EffectApplier activeTopicsFor() — where are the Priya reason/confirmation pins and what emits topic-completed
- Terminal

## God Nodes (most connected - your core abstractions)
1. `vitest` - 169 edges
2. `ContentBundle` - 140 edges
3. `GameEvent` - 129 edges
4. `GameState` - 112 edges
5. `Effect` - 79 edges
6. `GameStateDto` - 70 edges
7. `authoredGame()` - 69 edges
8. `asText()` - 68 edges
9. `Command` - 66 edges
10. `makeBundle()` - 65 edges

## Surprising Connections (you probably didn't know these)
- `1. Scope` --references--> `ConversationNode`  [INFERRED]
  docs/developer/combat.md → src/core/npcs/ConversationNode.ts
- `2. Model` --references--> `QuizStateDto`  [INFERRED]
  docs/developer/combat.md → src/core/QuizStateDto.ts
- `5. Hints` --references--> `ScoreTracker`  [INFERRED]
  docs/developer/combat.md → src/core/scoring/ScoreTracker.ts
- `1. Purpose` --references--> `ContentBundle`  [INFERRED]
  docs/developer/content-toolchain.md → src/content/ContentBundle.ts
- `NPCs and conversation` --references--> `TopicEntry`  [INFERRED]
  docs/developer/npcs.md → tests/content/SpecTopics.test.ts

## Import Cycles
- 2-file cycle: `tests/fixtures/persistence.ts -> tests/fixtures/slots.ts -> tests/fixtures/persistence.ts`

## Communities (522 total, 10 thin omitted)

### Community 0 - "engine-issue-16-saveconfirm.spec.ts"
Cohesion: 0.09
Nodes (26): continueSavedGame(), liveTurn(), delta(), SaveEnvelope, boot(), openSession(), LiveEnvelope, liveEnvelope() (+18 more)

### Community 1 - "GameViewData"
Cohesion: 0.12
Nodes (19): 6.1 Event to view mapping, 7.1 DOM layout, 7.2 View data, 7. UI structure and view-model, Persistence and UI, 6. Events and UI, 7. State, events and UI, ConversationView (+11 more)

### Community 2 - "TopicResponse.ts"
Cohesion: 0.25
Nodes (18): createTopicResolver(), activeNode(), applyAll(), MutableNpcState, applyTopicEffects(), fallBackAfterOnce(), handleConversationTopic(), incrementUses() (+10 more)

### Community 3 - "InteractionRules.ts"
Cohesion: 0.15
Nodes (20): authoredUseEffects(), flagEffects(), hasMatchingName(), hasSpoken(), markSpoken(), matchingInteraction(), normalise(), putInteraction() (+12 more)

### Community 4 - "parser.ts"
Cohesion: 0.04
Nodes (74): CommandHandler, ParsedCommand, getCommandHandler, hasItem(), isInConversation(), message(), npcHandler(), CommandSpec (+66 more)

### Community 5 - "UnlockTargetNudge.test.ts"
Cohesion: 0.29
Nodes (13): loadVerbTable(), messageTexts(), stateSnapshot(), W7_CABINET_ID, W7_CABINET_NAME, W7_KEY_NAME, W7_UNLOCK_COMMAND, w7UnlockBundle() (+5 more)

### Community 6 - "slotGame.ts"
Cohesion: 0.08
Nodes (31): SlotSummary, LOCAL_AREA_ID, LOCAL_WORLD_ID, MemoryStorage, changedKeys(), hasEndEvent(), makeSetup(), makeState() (+23 more)

### Community 7 - "generateContent"
Cohesion: 0.21
Nodes (16): Generator reuse, Line index, Required seam, What is reused, CatalogueEmit, cleanEntry(), emitCatalogue(), indentJson() (+8 more)

### Community 8 - "validateContent.ts"
Cohesion: 0.05
Nodes (53): 2. Ownership and worlds, 3. Exits and items, 4. Reading and scoring, 5. Integration points, 6. Gates, 7. Card format, 8. Reviewer and playtest checks, 9.1 Definition of done (+45 more)

### Community 9 - "ScoreTracker"
Cohesion: 0.06
Nodes (39): 10. Scoring with many puzzles per topic, 11. Win check owner, 12. Behavioural guarantees, 3.2 World, area, room and item definitions, 3. Content bundle and registration, 6. Canonical event union and rendering, 9. Effect to event mapping, Application and UI contracts (+31 more)

### Community 10 - "content/index.ts"
Cohesion: 0.07
Nodes (19): 4. Failure consequences, SAVED_AT, START_ROOM_TITLE, SeedState, AreaDefinition, actorStates, actors, areas (+11 more)

### Community 11 - "helpers.ts"
Cohesion: 0.11
Nodes (17): authoredArea, authoredStartRoom, authoredWorld, AUTO_CURSOR_KEY, seedCounts, selectGameTab(), selectTab(), SlotBank (+9 more)

### Community 12 - "verbs/index.ts"
Cohesion: 0.13
Nodes (32): describeScenery(), examineInteraction(), isSceneryVisible(), sceneryDisplayName(), sceneryInRoom(), ContainerOwner, describeRoom(), describeTarget() (+24 more)

### Community 13 - "compilerOptions"
Cohesion: 0.08
Nodes (26): compilerOptions, allowImportingTsExtensions, allowUnreachableCode, allowUnusedLabels, erasableSyntaxOnly, exactOptionalPropertyTypes, forceConsistentCasingInFileNames, isolatedModules (+18 more)

### Community 14 - "ContentBundle"
Cohesion: 0.07
Nodes (40): 1. Purpose and authority, 5.1 Door and container verbs, 5.2 Verb table and handler signature, 5.3 Display names in generated lines, 5. Canonical command union and verbs, 8. Behavioural signatures, 7. Core contracts, 1. Scope (+32 more)

### Community 15 - "npcs.ts"
Cohesion: 0.06
Nodes (39): SessionState, ACTOR_ALIAS, ACTOR_ID, actorState(), always, byeCommand, ConditionEvaluatorCondition, CountingRandom (+31 more)

### Community 16 - "ducks.ts"
Cohesion: 0.12
Nodes (33): collectionBundle(), applyEffects(), BLOCK_ITEM_ID, CreateInitial, DUCK_ALIASES, DUCK_ITEM_ID, DUCK_NAME, duckBundle() (+25 more)

### Community 17 - "transportNames.ts"
Cohesion: 0.09
Nodes (45): revealLine(), AI_FALLBACK_ID, AI_ID, BLOCK_ID, BLOCK_NAME, CABINET_ID, CABINET_NAME, CAPS_ID (+37 more)

### Community 18 - "parsedCard"
Cohesion: 0.09
Nodes (23): CardData, cleanParsedSet(), definition(), roomData(), parsedSetOf(), cards(), Data, cardsFor() (+15 more)

### Community 19 - "GameEvent"
Cohesion: 0.06
Nodes (32): vitest, GameEvent, AuthoredGameFixture, SchedulerContract, RecordingBus, EventBusFactory, FormatEventFunction, loadFormatEvent() (+24 more)

### Community 20 - "ui.ts"
Cohesion: 0.05
Nodes (61): QuarantineDto, LoadFailureReason, loadFailureMessage(), MESSAGES, makeEnvelope(), QUARANTINE_KEY, SAVE_KEY, absentElement() (+53 more)

### Community 21 - "commandResolution.ts"
Cohesion: 0.13
Nodes (27): actorAndRemainder(), addressedActorTokens(), answerCommand(), bareAnswerCommand(), conversationCommand(), DIRECTION_BY_TOKEN, directionCommand(), exactOptionAnswerCommand() (+19 more)

### Community 22 - "zone1.ts"
Cohesion: 0.10
Nodes (29): Finding, generatedRoomIds(), zone1Cards(), zone1Cards(), zone1Generation(), CONTENT_SOURCES, RETIRED_STUB_PATH, SRC_SOURCES (+21 more)

### Community 23 - "GameState.ts"
Cohesion: 0.10
Nodes (26): createComposedReaction(), adoptSeed(), createGame(), END_STATE_COMMANDS, recordSeed(), areaViews(), initialBatch(), quizView() (+18 more)

### Community 24 - "Game"
Cohesion: 0.06
Nodes (65): 2. Boot, title screen and session start, 3.3 Loading and validation, 4.1 Meta actions, 4. Game façade and meta actions, 10. Out of scope, 1. Scope and goals, 2. Design principles, 3. Layers and dependency direction (+57 more)

### Community 25 - "scaffold.ts"
Cohesion: 0.10
Nodes (35): CONTENT_ROOT, COVERAGE_PATH, coverageOptions(), diskIo(), main(), printFindings(), readCards(), ROOT (+27 more)

### Community 26 - "Core"
Cohesion: 0.17
Nodes (13): Core, 3. Condition, ExitDefinition, Exit, Room, Condition, isConditionMet(), Precondition (+5 more)

### Community 27 - "content.ts"
Cohesion: 0.10
Nodes (36): CreateInitial, BASE_AREA, BASE_ITEM, BASE_ROOM, BASE_WORLD, bundleWithTopic(), COVERAGE_TOPIC_IDS, CoverageTopicIds (+28 more)

### Community 28 - "topicOverlap.ts"
Cohesion: 0.14
Nodes (32): CardEntry, ALWAYS_TRUE, areLiteralsExclusive(), ASK_TELL_KINDS, checkTopicOverlap(), childrenOf(), conditionOf(), DataRecord (+24 more)

### Community 29 - "SaveManager.ts"
Cohesion: 0.13
Nodes (33): createSaveManager(), ENTITY_RECORD_KEYS, hasOptionalNumber(), hasUniqueItemOwnership(), hasUniqueProgress(), hasValidFlagReferences(), hasValidHazards(), hasValidHints() (+25 more)

### Community 30 - "authored.ts"
Cohesion: 0.11
Nodes (10): authoredNpc(), AuthoredStateOptions, FOREMAN_ID, gameplaySnapshot(), ProducerStateOptions, seededNpcs(), SWITCHYARD_AREA_ID, SWITCHYARD_WORLD_ID (+2 more)

### Community 31 - "persistence.ts"
Cohesion: 0.06
Nodes (52): Session, SessionStatus, collectionState(), asRuntime(), EffectApplierDependencies, envelopeText(), FIXED_ISO, FixedClock (+44 more)

### Community 32 - "deploy"
Cohesion: 0.06
Nodes (32): runs-on, steps, concurrency, cancel-in-progress, group, environment, if, needs (+24 more)

### Community 33 - "TransportNamesAuthoring.test.ts"
Cohesion: 0.11
Nodes (30): cardsWithRefusalText(), expectOneShapeFinding(), ParsedRoom, refusalFindings(), markedRoomsCard(), authoredCards(), cardsWithExitBlock(), cardsWithRoomHints() (+22 more)

### Community 34 - "engine-issue-11.spec.ts"
Cohesion: 0.21
Nodes (7): areaHeaders(), authoredArea(), expectCurrentCard(), headerFor(), panelLines(), PROGRESS, TOTAL_SCORE

### Community 35 - "activeTopicsFor"
Cohesion: 0.09
Nodes (28): 10.1 Free-text topic-overlap proof, 10. Structural validation gates, 11.1 Definition of done, 11.2 Hard constraints and escalation, 11. Agent acceptance for NPC cards, 2. Model, 3. Commands and topic resolution, 4. Conversation flow (+20 more)

### Community 36 - "Quiz combat"
Cohesion: 0.17
Nodes (12): 1. Scope, 2. Model, 4. Commands and events, 5. Hints, 6. Card format, 7. Reviewer and playtest checks, 8.1 Definition of done, 8.2 Hard constraints and escalation (+4 more)

### Community 37 - "terminal-theme.spec.ts"
Cohesion: 0.14
Nodes (11): HelpStyles, helpStyles(), ReadingStyles, readingStyles(), seedTheme(), THEME_KEY, FocusRing, PANELS (+3 more)

### Community 38 - "LoadResult"
Cohesion: 0.08
Nodes (8): LoadResult, SlotBank, SlotLoad, SlotWrite, SlotsSaveManager, FakeSaveManager, RecordingSaveManager, RecordingSaveManager

### Community 39 - "scaffold.ts"
Cohesion: 0.07
Nodes (31): 3. Scaffolds, Acceptance criteria, Artefacts, CLI route, Decision, Edge kinds, Graph shape, How agents interact with the graph (+23 more)

### Community 40 - "Q: acceptedCards() expectedZone1Counts() zone1CardSet() AcceptedContentHandoff.test.ts ContentBundle conversationTopics ConversationTopic ConversationNode validateCards() parseCardSet() CardSet ParsedCardSet"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: acceptedCards() expectedZone1Counts() zone1CardSet() AcceptedContentHandoff.test.ts ContentBundle conversationTopics ConversationTopic ConversationNode validateCards() parseCardSet() CardSet ParsedCardSet, Source Nodes

### Community 41 - "ScoreTracker.ts"
Cohesion: 0.13
Nodes (23): areaPairForRoom(), areaPairForTopic(), ensureProgressRow(), maxScoreOf(), MutableAreaProgress, applyStateEffect(), Announce, AreaPair (+15 more)

### Community 42 - "npc.ts"
Cohesion: 0.36
Nodes (10): authoringOf(), authoredTopics(), checkNpc(), defaultTopicFindings(), nodeTopicFindings(), readyStateFindings(), reservedFindings(), retiredKeywordFindings() (+2 more)

### Community 43 - "SuccessSignalling.test.ts"
Cohesion: 0.25
Nodes (14): sessionGame(), sessionState(), afterTopic(), authoredNode(), authoredReply(), authoredTopic(), completingGame(), completingPriyaTurn() (+6 more)

### Community 44 - "content/schema.ts"
Cohesion: 0.12
Nodes (27): ParseResult, asArray(), asRecord(), actorShape, actorsShape, AUTHORING_KEYS, blockedTextFinding(), blockedTextFindings() (+19 more)

### Community 45 - "Content toolchain"
Cohesion: 0.33
Nodes (6): 1. Purpose, 4. Validation, 6. Ownership, 7. Coverage-graph extraction, Content toolchain, Free-text topic-overlap proof

### Community 46 - "ItemUseProducers.test.ts"
Cohesion: 0.12
Nodes (15): changedFlags(), eventTypes(), producerState(), requirementFlags(), expectProducer(), ProducerCase, submitCase(), expectSceneryExamineLeftStateAlone() (+7 more)

### Community 47 - "renderMarkdown.ts"
Cohesion: 0.26
Nodes (22): isAllowedLink(), ALIGNMENTS, boldItalicMarker(), childTokens(), collapseNewlines(), elementOfNodes(), inlineElement(), literalText() (+14 more)

### Community 48 - "submit"
Cohesion: 0.18
Nodes (11): FIXTURE, openDresserMenu(), SaveEnvelope, liveSave(), expectWorkspace(), passAuthoredQuiz(), reachRelayHall(), startFromLiveSave() (+3 more)

### Community 49 - "engine-issue-15-life-gate.spec.ts"
Cohesion: 0.15
Nodes (13): command(), continueFrom(), firstId(), GATE_IDS, gateIds(), GateOverrides, savedState(), SaveState (+5 more)

### Community 50 - "Documentation style guide"
Cohesion: 0.07
Nodes (25): Audience and writing style, Choose where a doc lives, COVERAGE.md is split-governed, Decisions, Documentation style guide, Don't duplicate the code, Formatting, Keep changes proportional (+17 more)

### Community 51 - "AuthoringKeyCoverage.test.ts"
Cohesion: 0.18
Nodes (18): AuthoringPair, CardRecord, collectAuthoringNames(), deriveAuthoringPairs(), DerivedAuthoring, enforcementFailure(), expectOneStrayKeyFinding(), Finding (+10 more)

### Community 52 - "asText"
Cohesion: 0.13
Nodes (54): allEffects(), areaLikes(), asText(), auditedAreaLikes(), collection(), coverageIds(), entriesWith(), finding() (+46 more)

### Community 53 - "HintFlow.test.ts"
Cohesion: 0.13
Nodes (8): HintLevel, activeQuiz(), quizState(), switchyardProgress(), freshState(), hintFixture(), racksState(), evaluationsFor()

### Community 54 - "ConversationView.test.ts"
Cohesion: 0.12
Nodes (22): ConversationEndedEvent, staleDto(), staleSaveManager(), viewBundle(), conversationOf(), DEFAULT_TOPIC_ID, FIRST_ACTOR_ID, messagesOf() (+14 more)

### Community 55 - "GameViewData.ts"
Cohesion: 0.14
Nodes (18): hintViews(), isLadderComplete(), AreaProgressView, HintView, QuizView, SpecTopicView, WARD_COMPLETE_LABEL, SpecStatus (+10 more)

### Community 56 - "ImportTranscript.test.ts"
Cohesion: 0.25
Nodes (9): asFake(), Fixture, hasRoom(), logLines(), mountWindow(), noop(), plain(), statusText() (+1 more)

### Community 57 - "opencode.json"
Cohesion: 0.11
Nodes (18): command, cwd, type, default_agent, experimental, subagent_depth, command, cwd (+10 more)

### Community 58 - "scripts"
Cohesion: 0.11
Nodes (19): scripts, build, content:generate, content:scaffold, content:validate, content:verify, dev, format (+11 more)

### Community 59 - "logscroll.spec.ts"
Cohesion: 0.14
Nodes (17): scorePanel(), expectNoStaleArrival(), expectRestoredHub(), FIXTURE, importFixture(), importInvalid(), openImport(), expectLogSemantics() (+9 more)

### Community 60 - "Q: Where is RuntimeGameState canonically declared, which fixture redeclared it, and what repair leaves the canonical owner as the only declaration?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where is RuntimeGameState canonically declared, which fixture redeclared it, and what repair leaves the canonical owner as the only declaration?, Source Nodes

### Community 61 - "EffectApplier.ts"
Cohesion: 0.08
Nodes (34): 3. Flow, 2. Model, 2. Model, 5. Quiz attempts, Committed save fixtures, CollectionTally, collectionTally, MARKER (+26 more)

### Community 62 - "npcRetiredKeywords.ts"
Cohesion: 0.31
Nodes (7): Data, definition(), GENERATION_OPTIONS, roomData(), SPECIAL_KEYWORDS, specialKeywordCards(), withOverlappingAskTell()

### Community 63 - "wardW7Infrastructure.ts"
Cohesion: 0.12
Nodes (23): Condition, W7_AREA_ID, W7_AUTHORS_BLOCKED_TEXT, W7_CABINET_ALIASES, W7_DEMONSTRATION_ROOM_ID, W7_GATE_FALLBACK, W7_HINT_IDS, W7_INTAKE_ROOM_ID (+15 more)

### Community 64 - "ContentBundle.ts"
Cohesion: 0.07
Nodes (48): 3.1 Catalogue shape, 1. Scope, 2. Authoring format, 5. Generation, Authoring rules, Review labels, 8. NPC card format, ActorDefinition (+40 more)

### Community 65 - "authoredBundle"
Cohesion: 0.16
Nodes (8): authoredBundle, readSave(), MILL_PROGRESS, observe(), areaFor(), ejectionFixture(), progressRow(), scoredRelayHallBundle()

### Community 66 - "HintSystem.ts"
Cohesion: 0.23
Nodes (18): activeCooldown(), applyLevel(), applyMessage(), autoCandidates(), automaticHints(), explicitHint(), hintCooldownMessage(), levelReply() (+10 more)

### Community 67 - "mechanics.ts"
Cohesion: 0.08
Nodes (63): createEffectApplier(), Puzzle, createScoreTracker(), CompletionEvent, gameFor(), ScoreEvent, puzzleDefinition(), applierFor() (+55 more)

### Community 68 - "SaveActions"
Cohesion: 0.21
Nodes (3): SaveActions, SaveControls, SlotsPanel

### Community 69 - "conversationSession.ts"
Cohesion: 0.12
Nodes (23): AFTER_PROMPT, AFTER_REPLY, AFTER_TOPIC_ID, COMPLETE_FLAG, COMPLETING_TOPIC_ID, ConversationSlot, DEFAULT_PROMPT, DEFAULT_REPLY (+15 more)

### Community 70 - "devDependencies"
Cohesion: 0.12
Nodes (17): devDependencies, husky@^9.1.7, markdownlint-cli2@^0.24.2, playwright@1.65.1, @types/node@^26.6.10, typescript@npm:@typescript/typescript6@^6.0.2, typescript-7@npm:typescript@^7.0.2, vite@^8.3.8 (+9 more)

### Community 71 - "HintSystem.ts"
Cohesion: 0.15
Nodes (15): 1. Scope, 2. Model, 3. Commands and delivery, 4. Adaptive behaviour, 5. Score interaction, 6. Card format, 7. Reviewer and playtest checks, 8.1 Definition of done (+7 more)

### Community 73 - "UnlockTargetNudge.test.ts"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which graph node is canonical for Weft Counter hint ladder selection and else plate put seating in the Pattern Mill retest?, Source Nodes

### Community 74 - "Q: Which canonical UI node owns the output-log transcript, its append channels and command echo, and where are the turn-completion points for scroll-to-latest?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which canonical UI node owns the output-log transcript, its append channels and command echo, and where are the turn-completion points for scroll-to-latest?, Source Nodes

### Community 75 - "Q: Is there a second owner of scroll-to-latest behaviour or a cross-layer edge after adding OutputLog.scrollToLatest()?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Is there a second owner of scroll-to-latest behaviour or a cross-layer edge after adding OutputLog.scrollToLatest()?, Source Nodes

### Community 76 - "Q: Which canonical node decides when a scored quiz ends early on an answer whose remaining questions cannot reach the pass mark, and which nodes emit question-asked, quiz-ended and apply onFail?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which canonical node decides when a scored quiz ends early on an answer whose remaining questions cannot reach the pass mark, and which nodes emit question-asked, quiz-ended and apply onFail?, Source Nodes

### Community 77 - "NpcGates.test.ts"
Cohesion: 0.11
Nodes (19): gateFindings(), actor(), Data, EmittedNode, EmittedTopic, node(), NOT_KNOWN, npcData() (+11 more)

### Community 78 - "authoredGame"
Cohesion: 0.15
Nodes (21): UNKNOWN_COMMAND_MESSAGE, unreachableAttempt(), activeQuizState(), authoredGame(), authoredState(), ladderFixture(), progress(), baseState() (+13 more)

### Community 79 - "LoadConfirmation.test.ts"
Cohesion: 0.31
Nodes (8): asFake(), AuthoredFixture, CANONICAL_EVENT_TYPES, logLines(), mountWindow(), noop(), pressLoadEnter(), seededGame()

### Community 80 - "ContentBundle.ts"
Cohesion: 0.24
Nodes (6): areaOf(), BundleOptions, gatedBundle(), gatedState(), roomOf(), TopicIndexEntry

### Community 81 - "markdownTranscript.test.ts"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which helpers own isActive evaluation, once exhaustion and runtime node membership for the topic menu enumeration?, Source Nodes

### Community 82 - "Q: Where is menu enumeration and the closed node standing topic defect owned for node-standing-enumeration?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where is menu enumeration and the closed node standing topic defect owned for node-standing-enumeration?, Source Nodes

### Community 83 - "HazardSystem.ts"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Does an existing owner already enumerate active conversation topics for a menu?, Source Nodes

### Community 84 - "W7 round-5 re-test — Assistance Ward (2026-11-27)"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where is the Husky pre-commit PLAYTEST cleanup and staged lint helper owned?, Source Nodes

### Community 85 - "content-generated.spec.ts"
Cohesion: 0.14
Nodes (5): area, START_POSITION, startRoom, rooms, source

### Community 86 - "Hazards"
Cohesion: 0.22
Nodes (9): 10. Gates, 5. Content, 7. Card format, 8. Reviewer and playtest checks, 9.1 Definition of done, 9.2 Hard constraints and escalation, 9. Agent acceptance, Hazards (+1 more)

### Community 87 - "Favicon.test.ts"
Cohesion: 0.28
Nodes (5): attributes(), FAVICON_PATH, iconLinks(), INDEX_PATH, linkElements()

### Community 88 - "Q: Where are authored USE interactions, set-flag effects, content validation and the ItemDefinition seam implemented?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where are authored USE interactions, set-flag effects, content validation and the ItemDefinition seam implemented?, Source Nodes

### Community 89 - "submit"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which canonical nodes own use/put interactions, scenery description, hint delivery and score formatting before the W7 Pattern Mill fixes?, Source Nodes

### Community 90 - "markdown.spec.ts"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which canonical nodes derive the tutorial-complete save fixture envelope after the Pattern Mill regeneration?, Source Nodes

### Community 91 - "Q: Where does the YAML schema enforce authoring-only keys, and which artefacts does the stray-key walk reach?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where does the YAML schema enforce authoring-only keys, and which artefacts does the stray-key walk reach?, Source Nodes

### Community 92 - "Q: slice3-examine-npc: where is the current NPC stateDesc read for examine, and is there a canonical lookup helper to reuse?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: slice3-examine-npc: where is the current NPC stateDesc read for examine, and is there a canonical lookup helper to reuse?, Source Nodes

### Community 93 - "Q: Which canonical nodes own Game.importSave, the import transcript clearing, the single Game imported. notice and the loadFailureMessage failure copy for I-01?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which canonical nodes own Game.importSave, the import transcript clearing, the single Game imported. notice and the loadFailureMessage failure copy for I-01?, Source Nodes

### Community 94 - "Q: ConversationPanel .refresh() ConversationView formatEvent() OutputLog appendMarkdownBlock() GameViewData GameEvent — which canonical node owns the suggested prompt after the duplicate panel render was removed?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: ConversationPanel .refresh() ConversationView formatEvent() OutputLog appendMarkdownBlock() GameViewData GameEvent — which canonical node owns the suggested prompt after the duplicate panel render was removed?, Source Nodes

### Community 95 - "Q: Where is item schema, effect validation and generation owned in toolchain?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where is item schema, effect validation and generation owned in toolchain?, Source Nodes

### Community 96 - "Q: Where are the ESLint flat config, NPM scripts, strict compilerOptions and Vite base configured?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where are the ESLint flat config, NPM scripts, strict compilerOptions and Vite base configured?, Source Nodes

### Community 97 - "Q: Did adding typescript-eslint introduce duplicate canonical configs or cross-layer edges?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Did adding typescript-eslint introduce duplicate canonical configs or cross-layer edges?, Source Nodes

### Community 98 - "Q: Where are the persistence contracts canonical: SaveManager, StorageAdapter, GameStateDto, LoadResult and LoadFailureReason, Save quarantine, ScoreTracker?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where are the persistence contracts canonical: SaveManager, StorageAdapter, GameStateDto, LoadResult and LoadFailureReason, Save quarantine, ScoreTracker?, Source Nodes

### Community 99 - "Q: Where are the runtime seams SaveManager Game createInitial EffectApplier Session BrowserStorage defined and how do they connect?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where are the runtime seams SaveManager Game createInitial EffectApplier Session BrowserStorage defined and how do they connect?, Source Nodes

### Community 100 - "Q: Bypass check: do compsciquest:save:v1, door-open: or earnedScore have code paths outside the canonical hubs?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Bypass check: do compsciquest:save:v1, door-open: or earnedScore have code paths outside the canonical hubs?, Source Nodes

### Community 101 - "Q: Revision 1: did removing the root-level lives mirror and stub default restore canonical GameStateDto and initial turn 0?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Revision 1: did removing the root-level lives mirror and stub default restore canonical GameStateDto and initial turn 0?, Source Nodes

### Community 102 - "Q: Which graph nodes are canonical for content bundle loading, declaration-order catalogues and structural validation gates?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which graph nodes are canonical for content bundle loading, declaration-order catalogues and structural validation gates?, Source Nodes

### Community 103 - "Q: Which canonical nodes own ContentBundle, validateContent, structural validation gates and score budgets?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which canonical nodes own ContentBundle, validateContent, structural validation gates and score budgets?, Source Nodes

### Community 104 - "Q: Does the new validator create a hub, cross-layer edge or cycle?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Does the new validator create a hub, cross-layer edge or cycle?, Source Nodes

### Community 105 - "Q: Is there an existing owner for content validation or effect-scanning that should be reused?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Is there an existing owner for content validation or effect-scanning that should be reused?, Source Nodes

### Community 106 - "Q: Which graph nodes are canonical for the parser and one-command turn pipeline seams used by slice parser-turn?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which graph nodes are canonical for the parser and one-command turn pipeline seams used by slice parser-turn?, Source Nodes

### Community 107 - "Q: Which canonical nodes own parser, turn pipeline and event formatting responsibilities?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which canonical nodes own parser, turn pipeline and event formatting responsibilities?, Source Nodes

### Community 108 - "Q: Do any bypasses reimplement earnedScore, door-open flags, event bus, unknown message or exits formatting outside their canonical hubs?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Do any bypasses reimplement earnedScore, door-open flags, event bus, unknown message or exits formatting outside their canonical hubs?, Source Nodes

### Community 109 - "Q: Which canonical node owns content validation for the YAML-first toolchain red tests?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which canonical node owns content validation for the YAML-first toolchain red tests?, Source Nodes

### Community 110 - "Q: Which canonical nodes own content validation, content loading, stub bundle and NPC conversation types before adding toolchain modules?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which canonical nodes own content validation, content loading, stub bundle and NPC conversation types before adding toolchain modules?, Source Nodes

### Community 111 - "Q: Revision 1: which canonical nodes own façade Command resolution for put noun in target, and the already-open door/container precondition message?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Revision 1: which canonical nodes own façade Command resolution for put noun in target, and the already-open door/container precondition message?, Source Nodes

### Community 112 - "Q: Revision 1: which canonical nodes own put-command resolution, short-name alias resolution and the already-open precondition?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Revision 1: which canonical nodes own put-command resolution, short-name alias resolution and the already-open precondition?, Source Nodes

### Community 113 - "Q: Revision 1 graph audit: any new bypasses, cross-layer edges or unexpected hub?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Revision 1 graph audit: any new bypasses, cross-layer edges or unexpected hub?, Source Nodes

### Community 114 - "Q: Do the new content toolchain nodes bypass the canonical runtime validator or catalogue factory?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Do the new content toolchain nodes bypass the canonical runtime validator or catalogue factory?, Source Nodes

### Community 115 - "Q: Did the toolchain slice introduce a new catch-all hub, cross-layer import or import cycle?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Did the toolchain slice introduce a new catch-all hub, cross-layer import or import cycle?, Source Nodes

### Community 116 - "Q: ConversationNode ConversationTopic generateContent generateNodes npcData generatedFile topicActorFindings nodeTopicFindings NpcGates.test.ts"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: ConversationNode ConversationTopic generateContent generateNodes npcData generatedFile topicActorFindings nodeTopicFindings NpcGates.test.ts, Source Nodes

### Community 117 - "Q: Which canonical nodes own area-like declarations, exit normalisation and todo detection for the content toolchain?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which canonical nodes own area-like declarations, exit normalisation and todo detection for the content toolchain?, Source Nodes

### Community 118 - "Q: Do the revision-1 helpers bypass validateContent(), finding() or collection()?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Do the revision-1 helpers bypass validateContent(), finding() or collection()?, Source Nodes

### Community 119 - "Q: Where do boot, title overlay, GameViewData, validation and save quarantine live?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where do boot, title overlay, GameViewData, validation and save quarantine live?, Source Nodes

### Community 120 - "Q: Which canonical node audits covered-topic completion sources?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which canonical node audits covered-topic completion sources?, Source Nodes

### Community 121 - "Q: Which production nodes own GameWindow, Terminal, OutputLog, ScorePanel, SaveControls and TitleScreen responsibilities?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which production nodes own GameWindow, Terminal, OutputLog, ScorePanel, SaveControls and TitleScreen responsibilities?, Source Nodes

### Community 122 - "Q: Does boot have an existing validation owner other than validateContent(), and where do LoadFailureReason copy and quarantine live?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Does boot have an existing validation owner other than validateContent(), and where do LoadFailureReason copy and quarantine live?, Source Nodes

### Community 123 - "Q: Which owner builds the audited area set and drives covered-topic completion in the world-graph gate?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which owner builds the audited area set and drives covered-topic completion in the world-graph gate?, Source Nodes

### Community 124 - "Q: CT-GATE-08: which node owns the hint-content unlock-key namespace check and why is hints-shown:<hintId> rejected?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: CT-GATE-08: which node owns the hint-content unlock-key namespace check and why is hints-shown:<hintId> rejected?, Source Nodes

### Community 125 - "Q: Which gate validates hint unlock counter-key prefixes and which prefixes are agreed?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which gate validates hint unlock counter-key prefixes and which prefixes are agreed?, Source Nodes

### Community 126 - "Q: C3 generator and handoff contracts: generateContent(), indentJson(), emitCatalogue(), stripAuthoring(), loadContent(), createInitial(), stubBundle, validateContent(), GeneratedFile, specTopics, parsedSet(), topicHeadings"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: C3 generator and handoff contracts: generateContent(), indentJson(), emitCatalogue(), stripAuthoring(), loadContent(), createInitial(), stubBundle, validateContent(), GeneratedFile, specTopics, parsedSet(), topicHeadings(), Source Nodes

### Community 127 - "Q: C3 generated handoff: which canonical nodes own compact emission, YAML-to-DTO adaptation and the initial-state default bundle?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: C3 generated handoff: which canonical nodes own compact emission, YAML-to-DTO adaptation and the initial-state default bundle?, Source Nodes

### Community 128 - "Q: Why do C-CONTENT-12/17 fail after C3 generation when validate(loadContent(), COVERAGE_TOPIC_IDS) is called?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Why do C-CONTENT-12/17 fail after C3 generation when validate(loadContent(), COVERAGE_TOPIC_IDS) is called?, Source Nodes

### Community 129 - "Q: Who owns directory-path declaration ordering for generated catalogues, and how should a slash-less root card path be grouped?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Who owns directory-path declaration ordering for generated catalogues, and how should a slash-less root card path be grouped?, Source Nodes

### Community 130 - "Q: Which UI nodes own the boot title overlay geometry, 360px workspace reflow and transcript live region?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which UI nodes own the boot title overlay geometry, 360px workspace reflow and transcript live region?, Source Nodes

### Community 131 - "Q: Where do the generated zone-1 catalogues, title screen, save controls and view fields come from?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where do the generated zone-1 catalogues, title screen, save controls and view fields come from?, Source Nodes

### Community 132 - "Q: Where is Vitest test collection configured and how do I exclude e2e specs?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where is Vitest test collection configured and how do I exclude e2e specs?, Source Nodes

### Community 133 - "Q: Query formatEvent, GameEvent, TitleScreen, SaveControls and GameViewData so assertions use the real event names and view fields rather than remembered ones"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Query formatEvent, GameEvent, TitleScreen, SaveControls and GameViewData so assertions use the real event names and view fields rather than remembered ones, Source Nodes

### Community 134 - "Q: Does the ES2022-safe copy-then-sort change preserve generator output and satisfy the Array#toSorted lint rule without suppressions?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Does the ES2022-safe copy-then-sort change preserve generator output and satisfy the Array#toSorted lint rule without suppressions?, Source Nodes

### Community 135 - "Q: Where are the named Playwright boot tests and GameWindow echo path?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where are the named Playwright boot tests and GameWindow echo path?, Source Nodes

### Community 136 - "Q: Do hazard and puzzle doc concept nodes expose runtime source_location?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Do hazard and puzzle doc concept nodes expose runtime source_location?, Source Nodes

### Community 137 - "Q: Which nodes are canonical for hazards, puzzles, scheduler, effects and phase-4 ordering in the hazards-puzzles slice?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which nodes are canonical for hazards, puzzles, scheduler, effects and phase-4 ordering in the hazards-puzzles slice?, Source Nodes

### Community 138 - "Q: Where is the canonical production Game factory used by main.ts for UI-BOOT-18 wiring?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where is the canonical production Game factory used by main.ts for UI-BOOT-18 wiring?, Source Nodes

### Community 139 - "Q: Where are the canonical owners for hazard/puzzle/scheduler/effect/score behaviour in the hazards-puzzles slice?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where are the canonical owners for hazard/puzzle/scheduler/effect/score behaviour in the hazards-puzzles slice?, Source Nodes

### Community 140 - "Q: Why did H-SCHED-04 fail on fixture wiring after the scheduler was implemented?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Why did H-SCHED-04 fail on fixture wiring after the scheduler was implemented?, Source Nodes

### Community 141 - "Q: Which collaborators canonically own game-over, score awards and hazard events so test seams should delegate to them?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which collaborators canonically own game-over, score awards and hazard events so test seams should delegate to them?, Source Nodes

### Community 142 - "Q: validateContent() hazardContentFindings() puzzleGraphFindings() content:validate content:scaffold content:generate verbatimModuleSyntax allowImportingTsExtensions loadValidation() loadScaffolder() loadGenerator() ValidationModule"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: validateContent() hazardContentFindings() puzzleGraphFindings() content:validate content:scaffold content:generate verbatimModuleSyntax allowImportingTsExtensions loadValidation() loadScaffolder() loadGenerator() ValidationModule, Source Nodes

### Community 143 - "Q: Which canonical module owns validation and what value imports must carry the .ts extension for plain Node ESM resolution?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which canonical module owns validation and what value imports must carry the .ts extension for plain Node ESM resolution?, Source Nodes

### Community 144 - "Q: room-scoping: which ConditionEvaluator node is canonical for in-room/in-area, visited-room and topic-complete?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: room-scoping: which ConditionEvaluator node is canonical for in-room/in-area, visited-room and topic-complete?, Source Nodes

### Community 145 - "Q: Which canonical nodes own condition scoping (in-room/in-area and progress-wide visited-room/topic-complete), and are there duplicate owners or bypasses after the room-scoping change?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which canonical nodes own condition scoping (in-room/in-area and progress-wide visited-room/topic-complete), and are there duplicate owners or bypasses after the room-scoping change?, Source Nodes

### Community 146 - "Q: Where are the canonical owners for the amended event-returning phase-4 composition, hazard triggers, puzzle counters and per-puzzle scoring?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where are the canonical owners for the amended event-returning phase-4 composition, hazard triggers, puzzle counters and per-puzzle scoring?, Source Nodes

### Community 147 - "Q: How are commands parsed and what event names/view fields exist for assertions?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: How are commands parsed and what event names/view fields exist for assertions?, Source Nodes

### Community 148 - "Q: DialogueSystem TopicResolver ConversationTopic ConversationNode ActorState NpcStateDto ResolvedTopic TopicMatch ResponseStrategy ConversationPanel ConditionEvaluator EffectApplier"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: DialogueSystem TopicResolver ConversationTopic ConversationNode ActorState NpcStateDto ResolvedTopic TopicMatch ResponseStrategy ConversationPanel ConditionEvaluator EffectApplier, Source Nodes

### Community 149 - "Q: P-TAKE-01: where is takeHandler() and which canonical nodes gate take/drop and define ItemDefinition?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: P-TAKE-01: where is takeHandler() and which canonical nodes gate take/drop and define ItemDefinition?, Source Nodes

### Community 150 - "Q: P-TAKE-01: where is the canonical take/drop handler and which item fields drive its refusal?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: P-TAKE-01: where is the canonical take/drop handler and which item fields drive its refusal?, Source Nodes

### Community 151 - "Q: F1: does an authored refusalText of '' on a non-portable item use the fallback in takeHandler()?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: F1: does an authored refusalText of '' on a non-portable item use the fallback in takeHandler()?, Source Nodes

### Community 152 - "Q: Where are the NPC runtime seams: TopicResolver, DialogueSystem, ConversationTopic/Node, ActorState, NpcStateDto, EffectApplier and the Game facade?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where are the NPC runtime seams: TopicResolver, DialogueSystem, ConversationTopic/Node, ActorState, NpcStateDto, EffectApplier and the Game facade?, Source Nodes

### Community 153 - "Q: F1: which handler selects refusalText for a non-portable take, and where is the fallback literal produced?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: F1: which handler selects refusalText for a non-portable take, and where is the fallback literal produced?, Source Nodes

### Community 154 - "Q: Where is room-entered built and formatted, and which nodes carry the catalogue room summary?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where is room-entered built and formatted, and which nodes carry the catalogue room summary?, Source Nodes

### Community 155 - "Q: How are use, put and show commands produced and which handlers map them today?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: How are use, put and show commands produced and which handlers map them today?, Source Nodes

### Community 156 - "Q: Where are QuizSystem, HintSystem and the composed reaction wired?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where are QuizSystem, HintSystem and the composed reaction wired?, Source Nodes

### Community 157 - "Q: npcs slice: NPC runtime behaviour seam locations (DialogueSystem, TopicResolver, ConversationFlow, ConversationTopic/Node, ActorState, NpcStateDto, TopicMatch, ResolvedTopic, ResponseStrategy)"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: npcs slice: NPC runtime behaviour seam locations (DialogueSystem, TopicResolver, ConversationFlow, ConversationTopic/Node, ActorState, NpcStateDto, TopicMatch, ResolvedTopic, ResponseStrategy), Source Nodes

### Community 158 - "Q: Where is the authoring-only refusalText check implemented and what are the other gate owners in tools/content/schema.ts?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where is the authoring-only refusalText check implemented and what are the other gate owners in tools/content/schema.ts?, Source Nodes

### Community 159 - "Q: NPC slice: where is the node-default catch and node expiry implemented and why do NODE-02 and GAP-05 share the same shape"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: NPC slice: where is the node-default catch and node expiry implemented and why do NODE-02 and GAP-05 share the same shape, Source Nodes

### Community 160 - "Q: NPC slice: locate DialogueSystem, TopicResolver, ConversationTopic, ConversationNode, ActorState, NpcStateDto, ResolvedTopic, TopicMatch, ResponseStrategy, ConversationPanel, ConditionEvaluator, EffectApplier"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: NPC slice: locate DialogueSystem, TopicResolver, ConversationTopic, ConversationNode, ActorState, NpcStateDto, ResolvedTopic, TopicMatch, ResponseStrategy, ConversationPanel, ConditionEvaluator, EffectApplier, Source Nodes

### Community 161 - "Q: Where are the canonical connected authored-effects seams for room entry, USE/PUT/SHOW, quiz and hint delivery?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where are the canonical connected authored-effects seams for room entry, USE/PUT/SHOW, quiz and hint delivery?, Source Nodes

### Community 162 - "Q: Which canonical nodes own the quizzes-hints slice seam, quiz-passed condition, panel rendering and score guard?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which canonical nodes own the quizzes-hints slice seam, quiz-passed condition, panel rendering and score guard?, Source Nodes

### Community 163 - "Q: Which nodes own quiz and hint delivery in the quiz-hints slice?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which nodes own quiz and hint delivery in the quiz-hints slice?, Source Nodes

### Community 164 - "Q: Which canonical nodes own W7 room/event rendering and the observed non-quiz runtime failures?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which canonical nodes own W7 room/event rendering and the observed non-quiz runtime failures?, Source Nodes

### Community 165 - "Q: Quiz and hint revision contracts: seeded Random persistence, set-flag no-op, answer aliases, automatic hint cadence"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Quiz and hint revision contracts: seeded Random persistence, set-flag no-op, answer aliases, automatic hint cadence, Source Nodes

### Community 166 - "Q: Why did the QUIZ-HINT-07 room-context hint resolve to the Binary Hall instead of the switch floor?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Why did the QUIZ-HINT-07 room-context hint resolve to the Binary Hall instead of the switch floor?, Source Nodes

### Community 167 - "Q: How should a quiz retry re-set emit while ScoreTracker awards once, and which object owns the injected initial state?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: How should a quiz retry re-set emit while ScoreTracker awards once, and which object owns the injected initial state?, Source Nodes

### Community 168 - "Q: C7 npc topic overlap gate: where do checkNpc, validateCards, ValidationOptions and Condition exclusivity live and is there an existing overlap owner?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: C7 npc topic overlap gate: where do checkNpc, validateCards, ValidationOptions and Condition exclusivity live and is there an existing overlap owner?, Source Nodes

### Community 169 - "Q: Where are canonical card sets, coverage topic IDs and quiz/hint wiring defined and consumed by tests?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where are canonical card sets, coverage topic IDs and quiz/hint wiring defined and consumed by tests?, Source Nodes

### Community 170 - "Q: How does the generator aggregate card collections and validate coverage headings, and which fixture helpers mirror that order?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: How does the generator aggregate card collections and validate coverage headings, and which fixture helpers mirror that order?, Source Nodes

### Community 171 - "Q: Where is the canonical authored win path command sequence and whole-game V4 trace that owns quiz handoffs, hazard lives, teaching ladders and game-won?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where is the canonical authored win path command sequence and whole-game V4 trace that owns quiz handoffs, hazard lives, teaching ladders and game-won?, Source Nodes

### Community 172 - "Q: Where are the area-change life reset and the ten Zone A InteractionRules rows owned?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where are the area-change life reset and the ten Zone A InteractionRules rows owned?, Source Nodes

### Community 173 - "Q: Where are the W7 walkthrough harness, authored win path, area progress and life reset defined?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where are the W7 walkthrough harness, authored win path, area progress and life reset defined?, Source Nodes

### Community 174 - "Q: Why did 'ask loomwright about welcome' answer with the pseudo-code text in the Bureau?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Why did 'ask loomwright about welcome' answer with the pseudo-code text in the Bureau?, Source Nodes

### Community 175 - "Q: Where does the progress panel render the spec topic title, specReference and status that the citation removal must change?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where does the progress panel render the spec topic title, specReference and status that the citation removal must change?, Source Nodes

### Community 176 - "Q: Where is the sidebar progress-panel spec topic line rendered, and who owns it?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where is the sidebar progress-panel spec topic line rendered, and who owns it?, Source Nodes

### Community 177 - "Q: Which canonical nodes own TitleScreen copy slots, GameWindow first-batch transcript seeding and overlay dismissal for onboarding?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which canonical nodes own TitleScreen copy slots, GameWindow first-batch transcript seeding and overlay dismissal for onboarding?, Source Nodes

### Community 178 - "Q: Where is the area-entry life reset implemented and which node owns the issue 15 quiz and puzzle gate?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where is the area-entry life reset implemented and which node owns the issue 15 quiz and puzzle gate?, Source Nodes

### Community 179 - "Q: Which canonical nodes own the TitleScreen copy slots and the boot transcript seed, and is there a duplicate owner or bypass?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which canonical nodes own the TitleScreen copy slots and the boot transcript seed, and is there a duplicate owner or bypass?, Source Nodes

### Community 180 - "Q: Where does the area-entry life reset live, and how are quizzes/puzzles mapped to the departed area for the issue-15 gate?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where does the area-entry life reset live, and how are quizzes/puzzles mapped to the departed area for the issue-15 gate?, Source Nodes

### Community 181 - "Q: How can authored spec topics be made visible in the sidebar for browser verification without playing the whole quiz?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: How can authored spec topics be made visible in the sidebar for browser verification without playing the whole quiz?, Source Nodes

### Community 182 - "Q: Where does the progress panel render spec topic lines and how are citations removed for ENG25-CITATION-01?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where does the progress panel render spec topic lines and how are citations removed for ENG25-CITATION-01?, Source Nodes

### Community 183 - "Q: Do ordinary browser commands autosave the game state?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Do ordinary browser commands autosave the game state?, Source Nodes

### Community 184 - "Q: Where does the area-entry life reset gate live and how can it be exercised in a browser?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where does the area-entry life reset gate live and how can it be exercised in a browser?, Source Nodes

### Community 185 - "Q: How to override the Playwright baseURL in a scratchpad config?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: How to override the Playwright baseURL in a scratchpad config?, Source Nodes

### Community 186 - "Q: Can the Playwright MCP browser tools be called directly from a browser-tester subagent session?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Can the Playwright MCP browser tools be called directly from a browser-tester subagent session?, Source Nodes

### Community 187 - "Q: Which canonical nodes own the title-screen copy slots and the first transcript lines?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which canonical nodes own the title-screen copy slots and the first transcript lines?, Source Nodes

### Community 188 - "Q: Which production node owns the sidebar progress panel and how does it render area cards from GameViewData?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which production node owns the sidebar progress panel and how does it render area cards from GameViewData?, Source Nodes

### Community 189 - "Q: Bypass check: does any source outside ScorePanel reimplement the per-area Score / Rooms visited sidebar lines?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Bypass check: does any source outside ScorePanel reimplement the per-area Score / Rooms visited sidebar lines?, Source Nodes

### Community 190 - "Q: Which production node owns sidebar area-card rendering and how should it select the current area from GameViewData?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which production node owns sidebar area-card rendering and how should it select the current area from GameViewData?, Source Nodes

### Community 191 - "Q: ENG2-HELP-01: which nodes are canonical for the command table, help output and parser alias resolution?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: ENG2-HELP-01: which nodes are canonical for the command table, help output and parser alias resolution?, Source Nodes

### Community 192 - "Q: ENG2-HELP-01: which nodes are canonical for the command table, parser aliases and help reply?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: ENG2-HELP-01: which nodes are canonical for the command table, parser aliases and help reply?, Source Nodes

### Community 193 - "Q: ENG11 browser QA: how should the W7 expectAreaConsistency helper assert sidebar state after the current-area-only change, and where does the headline score come from in a saved v1 DTO?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: ENG11 browser QA: how should the W7 expectAreaConsistency helper assert sidebar state after the current-area-only change, and where does the headline score come from in a saved v1 DTO?, Source Nodes

### Community 194 - "Q: Which production nodes own the sidebar progress panel and how does ScorePanel.renderArea/refresh render area cards from GameViewData for ENG11?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which production nodes own the sidebar progress panel and how does ScorePanel.renderArea/refresh render area cards from GameViewData for ENG11?, Source Nodes

### Community 195 - "Q: Revision 1: how to make the documented talk-to syntax resolvable and remove the literal ? alias from Parser.ts without inventing aliases?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Revision 1: how to make the documented talk-to syntax resolvable and remove the literal ? alias from Parser.ts without inventing aliases?, Source Nodes

### Community 196 - "Q: Why does generated help text with newlines display as one dense paragraph in the transcript?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Why does generated help text with newlines display as one dense paragraph in the transcript?, Source Nodes

### Community 197 - "Q: Can the session's configured Playwright MCP browser tools be used for browser exploration in this subagent?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Can the session's configured Playwright MCP browser tools be used for browser exploration in this subagent?, Source Nodes

### Community 198 - "Q: ENG2-HELP-01 — which nodes are canonical for the command table, help text, parser aliases and transcript log?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: ENG2-HELP-01 — which nodes are canonical for the command table, help text, parser aliases and transcript log?, Source Nodes

### Community 199 - "Q: ENG2-HELP-01 revision 2: which node owns go <direction> alias resolution when help advertises direction shortcuts?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: ENG2-HELP-01 revision 2: which node owns go <direction> alias resolution when help advertises direction shortcuts?, Source Nodes

### Community 200 - "Q: Revision 2: which node owns go <shortcut> resolution and how to bind shortcuts to canonical Directions without a second direction list?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Revision 2: which node owns go <shortcut> resolution and how to bind shortcuts to canonical Directions without a second direction list?, Source Nodes

### Community 201 - "Q: Which node canonically owns formatEvent transcript rendering for ENG8-LOGID-01 and which events must be suppressed?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which node canonically owns formatEvent transcript rendering for ENG8-LOGID-01 and which events must be suppressed?, Source Nodes

### Community 202 - "Q: Which node canonically owns transcript formatting and suppression of internal-state GameEvent lines for ENG8-LOGID-01?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which node canonically owns transcript formatting and suppression of internal-state GameEvent lines for ENG8-LOGID-01?, Source Nodes

### Community 203 - "Q: Which node canonically owns transcript rendering for ENG8-LOGID-01 and which events are suppressed?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which node canonically owns transcript rendering for ENG8-LOGID-01 and which events are suppressed?, Source Nodes

### Community 204 - "Q: Does the W7 trace step's entry title precede the hazard message?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Does the W7 trace step's entry title precede the hazard message?, Source Nodes

### Community 205 - "Q: Where are the canonical seams for bare quiz answers and ask about <topic> NPC inference?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where are the canonical seams for bare quiz answers and ask about <topic> NPC inference?, Source Nodes

### Community 206 - "Q: ENG9: which canonical nodes own bare-number quiz answers and ask-about actor inference, and is there an existing presence owner to reuse?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: ENG9: which canonical nodes own bare-number quiz answers and ask-about actor inference, and is there an existing presence owner to reuse?, Source Nodes

### Community 207 - "Q: inventoryHandler() takeHandler() ItemDefinition ContentBundle .getById() formatEvent() verbs/index.ts transferItem() topicLabel"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: inventoryHandler() takeHandler() ItemDefinition ContentBundle .getById() formatEvent() verbs/index.ts transferItem() topicLabel(), Source Nodes

### Community 208 - "Q: ENG13-INVENTORY-01: which nodes own the inventory reply and the raw-ID fallback convention?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: ENG13-INVENTORY-01: which nodes own the inventory reply and the raw-ID fallback convention?, Source Nodes

### Community 209 - "Q: Can the Playwright MCP browser drive the app in this session?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Can the Playwright MCP browser drive the app in this session?, Source Nodes

### Community 210 - "Q: ENG13-INVENTORY-01 — which nodes own inventory rendering, catalogue name resolution and item-moved suppression?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: ENG13-INVENTORY-01 — which nodes own inventory rendering, catalogue name resolution and item-moved suppression?, Source Nodes

### Community 211 - "Q: Why did the first focused e2e run see a moved-from debug line when browser exploration did not?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Why did the first focused e2e run see a moved-from debug line when browser exploration did not?, Source Nodes

### Community 212 - "Q: Does the exact option text alias work as a bare phrase during a quiz, or only as answer <option text>?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Does the exact option text alias work as a bare phrase during a quiz, or only as answer <option text>?, Source Nodes

### Community 213 - "Q: ENG9 browser QA: where are the bare quiz answer and inferred ask command seams, and which view/event names should e2e assert?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: ENG9 browser QA: where are the bare quiz answer and inferred ask command seams, and which view/event names should e2e assert?, Source Nodes

### Community 214 - "Q: Can the session's configured Playwright MCP browser tools be used for browser exploration in this subagent when Chrome channel is missing?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Can the session's configured Playwright MCP browser tools be used for browser exploration in this subagent when Chrome channel is missing?, Source Nodes

### Community 215 - "Q: ENG22-SUCCESSIDS-01: which canonical node formats puzzle-solved and topic-completed transcript lines, and where is topicLabel() defined?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: ENG22-SUCCESSIDS-01: which canonical node formats puzzle-solved and topic-completed transcript lines, and where is topicLabel() defined?, Source Nodes

### Community 216 - "Q: Which canonical node formats GameEvents into transcript lines for ENG22-SUCCESSIDS-01, and is there a duplicate owner?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which canonical node formats GameEvents into transcript lines for ENG22-SUCCESSIDS-01, and is there a duplicate owner?, Source Nodes

### Community 217 - "Q: Where is help text generated and which canonical node owns COMMAND_TABLE / helpText() for the ask and answer syntax?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where is help text generated and which canonical node owns COMMAND_TABLE / helpText() for the ask and answer syntax?, Source Nodes

### Community 218 - "Q: Is there an existing owner for detail-suffix help rendering that detailSuffix() duplicates?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Is there an existing owner for detail-suffix help rendering that detailSuffix() duplicates?, Source Nodes

### Community 219 - "Q: Where is the canonical help copy generated and which node owns COMMAND_TABLE / helpText() for ask and answer syntax?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where is the canonical help copy generated and which node owns COMMAND_TABLE / helpText() for ask and answer syntax?, Source Nodes

### Community 220 - "Q: Can the Playwright MCP browser drive the app in this session?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Can the Playwright MCP browser drive the app in this session?, Source Nodes

### Community 221 - "Q: Which canonical nodes own formatEvent transcript rendering and suppression of puzzle-solved for ENG22-SUCCESSIDS-01?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which canonical nodes own formatEvent transcript rendering and suppression of puzzle-solved for ENG22-SUCCESSIDS-01?, Source Nodes

### Community 222 - "Q: Where is the browser-rendered help copy generated and which nodes own the issue-9 ask/bare-answer forms?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where is the browser-rendered help copy generated and which nodes own the issue-9 ask/bare-answer forms?, Source Nodes

### Community 223 - "Q: ENG22-SUCCESSIDS-01 scope extension: which node emits the derived complete-topic effect on a puzzle solve, causing duplicate topic-completed events when onSolve already declares it?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: ENG22-SUCCESSIDS-01 scope extension: which node emits the derived complete-topic effect on a puzzle solve, causing duplicate topic-completed events when onSolve already declares it?, Source Nodes

### Community 224 - "Q: Which canonical node derives a puzzle's completion effect, and is there a duplicate derivation bypassing it?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which canonical node derives a puzzle's completion effect, and is there a duplicate derivation bypassing it?, Source Nodes

### Community 225 - "Q: E2E-22-01: does a single puzzle solve still print the friendly completion line twice?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: E2E-22-01: does a single puzzle solve still print the friendly completion line twice?, Source Nodes

### Community 226 - "Q: ENG28-ACTIVATION-01: which node canonically owns formatEvent transcript rendering and suppression of puzzle-activated, and is the effect/event pipeline unchanged?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: ENG28-ACTIVATION-01: which node canonically owns formatEvent transcript rendering and suppression of puzzle-activated, and is the effect/event pipeline unchanged?, Source Nodes

### Community 227 - "Q: ENG28-ACTIVATION-01: which canonical node owns formatEvent transcript rendering for puzzle-activated, and is render-time suppression the only compliant change?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: ENG28-ACTIVATION-01: which canonical node owns formatEvent transcript rendering for puzzle-activated, and is render-time suppression the only compliant change?, Source Nodes

### Community 228 - "Q: Can the Playwright MCP browser tools drive the app in this engine-issue-28 session?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Can the Playwright MCP browser tools drive the app in this engine-issue-28 session?, Source Nodes

### Community 229 - "Q: ENG28-ACTIVATION-01 which nodes own puzzle-activated suppression and the effect pipeline?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: ENG28-ACTIVATION-01 which nodes own puzzle-activated suppression and the effect pipeline?, Source Nodes

### Community 230 - "Q: Which canonical node owns formatEvent transcript rendering for ENG10-FEEDBACK-01 answer-evaluated prefixes, and is there a duplicate owner?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which canonical node owns formatEvent transcript rendering for ENG10-FEEDBACK-01 answer-evaluated prefixes, and is there a duplicate owner?, Source Nodes

### Community 231 - "Q: Which authored question prompt should enterSwitchFloorQuiz() wait for in the merged app (q-dr-01 or another)?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which authored question prompt should enterSwitchFloorQuiz() wait for in the merged app (q-dr-01 or another)?, Source Nodes

### Community 232 - "Q: Can the Playwright MCP browser tools drive the app in this browser-tester session?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Can the Playwright MCP browser tools drive the app in this browser-tester session?, Source Nodes

### Community 233 - "Q: Where are the canonical Save/Download confirmation routing nodes and the bus-publish seam for engine-issue-16?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where are the canonical Save/Download confirmation routing nodes and the bus-publish seam for engine-issue-16?, Source Nodes

### Community 234 - "Q: Which canonical node owns answer-evaluated transcript feedback in ENG10-FEEDBACK-01, and is the fixed Correct./Incorrect. prefix duplicated anywhere else in src?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which canonical node owns answer-evaluated transcript feedback in ENG10-FEEDBACK-01, and is the fixed Correct./Incorrect. prefix duplicated anywhere else in src?, Source Nodes

### Community 235 - "Q: ENG16-SAVECONFIRM-01: which canonical node owns the Save/Download confirmation path and should GameWindow.makeActions() route through it?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: ENG16-SAVECONFIRM-01: which canonical node owns the Save/Download confirmation path and should GameWindow.makeActions() route through it?, Source Nodes

### Community 236 - "Q: ENG10 e2e: why did the quiz panel stay hidden when the ask command was submitted immediately after the second east?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: ENG10 e2e: why did the quiz panel stay hidden when the ask command was submitted immediately after the second east?, Source Nodes

### Community 237 - "Q: ENG10 browser QA: which seam reliably enters the switchyard quiz and which event names/fields own answer feedback?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: ENG10 browser QA: which seam reliably enters the switchyard quiz and which event names/fields own answer feedback?, Source Nodes

### Community 238 - "Q: Can the Playwright MCP browser drive the app in this engine-issue-16 session?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Can the Playwright MCP browser drive the app in this engine-issue-16 session?, Source Nodes

### Community 239 - "Q: Why do two engine-issue-9 quick-answer browser tests fail on the engine-issue-16 branch?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Why do two engine-issue-9 quick-answer browser tests fail on the engine-issue-16 branch?, Source Nodes

### Community 240 - "Q: ENG16-SAVECONFIRM-01: where do the canonical Save/Download confirmation lines come from and how do sidebar buttons reach them?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: ENG16-SAVECONFIRM-01: where do the canonical Save/Download confirmation lines come from and how do sidebar buttons reach them?, Source Nodes

### Community 241 - "Q: How should browser-tester run e2e on a different port without touching playwright.config.ts for engine-issue-16?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: How should browser-tester run e2e on a different port without touching playwright.config.ts for engine-issue-16?, Source Nodes

### Community 242 - "Q: Where are the quiz pass requirement and remaining wrong-answer allowance derived for the view and rendered in the panel?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where are the quiz pass requirement and remaining wrong-answer allowance derived for the view and rendered in the panel?, Source Nodes

### Community 243 - "Q: Where are the quiz pass-mark requirement and remaining wrong-answer allowance derived and rendered for ENG30-PASSMARK-01?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where are the quiz pass-mark requirement and remaining wrong-answer allowance derived and rendered for ENG30-PASSMARK-01?, Source Nodes

### Community 244 - "Q: Where is the canonical QuizView shape that the engine-issue-30 pass-mark presentation drift affects?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where is the canonical QuizView shape that the engine-issue-30 pass-mark presentation drift affects?, Source Nodes

### Community 245 - "Q: Can the Playwright MCP browser tools be called directly from a browser-tester subagent session?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Can the Playwright MCP browser tools be called directly from a browser-tester subagent session?, Source Nodes

### Community 246 - "Q: Where are the quiz pass requirement and remaining wrong-answer allowance derived and rendered for ENG30-PASSMARK-01?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where are the quiz pass requirement and remaining wrong-answer allowance derived and rendered for ENG30-PASSMARK-01?, Source Nodes

### Community 247 - "Q: Where does autosave hook into Game.submit and where is the quarantine download button defined?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where does autosave hook into Game.submit and where is the quarantine download button defined?, Source Nodes

### Community 248 - "Q: Where do autosave after submit and the quarantined-save download button live?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where do autosave after submit and the quarantined-save download button live?, Source Nodes

### Community 249 - "Q: ENG24 autosave: why does the post-observer trace assertion fail even though the saved DTO has final state?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: ENG24 autosave: why does the post-observer trace assertion fail even though the saved DTO has final state?, Source Nodes

### Community 250 - "Q: Which canonical nodes own autosave on Game.submit and the five SaveControls buttons for ENG24-AUTOSAVE-01 and ENG31-REMOVEQUARANTINE-01?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which canonical nodes own autosave on Game.submit and the five SaveControls buttons for ENG24-AUTOSAVE-01 and ENG31-REMOVEQUARANTINE-01?, Source Nodes

### Community 251 - "Q: Why do 11 unrelated e2e tests fail on the port-5224 run?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Why do 11 unrelated e2e tests fail on the port-5224 run?, Source Nodes

### Community 252 - "Q: Where are QuizView.remainingWrong and the fresh-start save writes defined, and which doc sections own them?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where are QuizView.remainingWrong and the fresh-start save writes defined, and which doc sections own them?, Source Nodes

### Community 253 - "Q: ENG24-FRESHSTART-01/DEDUP-01: which nodes own fresh-start state construction and the live save write?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: ENG24-FRESHSTART-01/DEDUP-01: which nodes own fresh-start state construction and the live save write?, Source Nodes

### Community 254 - "Q: ENG30-REMAINING-02: where is remainingWrong derived and which QuizView node is canonical for the red tests?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: ENG30-REMAINING-02: where is remainingWrong derived and which QuizView node is canonical for the red tests?, Source Nodes

### Community 255 - "Q: Where are QuizView.remainingWrong, createFreshState and the fresh-start save writes defined, and which seam owns them?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where are QuizView.remainingWrong, createFreshState and the fresh-start save writes defined, and which seam owns them?, Source Nodes

### Community 256 - "Q: Does any second node implement a conditional use effect or authored useText mapping outside the canonical producer?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Does any second node implement a conditional use effect or authored useText mapping outside the canonical producer?, Source Nodes

### Community 257 - "Q: Where is the conditional use producer, authored useText mapping and condition gate owned for W6S-01..04?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where is the conditional use producer, authored useText mapping and condition gate owned for W6S-01..04?, Source Nodes

### Community 258 - "Q: ENG24-REANCHOR-UNIT-02: which node owns typed restart and its fresh-state save, and where is the inherited no-write loop?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: ENG24-REANCHOR-UNIT-02: which node owns typed restart and its fresh-state save, and where is the inherited no-write loop?, Source Nodes

### Community 259 - "Q: Where are the pass-line requirementLine helper, the unused QUARANTINE_DOWNLOAD_NAME export, the restart fresh-start writes, and the quiz view fields defined for ENG30 re-anchoring and fresh-start QA?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where are the pass-line requirementLine helper, the unused QUARANTINE_DOWNLOAD_NAME export, the restart fresh-start writes, and the quiz view fields defined for ENG30 re-anchoring and fresh-start QA?, Source Nodes

### Community 260 - "Q: Revision round 1: where are the two stale e2e expectations that New Game leaves storage empty and typed load restores a seeded score-7 save, now that .newGame() writes a fresh save?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Revision round 1: where are the two stale e2e expectations that New Game leaves storage empty and typed load restores a seeded score-7 save, now that .newGame() writes a fresh save?, Source Nodes

### Community 261 - "Q: ward-w7-fixes: canonical owners for parser aliases, unlock denial, quiz starts, hint targets"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: ward-w7-fixes: canonical owners for parser aliases, unlock denial, quiz starts, hint targets, Source Nodes

### Community 262 - "Q: Which seams own load confirmation, transient hint clearing on quiz retry, and the quiz requirement aria-live region?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which seams own load confirmation, transient hint clearing on quiz retry, and the quiz requirement aria-live region?, Source Nodes

### Community 263 - "Q: Why does typing hint after a switchyard quiz retry say there is nothing more to suggest, and how should the browser e2e reach a fresh hint?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Why does typing hint after a switchyard quiz retry say there is nothing more to suggest, and how should the browser e2e reach a fresh hint?, Source Nodes

### Community 264 - "Q: W7F-01..14: which canonical owners implement parser aliases, unlock splitting, gate denial, blockedText shape/adapt, quiz idempotence, transfer announcement, title copy and room hint targets?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: W7F-01..14: which canonical owners implement parser aliases, unlock splitting, gate denial, blockedText shape/adapt, quiz idempotence, transfer announcement, title copy and room hint targets?, Source Nodes

### Community 265 - "Q: Which canonical nodes supply the approved title copy, help aliases and gate fallback that the four stale e2e assertions must re-anchor?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which canonical nodes supply the approved title copy, help aliases and gate fallback that the four stale e2e assertions must re-anchor?, Source Nodes

### Community 266 - "Q: Why do four W7 browser tests still fail after the string re-anchor, and is it caused by this slice?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Why do four W7 browser tests still fail after the string re-anchor, and is it caused by this slice?, Source Nodes

### Community 267 - "Q: Which canonical nodes own browser save seeding and continuation for gated later-area e2e traces?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which canonical nodes own browser save seeding and continuation for gated later-area e2e traces?, Source Nodes

### Community 268 - "Q: Which accepted sources own the hub escape reply and interface room prose re-anchored in W7 Beat C, and the 23-room bundle count?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which accepted sources own the hub escape reply and interface room prose re-anchored in W7 Beat C, and the 23-room bundle count?, Source Nodes

### Community 269 - "Q: After the W6 handoff regeneration, which accepted sources own the revised hub and interface room prose asserted by W7 Beat C?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: After the W6 handoff regeneration, which accepted sources own the revised hub and interface room prose asserted by W7 Beat C?, Source Nodes

### Community 270 - "Q: Which code paths own wrong-order unlock refusal and arrival scenery examine"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which code paths own wrong-order unlock refusal and arrival scenery examine, Source Nodes

### Community 271 - "Q: Where is the canonical authored win path command sequence and whole-game V4 trace that owns quiz handoffs, hazard lives, teaching ladders and game-won?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where is the canonical authored win path command sequence and whole-game V4 trace that owns quiz handoffs, hazard lives, teaching ladders and game-won?, Source Nodes

### Community 272 - "Q: Which canonical nodes own the WR2-B1 wrong-order unlock refusal, WR2-B2 item-first unlock preservation and WR2-E1 arrival scenery examine contracts?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which canonical nodes own the WR2-B1 wrong-order unlock refusal, WR2-B2 item-first unlock preservation and WR2-E1 arrival scenery examine contracts?, Source Nodes

### Community 273 - "Q: Who owns arrival register/record/mark scenery prose for WR2-E1?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Who owns arrival register/record/mark scenery prose for WR2-E1?, Source Nodes

### Community 274 - "Q: Who owns wrong-order unlock refusal for a non-portable item offered as the key-like item (WR2-B1)?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Who owns wrong-order unlock refusal for a non-portable item offered as the key-like item (WR2-B1)?, Source Nodes

### Community 275 - "Q: Bypass check on WR2-B1 refusal literal and WR2-E1 arrival scenery prose: any reimplementation outside the canonical hub?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Bypass check on WR2-B1 refusal literal and WR2-E1 arrival scenery prose: any reimplementation outside the canonical hub?, Source Nodes

### Community 276 - "Q: Where is the approved dial blocked string pinned in tests, and which authority superseded it in round 2?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where is the approved dial blocked string pinned in tests, and which authority superseded it in round 2?, Source Nodes

### Community 277 - "Q: Why cannot the ten turns-since hint ladders unlock through ordinary browser commands on the clean win?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Why cannot the ten turns-since hint ladders unlock through ordinary browser commands on the clean win?, Source Nodes

### Community 278 - "Q: Do the record and mark aliases in the room-arrival SCENERY entry make resolveScenery ambiguous?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Do the record and mark aliases in the room-arrival SCENERY entry make resolveScenery ambiguous?, Source Nodes

### Community 279 - "Q: Why is Continue disabled after reloading a full authored win save?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Why is Continue disabled after reloading a full authored win save?, Source Nodes

### Community 280 - "Q: Is the zone-1 turns-since hint dead end a content-authoring issue rather than an engine bug, and what content options exist?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Is the zone-1 turns-since hint dead end a content-authoring issue rather than an engine bug, and what content options exist?, Source Nodes

### Community 281 - "Q: Why did eleven e2e tests fail after the round-2 ward card regeneration, and how were stale expectations re-anchored?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Why did eleven e2e tests fail after the round-2 ward card regeneration, and how were stale expectations re-anchored?, Source Nodes

### Community 282 - "Q: Why does a crafted v1 save with empty room inventories make 'unlock practice cabinet with practice key' return 'I don't understand that.'?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Why does a crafted v1 save with empty room inventories make 'unlock practice cabinet with practice key' return 'I don't understand that.'?, Source Nodes

### Community 283 - "Q: Can the coverage graph supply the round-2 dial blocked string, the saving keyword and the state-true hub/Interface prose?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Can the coverage graph supply the round-2 dial blocked string, the saving keyword and the state-true hub/Interface prose?, Source Nodes

### Community 284 - "Q: Where does putHandler() choose toOwnerId for an authored item fixture and how is putInteraction() reused?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where does putHandler() choose toOwnerId for an authored item fixture and how is putInteraction() reused?, Source Nodes

### Community 285 - "Q: Does mapping every item PUT target to the current room break existing parser verb contracts?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Does mapping every item PUT target to the current room break existing parser verb contracts?, Source Nodes

### Community 286 - "Q: Why does a clean authored win save fail hasValidReferences and disable Continue after reload?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Why does a clean authored win save fail hasValidReferences and disable Continue after reload?, Source Nodes

### Community 287 - "Q: ward-round3-fixes: which canonical nodes own exact quiz option text resolution, the existing answer paths and the outside-quiz unknown path?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: ward-round3-fixes: which canonical nodes own exact quiz option text resolution, the existing answer paths and the outside-quiz unknown path?, Source Nodes

### Community 288 - "Q: Which canonical node owns exact displayed quiz option text as an answer, and where should the WR3-A1 fix and shared option-text normalisation live?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which canonical node owns exact displayed quiz option text as an answer, and where should the WR3-A1 fix and shared option-text normalisation live?, Source Nodes

### Community 289 - "Q: Which node owns grant-item inventory mutation and how does it keep one owner per item?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which node owns grant-item inventory mutation and how does it keep one owner per item?, Source Nodes

### Community 290 - "Q: Does grant-item need a new helper to remove authored initialRoom copies?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Does grant-item need a new helper to remove authored initialRoom copies?, Source Nodes

### Community 291 - "Q: Can a Playwright e2e test retry quiz starts until a target option is not the final question?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Can a Playwright e2e test retry quiz starts until a target option is not the final question?, Source Nodes

### Community 292 - "Q: Does a wrong free-text quiz answer receive the quiz's out-of-range string?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Does a wrong free-text quiz answer receive the quiz's out-of-range string?, Source Nodes

### Community 293 - "Q: ward-round3-fixes: which canonical nodes own exact quiz option text resolution, answer N/bare N and the outside-quiz unknown path?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: ward-round3-fixes: which canonical nodes own exact quiz option text resolution, answer N/bare N and the outside-quiz unknown path?, Source Nodes

### Community 294 - "Q: Why did the full-win e2e fail after the F3 ownership fix, and which failures were e2e fixture mistakes rather than product gaps?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Why did the full-win e2e fail after the F3 ownership fix, and which failures were e2e fixture mistakes rather than product gaps?, Source Nodes

### Community 295 - "Q: WR4-B1/B2/C1: which canonical nodes own put/take placement feedback, transfer-item ownership and out-of-room give feedback?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: WR4-B1/B2/C1: which canonical nodes own put/take placement feedback, transfer-item ownership and out-of-room give feedback?, Source Nodes

### Community 296 - "Q: Where are item ownership and current-room visibility owned, and can a block placed in a visible fixture stay nameable?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where are item ownership and current-room visibility owned, and can a block placed in a visible fixture stay nameable?, Source Nodes

### Community 297 - "Q: Can out-of-room give/show with an unresolvable item emit the canonical absence line without a new Command variant or content card?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Can out-of-room give/show with an unresolvable item emit the canonical absence line without a new Command variant or content card?, Source Nodes

### Community 298 - "Q: Who owns the fallback source owner for a take when no visible open container branch applies (WR4-B1 closed-cabinet retrieval)?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Who owns the fallback source owner for a take when no visible open container branch applies (WR4-B1 closed-cabinet retrieval)?, Source Nodes

### Community 299 - "Q: Where do putHandler(), takeHandler(), describeTarget(), ItemVisibility, formatEvent(), GameEvent, TitleScreen, SaveControls and GameViewData live, and what real event names and view fields should browser assertions use?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where do putHandler(), takeHandler(), describeTarget(), ItemVisibility, formatEvent(), GameEvent, TitleScreen, SaveControls and GameViewData live, and what real event names and view fields should browser assertions use?, Source Nodes

### Community 300 - "Q: Does the assistance orientation quiz always present questions in the authored questionIds order?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Does the assistance orientation quiz always present questions in the authored questionIds order?, Source Nodes

### Community 301 - "Q: Why does a save written immediately after 'place practice block in practice cabinet' get quarantined as invalid-content on reload?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Why does a save written immediately after 'place practice block in practice cabinet' get quarantined as invalid-content on reload?, Source Nodes

### Community 302 - "Q: WR4 persistence blocker: which canonical SaveManager nodes reject a state.rooms key that is a fixture item ID holding a placed item?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: WR4 persistence blocker: which canonical SaveManager nodes reject a state.rooms key that is a fixture item ID holding a placed item?, Source Nodes

### Community 303 - "Q: Which SaveManager reference validation quarantines a fixture-owned item inventory key, and what is the smallest canonical fix?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which SaveManager reference validation quarantines a fixture-owned item inventory key, and what is the smallest canonical fix?, Source Nodes

### Community 304 - "Q: After the SaveManager fix, does a save written with the practice block placed in the fixture cabinet reload with Continue enabled, and is the invalid-json quarantine path still intact?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: After the SaveManager fix, does a save written with the practice block placed in the fixture cabinet reload with Continue enabled, and is the invalid-json quarantine path still intact?, Source Nodes

### Community 305 - "Q: Where is the out-of-room give/show absence feedback handled and is a new Command variant required?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where is the out-of-room give/show absence feedback handled and is a new Command variant required?, Source Nodes

### Community 306 - "Q: WR4-C1-FIX browser QA: which canonical nodes own out-of-room give/show feedback and the real transcript/state fields?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: WR4-C1-FIX browser QA: which canonical nodes own out-of-room give/show feedback and the real transcript/state fields?, Source Nodes

### Community 307 - ".prettierrc.json"
Cohesion: 0.40
Nodes (4): printWidth, proseWrap, singleQuote, trailingComma

### Community 308 - "Q: Where is P-TAKE-01 takeHandler and what governs portable items?"
Cohesion: 0.50
Nodes (3): Answer, Outcome, Q: Where is P-TAKE-01 takeHandler and what governs portable items?

### Community 309 - "Q: Find a document heading node named Room entry text"
Cohesion: 0.50
Nodes (3): Answer, Outcome, Q: Find a document heading node named Room entry text

### Community 310 - "Q: graphify section '6.1' — which document owns the event to view mapping?"
Cohesion: 0.50
Nodes (3): Answer, Outcome, Q: graphify section '6.1' — which document owns the event to view mapping?

### Community 311 - "Q: Which coverage-graph nodes document the tutorial-complete gate for hub east/north?"
Cohesion: 0.50
Nodes (3): Answer, Outcome, Q: Which coverage-graph nodes document the tutorial-complete gate for hub east/north?

### Community 312 - "Q: Where are use interaction effects, ItemDefinition and useHandler owned?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where are use interaction effects, ItemDefinition and useHandler owned?, Source Nodes

### Community 315 - "TabBar"
Cohesion: 0.36
Nodes (4): SelectHandler, TabBar, TabEntry, TabSpec

### Community 316 - "Q: Which canonical node enumerates the conversation menu and how do closed node topics remain standing topics under npcs.md section 5?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which canonical node enumerates the conversation menu and how do closed node topics remain standing topics under npcs.md section 5?, Source Nodes

### Community 318 - "Q: Where is the authoring-only key set and the stray-authoring-key placement check owned, and which collections does the walk visit?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where is the authoring-only key set and the stray-authoring-key placement check owned, and which collections does the walk visit?, Source Nodes

### Community 319 - "Q: Query formatEvent, GameEvent, GameWindow, OutputLog, scrollToLatest, pinnedToLatest for UI-LOGSCROLL scroll geometry E2E"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Query formatEvent, GameEvent, GameWindow, OutputLog, scrollToLatest, pinnedToLatest for UI-LOGSCROLL scroll geometry E2E, Source Nodes

### Community 320 - "Q: MD-RENDER-01: which canonical UI node owns the marked DOM-only renderer boundary for transcript and panel Markdown?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: MD-RENDER-01: which canonical UI node owns the marked DOM-only renderer boundary for transcript and panel Markdown?, Source Nodes

### Community 321 - "Q: Which canonical UI node owns the Markdown-to-DOM renderer boundary and is there an existing owner to reuse?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which canonical UI node owns the Markdown-to-DOM renderer boundary and is there an existing owner to reuse?, Source Nodes

### Community 322 - "Q: Where is the stray authoring-key guard defined and is AUTHORING_KEYS the sole owner?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where is the stray authoring-key guard defined and is AUTHORING_KEYS the sole owner?, Source Nodes

### Community 323 - "Q: Which canonical UI node owns the Markdown-to-DOM renderer boundary and is there an existing owner to reuse?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which canonical UI node owns the Markdown-to-DOM renderer boundary and is there an existing owner to reuse?, Source Nodes

### Community 324 - "Q: pinnedToLatest node in graphify-out/graph.json"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: pinnedToLatest node in graphify-out/graph.json, Source Nodes

### Community 325 - "Q: MD-RENDER-01: which canonical UI node owns the Markdown to DOM boundary?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: MD-RENDER-01: which canonical UI node owns the Markdown to DOM boundary?, Source Nodes

### Community 326 - "Q: MD-RENDER-01: is there an existing link allowlist or text-node helper to reuse?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: MD-RENDER-01: is there an existing link allowlist or text-node helper to reuse?, Source Nodes

### Community 327 - "Q: MD-RENDER-01: why do seven tests fail after the renderer is implemented?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: MD-RENDER-01: why do seven tests fail after the renderer is implemented?, Source Nodes

### Community 328 - "Q: FakeElement FakeDocument .createTextNode() installFakeDocument() OutputLog appendLine() — which node owns the fake text-node tagName casing that caused markdown renderer test failures?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: FakeElement FakeDocument .createTextNode() installFakeDocument() OutputLog appendLine() — which node owns the fake text-node tagName casing that caused markdown renderer test failures?, Source Nodes

### Community 329 - "Q: MD-RENDER-02/11/15: which canonical nodes own the ___person___ bold-italic shape, raw HTML newline preservation and rejected-link label text?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: MD-RENDER-02/11/15: which canonical nodes own the ___person___ bold-italic shape, raw HTML newline preservation and rejected-link label text?, Source Nodes

### Community 330 - "Q: MD-RENDER-01 round 1: which canonical nodes own bold-italic emphasis, raw-HTML leaf text and rejected-link labels in the markdown renderer?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: MD-RENDER-01 round 1: which canonical nodes own bold-italic emphasis, raw-HTML leaf text and rejected-link labels in the markdown renderer?, Source Nodes

### Community 331 - "Q: MD-RENDER-01 round 1: after adding plainText() and boldItalicMarker(), are there duplicate canonical nodes, bypasses or new cross-layer edges?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: MD-RENDER-01 round 1: after adding plainText() and boldItalicMarker(), are there duplicate canonical nodes, bypasses or new cross-layer edges?, Source Nodes

### Community 332 - "Q: MD-RENDER-01 round 1: is there an existing plain-token-text extractor or triple-marker detector to reuse before adding plainText() and boldItalicMarker()?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: MD-RENDER-01 round 1: is there an existing plain-token-text extractor or triple-marker detector to reuse before adding plainText() and boldItalicMarker()?, Source Nodes

### Community 333 - "Q: Which UI nodes own transcript echo, panel channels and the fake DOM for MD-UI-01 to MD-UI-10?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which UI nodes own transcript echo, panel channels and the fake DOM for MD-UI-01 to MD-UI-10?, Source Nodes

### Community 334 - "Q: QuizPanel .refresh() requirementLine() FakeElement createTextNode() OutputLog — how is the quiz requirement rendered and how does the fake text node expose tagName for UI-PASSMARK-A11Y-03?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: QuizPanel .refresh() requirementLine() FakeElement createTextNode() OutputLog — how is the quiz requirement rendered and how does the fake text node expose tagName for UI-PASSMARK-A11Y-03?, Source Nodes

### Community 335 - "Q: MD-UI-01: which canonical UI nodes own the plain/Markdown transcript channels and how do appendPlain, appendMarkdownBlock and appendMarkdownInline reuse them?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: MD-UI-01: which canonical UI nodes own the plain/Markdown transcript channels and how do appendPlain, appendMarkdownBlock and appendMarkdownInline reuse them?, Source Nodes

### Community 336 - "Q: MD-UI-01 reviewer-FAIL round: which graph nodes own block/inline markdown channels, quiz requirement order and GameWindow event routing?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: MD-UI-01 reviewer-FAIL round: which graph nodes own block/inline markdown channels, quiz requirement order and GameWindow event routing?, Source Nodes

### Community 337 - "Q: MD-UI-01 round 1: which canonical UI node owns block vs inline transcript channels after removing the NUMBERED_OPTION heuristic, and can the first MD-UI-09 test stay green?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: MD-UI-01 round 1: which canonical UI node owns block vs inline transcript channels after removing the NUMBERED_OPTION heuristic, and can the first MD-UI-09 test stay green?, Source Nodes

### Community 338 - "Q: MD-UI-01 round 2: which canonical UI node owns ordered-list numbering (OL start) and the transcript block channel for formatted event lines?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: MD-UI-01 round 2: which canonical UI node owns ordered-list numbering (OL start) and the transcript block channel for formatted event lines?, Source Nodes

### Community 339 - "Q: MD-HELP and MD-STATUS: which canonical nodes own generated help, room entry lines and status copy?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: MD-HELP and MD-STATUS: which canonical nodes own generated help, room entry lines and status copy?, Source Nodes

### Community 340 - "Q: COMMAND_TABLE helpText() CommandSpec DIRECTIONS describeRoom() scoreHandler() formatEvent() topicLabel() RoomSummary — which canonical nodes own grouped help and room-entry text?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: COMMAND_TABLE helpText() CommandSpec DIRECTIONS describeRoom() scoreHandler() formatEvent() topicLabel() RoomSummary — which canonical nodes own grouped help and room-entry text?, Source Nodes

### Community 341 - "Q: MD-HELP-01/MD-STATUS-01 round 1: which canonical nodes own the 21-verb COMMAND_TABLE group split, the Saves help section, and the four-entry room heading?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: MD-HELP-01/MD-STATUS-01 round 1: which canonical nodes own the 21-verb COMMAND_TABLE group split, the Saves help section, and the four-entry room heading?, Source Nodes

### Community 342 - "Q: Which canonical nodes own generated help text, transcript rendering and the four-part room heading for the MD-HELP-01/MD-STATUS-01 e2e updates?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which canonical nodes own generated help text, transcript rendering and the four-part room heading for the MD-HELP-01/MD-STATUS-01 e2e updates?, Source Nodes

### Community 343 - "Q: MD-CSS-01–07: which canonical node owns transcript styling, and are there competing stylesheets or inline style writers to bypass?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: MD-CSS-01–07: which canonical node owns transcript styling, and are there competing stylesheets or inline style writers to bypass?, Source Nodes

### Community 344 - "Q: MD-CSS-01–07 browser QA: which canonical nodes own transcript CSS, table/fence DOM shape and the Pages footer link?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: MD-CSS-01–07 browser QA: which canonical nodes own transcript CSS, table/fence DOM shape and the Pages footer link?, Source Nodes

### Community 345 - "Q: CommandSpec CommandTableModule ParserLike PutFixture npcState resolveNpcRaw import owners for tests/parser/CommandTable.test.ts"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: CommandSpec CommandTableModule ParserLike PutFixture npcState resolveNpcRaw import owners for tests/parser/CommandTable.test.ts, Source Nodes

### Community 346 - "Q: MD-STATUS-02 roomEntryLines room description paragraph break look message; W6H-COUNTS-01 accepted card item count"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: MD-STATUS-02 roomEntryLines room description paragraph break look message; W6H-COUNTS-01 accepted card item count, Source Nodes

### Community 347 - "Q: Do style.css, .output-log and .table-scroll exist as labels in graphify-out/graph.json for MD-CSS browser QA?"
Cohesion: 0.50
Nodes (3): Answer, Outcome, Q: Do style.css, .output-log and .table-scroll exist as labels in graphify-out/graph.json for MD-CSS browser QA?

### Community 348 - "Q: Does the coverage graph (docs/graphify-out/graph.json) describe the Markdown transcript CSS requirements in spec sections 8 and 10.12?"
Cohesion: 0.50
Nodes (3): Answer, Outcome, Q: Does the coverage graph (docs/graphify-out/graph.json) describe the Markdown transcript CSS requirements in spec sections 8 and 10.12?

### Community 349 - "package.json"
Cohesion: 0.14
Nodes (14): dependencies, marked@^18, description, eslint@^10.15.0, prettier@^3.10.1, yaml@^2.9.1, name, private (+6 more)

### Community 350 - "ConditionalUseSeam.test.ts"
Cohesion: 0.16
Nodes (8): AuthoredDialUseText, authoredDialUseText(), authoredItem(), AuthoredUseText, BELL_COMMANDS, observeUse(), REQUIRED_FLAGS, useTextOf()

### Community 351 - "Q: Which UI node owns resize/reflow re-pinning of the overflowing transcript, and can an existing owner of scroll positioning be reused?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which UI node owns resize/reflow re-pinning of the overflowing transcript, and can an existing owner of scroll positioning be reused?, Source Nodes

### Community 352 - "Q: Which node owns the authoring-key placement rule in the YAML content schema, and where is the authoring-only key set?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which node owns the authoring-key placement rule in the YAML content schema, and where is the authoring-only key set?, Source Nodes

### Community 353 - "Parser.ts"
Cohesion: 0.18
Nodes (13): DIRECTION_NAMES, DIRECTION_SHORTCUTS, DIRECTION_TOKENS, HYPHENATED_VERBS, hyphenatedVerb(), isDirection(), isPunctuationAlias(), MULTIWORD_ALIASES (+5 more)

### Community 354 - "Q: Which surface duplicates the authored conversation prompt in slice2-convprompt (UI-CONVPROMPT-01)?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which surface duplicates the authored conversation prompt in slice2-convprompt (UI-CONVPROMPT-01)?, Source Nodes

### Community 355 - "Q: describeTarget() examineHandler() ActorState DialogueSystem describeScenery() message() SINGLE_ALIASES Command ParsedCommand EffectApplier .react() inferAskActor() — where is examine-on-NPC wording owned?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: describeTarget() examineHandler() ActorState DialogueSystem describeScenery() message() SINGLE_ALIASES Command ParsedCommand EffectApplier .react() inferAskActor() — where is examine-on-NPC wording owned?, Source Nodes

### Community 356 - "Q: Is there a second owner of the panel prompt render after removing the duplicate?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Is there a second owner of the panel prompt render after removing the duplicate?, Source Nodes

### Community 357 - "Q: DialogueSystem .react() endConversation() ConversationFlow.ts ActorState byeCommand npcHandler() message() formatEvent CommandTable.ts — silent bye acknowledgement"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: DialogueSystem .react() endConversation() ConversationFlow.ts ActorState byeCommand npcHandler() message() formatEvent CommandTable.ts — silent bye acknowledgement, Source Nodes

### Community 358 - "markdown.spec.ts"
Cohesion: 0.28
Nodes (6): contrastRatio(), Layout, luminance(), NARROW_VIEWPORT, parseColour(), WIDE_VIEWPORT

### Community 359 - "Q: Which canonical UI node owns block Markdown ordered-list rendering and which authored catalogue supplies the ward calibration topic response?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which canonical UI node owns block Markdown ordered-list rendering and which authored catalogue supplies the ward calibration topic response?, Source Nodes

### Community 360 - "Q: Does the running Assistance Ward load the regenerated intake prose, tally token description and Nia default dialogue?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Does the running Assistance Ward load the regenerated intake prose, tally token description and Nia default dialogue?, Source Nodes

### Community 361 - "Q: Where do the shared unknown-command response, the hint cooldown refusal, the out-of-quiz answer message and the sidebar topic label live?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where do the shared unknown-command response, the hint cooldown refusal, the out-of-quiz answer message and the sidebar topic label live?, Source Nodes

### Community 362 - "Q: Where are the canonical owners for shared unknown command feedback, hint cooldown refusal, out-of-quiz answer, ward completion label and published topic-completion notices?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where are the canonical owners for shared unknown command feedback, hint cooldown refusal, out-of-quiz answer, ward completion label and published topic-completion notices?, Source Nodes

### Community 363 - "GameViewData.ts"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where is an existing owner of section lights text and puzzle item protection before adding new helpers?, Source Nodes

### Community 364 - "Q: Does the ConversationPanel conversation menu expose option numbers to assistive technology, or does Playwright's snapshot merely omit them?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Does the ConversationPanel conversation menu expose option numbers to assistive technology, or does Playwright's snapshot merely omit them?, Source Nodes

### Community 365 - "LoadConfirmation.test.ts"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where do the Pattern Mill quiz counts and pass marks, the Dierdre gate, the Weft Tally prompt and the browser save seeding seam live?, Source Nodes

### Community 366 - "Q: Where does the YAML schema enforce authoring-only keys, and which artefacts does the stray-key walk reach?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where does the YAML schema enforce authoring-only keys, and which artefacts does the stray-key walk reach?, Source Nodes

### Community 367 - "SaveDto"
Cohesion: 0.12
Nodes (8): 6.2 One command turn, 6.4 Save, load, download and import, 6.5 Losing a life and winning, 6. Key flows, 2. Envelope, keys and file format, SaveDto, RuntimeGameState, RecordingSaveManager

### Community 368 - "Testing strategy"
Cohesion: 0.15
Nodes (11): Deployment gating, Gate order, Push-to-main CI pipeline, Trigger and concurrency, Generated copy and shared constants, Keep and drop, Sequencing, Test-value filter (+3 more)

### Community 369 - "Q: Is the Goodbye. acknowledgement reimplemented outside DialogueSystem?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Is the Goodbye. acknowledgement reimplemented outside DialogueSystem?, Source Nodes

### Community 370 - "Q: Which existing owner applies a message effect into buffered events in core?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which existing owner applies a message effect into buffered events in core?, Source Nodes

### Community 371 - "Q: Where is the in-conversation bye acknowledgement and conversation-exit seam owned?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where is the in-conversation bye acknowledgement and conversation-exit seam owned?, Source Nodes

### Community 372 - "Q: Which surface owns the authored conversation prompt after slice2-convprompt, and what do ConversationPanel.refresh and formatEvent render?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which surface owns the authored conversation prompt after slice2-convprompt, and what do ConversationPanel.refresh and formatEvent render?, Source Nodes

### Community 373 - "Q: Which real authored content IDs drive the arrival AI yes/no suggested prompt?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which real authored content IDs drive the arrival AI yes/no suggested prompt?, Source Nodes

### Community 374 - "Q: After the application viewData split, are areaViews, quizView and hintViews duplicated or bypassed?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: After the application viewData split, are areaViews, quizView and hintViews duplicated or bypassed?, Source Nodes

### Community 375 - "Q: After adding the targeted-use seam, are there duplicate canonical nodes or bypasses of the targetedUses hubs?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: After adding the targeted-use seam, are there duplicate canonical nodes or bypasses of the targetedUses hubs?, Source Nodes

### Community 376 - "Q: Where are the canonical owners for shared unknown feedback, hint cooldown refusal, out-of-quiz answer, sidebar ward label and published topic-completion filtering?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where are the canonical owners for shared unknown feedback, hint cooldown refusal, out-of-quiz answer, sidebar ward label and published topic-completion filtering?, Source Nodes

### Community 377 - "Q: Bypass audit: do the new shared strings or the publish filter reappear outside their canonical hubs?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Bypass audit: do the new shared strings or the publish filter reappear outside their canonical hubs?, Source Nodes

### Community 378 - "markdownRendering.test.ts"
Cohesion: 0.17
Nodes (12): allNodes(), assertClean(), declaredClasses(), elementTags(), fakeNode(), find(), hasClass(), loadRenderer() (+4 more)

### Community 379 - "Q: Where are the canonical SaveManager slot API, validation reasons and in-memory persistence fixtures for the slots-core red tests?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where are the canonical SaveManager slot API, validation reasons and in-memory persistence fixtures for the slots-core red tests?, Source Nodes

### Community 380 - "Q: Which hand built SaveManager fakes in tests need the new slot methods so typecheck stays green?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which hand built SaveManager fakes in tests need the new slot methods so typecheck stays green?, Source Nodes

### Community 381 - "Q: Do any production files bypass slotKey, cursor advancement or validate outside SaveManager?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Do any production files bypass slotKey, cursor advancement or validate outside SaveManager?, Source Nodes

### Community 382 - "Q: Where do the canonical save slot API, envelope, cursor key and validation contracts live?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where do the canonical save slot API, envelope, cursor key and validation contracts live?, Source Nodes

### Community 383 - "Q: What canonical cursor and rngSeed contracts should the four slots-core fixture mistakes assert?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: What canonical cursor and rngSeed contracts should the four slots-core fixture mistakes assert?, Source Nodes

### Community 384 - "Q: Where are the canonical SlotBank, SlotStatus and SlotSummary definitions and what should the fixture do?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where are the canonical SlotBank, SlotStatus and SlotSummary definitions and what should the fixture do?, Source Nodes

### Community 385 - "Q: Game MetaAction SaveManager .saveSlot() .loadSlot() .slotSummaries() .dispatch() .getViewData() GameViewData Random .seed() GameState"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Game MetaAction SaveManager .saveSlot() .loadSlot() .slotSummaries() .dispatch() .getViewData() GameViewData Random .seed() GameState, Source Nodes

### Community 386 - "Q: Where do the meta classifier, Game facade, slot SaveManager and view builders live, and can they be shared without duplication?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where do the meta classifier, Game facade, slot SaveManager and view builders live, and can they be shared without duplication?, Source Nodes

### Community 387 - "Q: Do C-05, E-02 and E-04 slot tests conflict with canonical validation and save semantics?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Do C-05, E-02 and E-04 slot tests conflict with canonical validation and save semantics?, Source Nodes

### Community 388 - "Q: Game MetaAction .saveSlot() .loadSlot() .slotSummaries() GameViewData makeStateDto() makeBundle() .validate() Position 4.1 Meta actions 7.2 View data"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Game MetaAction .saveSlot() .loadSlot() .slotSummaries() GameViewData makeStateDto() makeBundle() .validate() Position 4.1 Meta actions 7.2 View data, Source Nodes

### Community 389 - "Q: Which canonical nodes own GameWindow, ScorePanel, SaveControls, SaveActions, GameViewData.slots, SlotSummary and the save-slot and load-slot meta actions for the slots UI slice?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which canonical nodes own GameWindow, ScorePanel, SaveControls, SaveActions, GameViewData.slots, SlotSummary and the save-slot and load-slot meta actions for the slots UI slice?, Source Nodes

### Community 390 - "Q: Does any existing production node render slot summaries as sidebar rows before SlotsPanel is added?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Does any existing production node render slot summaries as sidebar rows before SlotsPanel is added?, Source Nodes

### Community 391 - "Q: Which nodes own SlotsPanel, slot summaries and the aside mount order for slots-ui QA?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which nodes own SlotsPanel, slot summaries and the aside mount order for slots-ui QA?, Source Nodes

### Community 392 - "Q: Which nodes own slot keys, slot summaries and the accessibility keyboard order constant for the slots e2e pass?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which nodes own slot keys, slot summaries and the accessibility keyboard order constant for the slots e2e pass?, Source Nodes

### Community 393 - "Q: Do the accepted arrival AI card and generated bundle contain the phrase Failure is deletion for topic-ai-failure?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Do the accepted arrival AI card and generated bundle contain the phrase Failure is deletion for topic-ai-failure?, Source Nodes

### Community 394 - "Q: Which canonical anchors re anchor the twelve stale E2E expectations?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which canonical anchors re anchor the twelve stale E2E expectations?, Source Nodes

### Community 395 - "Q: Which canonical nodes own the calibration checklist reply rendering and its test, and how should the W6-REGEN assertion survive response reordering?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which canonical nodes own the calibration checklist reply rendering and its test, and how should the W6-REGEN assertion survive response reordering?, Source Nodes

### Community 396 - "Q: Which canonical node owns the hint-content unlock-key check for nested any/all counter-at-least Conditions?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which canonical node owns the hint-content unlock-key check for nested any/all counter-at-least Conditions?, Source Nodes

### Community 397 - "Q: Which canonical nodes own Game.importSave, the import transcript clearing, the single Game imported. notice and the loadFailureMessage failure copy for I-01?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which canonical nodes own Game.importSave, the import transcript clearing, the single Game imported. notice and the loadFailureMessage failure copy for I-01?, Source Nodes

### Community 400 - "GameStateDto"
Cohesion: 0.17
Nodes (9): GameStateDto, StateOptions, SessionStateOptions, SaveSnapshot, SaveSnapshot, snapshotDto(), SaveSnapshot, UseObservation (+1 more)

### Community 401 - "Q: Which canonical nodes own the UI DOM layout, help copy, Markdown renderer and save/slot panels for the terminal-theme slice?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which canonical nodes own the UI DOM layout, help copy, Markdown renderer and save/slot panels for the terminal-theme slice?, Source Nodes

### Community 402 - "Q: Is there an existing owner for import transcript clearing that a new GameWindow field would duplicate, and does the application need a UI edge?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Is there an existing owner for import transcript clearing that a new GameWindow field would duplicate, and does the application need a UI edge?, Source Nodes

### Community 403 - "Q: Where is AUTHORING_KEYS defined, what is its membership, and how does strayFindings use it for the stray-authoring-key walk per content-toolchain.md §2 D4 and §5 authoring-block handling?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where is AUTHORING_KEYS defined, what is its membership, and how does strayFindings use it for the stray-authoring-key walk per content-toolchain.md §2 D4 and §5 authoring-block handling?, Source Nodes

### Community 404 - "CalibrationReplyMarkdown.test.ts"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Why did the W7PM-06 hint ladder report exhaustion at turns-since 3?, Source Nodes

### Community 405 - "Q: Which node owns the hint-content unlock counter-key validation and is there an existing collector for nested any/all counter-at-least keys?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which node owns the hint-content unlock counter-key validation and is there an existing collector for nested any/all counter-at-least keys?, Source Nodes

### Community 406 - "contentToolchain.ts"
Cohesion: 0.08
Nodes (19): Data, PER_AREA_PATHS, AdaptModule, CardFile, expectSameMembers(), GATE_NAMES, GeneratorModule, HAZARDS_PATH (+11 more)

### Community 407 - "CommandTable.ts"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: EXPANSION: 'Weft Tally' 'hint ladder' 'stuck counter' authoredHintText() 'hints-shown' weftCounter cooldown refusal, Source Nodes

### Community 408 - "Q: Is COLLECTION_KEYS a duplicate canonical node across tools/content/schema.ts and tools/content/generate.ts, and is there a bypass of the AUTHORING_KEYS stray-key hub?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Is COLLECTION_KEYS a duplicate canonical node across tools/content/schema.ts and tools/content/generate.ts, and is there a bypass of the AUTHORING_KEYS stray-key hub?, Source Nodes

### Community 409 - "Q: Where are AUTHORING_KEYS, COLLECTION_KEYS, strayFindings(), shapeFinding() and parseCardSet() defined, and how does AKP-06 probe authoring-block keys?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where are AUTHORING_KEYS, COLLECTION_KEYS, strayFindings(), shapeFinding() and parseCardSet() defined, and how does AKP-06 probe authoring-block keys?, Source Nodes

### Community 410 - "Q: Which canonical nodes own YAML quiz option shorthand to DTO mapping for generator and bundle?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which canonical nodes own YAML quiz option shorthand to DTO mapping for generator and bundle?, Source Nodes

### Community 411 - "Q: Which canonical nodes own the three item use producer test files and authored use set-flag effects?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which canonical nodes own the three item use producer test files and authored use set-flag effects?, Source Nodes

### Community 412 - "Q: Which canonical nodes own the authored room, quiz and count fixtures that pin stale Switchyard IDs after the Relay Tower card regeneration?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which canonical nodes own the authored room, quiz and count fixtures that pin stale Switchyard IDs after the Relay Tower card regeneration?, Source Nodes

### Community 413 - "Q: Is RuntimeGameState a duplicate canonical node across src/core/GameState.ts and tests/fixtures/persistence.ts, and how was it resolved?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Is RuntimeGameState a duplicate canonical node across src/core/GameState.ts and tests/fixtures/persistence.ts, and how was it resolved?, Source Nodes

### Community 414 - "Q: How must a crafted valid v1 save be shaped so that actor and item resolution work in browser QA seeding for the Lexicon Dome flows"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: How must a crafted valid v1 save be shaped so that actor and item resolution work in browser QA seeding for the Lexicon Dome flows, Source Nodes

### Community 415 - "Q: Does the gated area-change lives reset apply on both legs through room-1-2-concourse in the return direction from room-archive-loft"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Does the gated area-change lives reset apply on both legs through room-1-2-concourse in the return direction from room-archive-loft, Source Nodes

### Community 416 - "Q: fixture-tutorial-skip standing contract check for tests/fixtures/saves/tutorial-complete.json"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: fixture-tutorial-skip standing contract check for tests/fixtures/saves/tutorial-complete.json, Source Nodes

### Community 417 - "adapt.ts"
Cohesion: 0.29
Nodes (12): catalogueOf(), bundleOf(), gateOf(), isTrue(), number(), numbers(), optionTextOf(), sharedFindings() (+4 more)

### Community 418 - "Q: Which canonical owners fix the bell-wire reply, the scenery unlock name and the case-rail/whist-table/plate-frame aliases, and where do the flag tables live after the line-cap split?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which canonical owners fix the bell-wire reply, the scenery unlock name and the case-rail/whist-table/plate-frame aliases, and where do the flag tables live after the line-cap split?, Source Nodes

### Community 420 - "Q: Where should the browser theme preference live without duplicating game save storage?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where should the browser theme preference live without duplicating game save storage?, Source Nodes

### Community 421 - "Q: Dead code pass: which helpers made unreachable by dropping ask/tell, free text and keyword topic matching?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Dead code pass: which helpers made unreachable by dropping ask/tell, free text and keyword topic matching?, Source Nodes

### Community 422 - "Q: How can the Game tabpanel own ARIA wiring while the native main landmark and its five transcript children stay intact for the frozen layout tests?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: How can the Game tabpanel own ARIA wiring while the native main landmark and its five transcript children stay intact for the frozen layout tests?, Source Nodes

### Community 423 - "asObjectArray"
Cohesion: 0.23
Nodes (15): asNumber(), asObjectArray(), EFFECT_KINDS, effectList(), checkHazard(), effectFindings(), scheduleFindings(), telegraphFinding() (+7 more)

### Community 424 - "Q: Which node owns the visual order of the Help, Game and Saves tabs while Game remains the default?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which node owns the visual order of the Help, Game and Saves tabs while Game remains the default?, Source Nodes

### Community 425 - "Q: Which node owns the dark palette values and what values keep DOS styling and contrast after the background moves to #00004d?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which node owns the dark palette values and what values keep DOS styling and contrast after the background moves to #00004d?, Source Nodes

### Community 426 - "Q: Can the pre-existing Vite dev server on port 5173 be used for terminal-theme browser exploration in this worktree?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Can the pre-existing Vite dev server on port 5173 be used for terminal-theme browser exploration in this worktree?, Source Nodes

### Community 427 - "Q: W6-15/W6-16 duplication round: COLLECTION_KEYS is a canonical label defined twice (tools/content/schema.ts L146 13 members used by strayFindings; tools/content/generate.ts L122 8 members used in collectCard). Minimal no-behaviour-change resolution?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: W6-15/W6-16 duplication round: COLLECTION_KEYS is a canonical label defined twice (tools/content/schema.ts L146 13 members used by strayFindings; tools/content/generate.ts L122 8 members used in collectCard). Minimal no-behaviour-change resolution?, Source Nodes

### Community 428 - "Q: Which canonical nodes own the terminal theme tab strip, help renderer, theme preference and save button seam for terminal-theme browser QA?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which canonical nodes own the terminal theme tab strip, help renderer, theme preference and save button seam for terminal-theme browser QA?, Source Nodes

### Community 429 - "Q: Which CSS rule owns title overlay button colours and focus ring contrast in both themes?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which CSS rule owns title overlay button colours and focus ring contrast in both themes?, Source Nodes

### Community 430 - "Q: After graphify update, are the retired nodes gone and are there duplicate hubs, bypasses or cross-layer imports?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: After graphify update, are the retired nodes gone and are there duplicate hubs, bypasses or cross-layer imports?, Source Nodes

### Community 431 - "Q: Which canonical nodes own YAML quiz option shorthand to DTO mapping and generated question emission (GEN-QOPT-01/02)?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which canonical nodes own YAML quiz option shorthand to DTO mapping and generated question emission (GEN-QOPT-01/02)?, Source Nodes

### Community 432 - "Q: Is there a duplicate canonical node or a bypass for quiz option stringification after adding optionTextOf()?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Is there a duplicate canonical node or a bypass for quiz option stringification after adding optionTextOf()?, Source Nodes

### Community 433 - "Q: Where are the canonical whole-game V4 trace and accepted Relay Tower NPC handoff topics after regeneration?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where are the canonical whole-game V4 trace and accepted Relay Tower NPC handoff topics after regeneration?, Source Nodes

### Community 434 - "Q: Where are the canonical ContentBundle, QuizSystem, HintSystem and HintSequence owners for re-anchoring quiz/hint Vitest fixtures after the Relay Tower card regeneration?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where are the canonical ContentBundle, QuizSystem, HintSystem and HintSequence owners for re-anchoring quiz/hint Vitest fixtures after the Relay Tower card regeneration?, Source Nodes

### Community 435 - "Q: What are the authored Assistance Ward orientation quiz answers and the exact Priya recovery commands?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: What are the authored Assistance Ward orientation quiz answers and the exact Priya recovery commands?, Source Nodes

### Community 436 - "Q: Where are the SaveControls export and import seam and the v1 save envelope validated?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where are the SaveControls export and import seam and the v1 save envelope validated?, Source Nodes

### Community 437 - "Q: W7 Relay Tower finding 5: do hints lagging the room and outliving the puzzle indicate a code defect in HintSystem?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: W7 Relay Tower finding 5: do hints lagging the room and outliving the puzzle indicate a code defect in HintSystem?, Source Nodes

### Community 438 - "Q: Which canonical nodes own the stale re-anchored tests for w6-lexicon-dome W6-01 zone1CardSet accepted card set, W6-12/W6-13 room-1-2-concourse RoomEntryTranscript, W6-13/W6-14 AuthoredWinPath W7R-QUIZ-01 hub east/loft west dome hop?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which canonical nodes own the stale re-anchored tests for w6-lexicon-dome W6-01 zone1CardSet accepted card set, W6-12/W6-13 room-1-2-concourse RoomEntryTranscript, W6-13/W6-14 AuthoredWinPath W7R-QUIZ-01 hub east/loft west dome hop?, Source Nodes

### Community 439 - "Q: Where is the themed title overlay button rule and overlay padding defined for the terminal theme recheck?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where is the themed title overlay button rule and overlay padding defined for the terminal theme recheck?, Source Nodes

### Community 440 - "Q: Which canonical UI nodes own the Game/Help/Saves tabs, Saves panel controls, help text and themed title overlay buttons for terminal-theme E2E?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which canonical UI nodes own the Game/Help/Saves tabs, Saves panel controls, help text and themed title overlay buttons for terminal-theme E2E?, Source Nodes

### Community 441 - "Q: Which canonical nodes and E2E guards own stale content fixtures after the Relay Tower reauthor?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which canonical nodes and E2E guards own stale content fixtures after the Relay Tower reauthor?, Source Nodes

### Community 442 - "Q: How to reanchor four stale E2E fixtures after the Relay Tower reauthor: quick-answers quiz seam, w7-full-win interface detour step, w7-opening-walkthrough signal vault route, ward-give-feedback orientation completion line"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: How to reanchor four stale E2E fixtures after the Relay Tower reauthor: quick-answers quiz seam, w7-full-win interface detour step, w7-opening-walkthrough signal vault route, ward-give-feedback orientation completion line, Source Nodes

### Community 443 - "Q: Four failing e2e specs after reanchor: quick-answers quiz seam, w7-full-win interface detour step, w7-opening-walkthrough signal vault route, ward-give-feedback orientation completion line"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Four failing e2e specs after reanchor: quick-answers quiz seam, w7-full-win interface detour step, w7-opening-walkthrough signal vault route, ward-give-feedback orientation completion line, Source Nodes

### Community 444 - "Q: Where does the Topic completed line appear for the Assistance Ward orientation checkpoint, and what does the save quiz state hold after completion?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where does the Topic completed line appear for the Assistance Ward orientation checkpoint, and what does the save quiz state hold after completion?, Source Nodes

### Community 445 - "Q: Where should restart clear the output-log transcript so both the typed alias and the Restart button cover it?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where should restart clear the output-log transcript so both the typed alias and the Restart button cover it?, Source Nodes

### Community 446 - "Q: Does GameWindow SaveActions restart clear the output log for both typed restart and the Restart button?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Does GameWindow SaveActions restart clear the output log for both typed restart and the Restart button?, Source Nodes

### Community 447 - "Q: Which seams and authored strings anchor the restart-clears-transcript E2E and the stale dial/saving prose pins?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which seams and authored strings anchor the restart-clears-transcript E2E and the stale dial/saving prose pins?, Source Nodes

### Community 448 - "Q: Does a completed quiz legitimately persist the reset quiz shape (endQuiz calls resetQuiz, index 0, questionIds [], answers [], activeQuizId omitted)?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Does a completed quiz legitimately persist the reset quiz shape (endQuiz calls resetQuiz, index 0, questionIds [], answers [], activeQuizId omitted)?, Source Nodes

### Community 449 - "Q: Where does the Topic completed line appear for a shared-topic quiz, and what does the dial turn show?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where does the Topic completed line appear for a shared-topic quiz, and what does the dial turn show?, Source Nodes

### Community 450 - "Q: Why does a second explicit hint inside the cooldown print the refusal twice in the mill threading-order context?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Why does a second explicit hint inside the cooldown print the refusal twice in the mill threading-order context?, Source Nodes

### Community 451 - "Q: Why does a second explicit hint inside the cooldown print the refusal twice in the mill threading-order context?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Why does a second explicit hint inside the cooldown print the refusal twice in the mill threading-order context?, Source Nodes

### Community 452 - "Q: Does the rotating topic-ai-default reply deterministically after a prior default use in one session"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Does the rotating topic-ai-default reply deterministically after a prior default use in one session, Source Nodes

### Community 453 - "Q: Which nodes own the GitHub Pages deploy workflow steps and job dependencies?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which nodes own the GitHub Pages deploy workflow steps and job dependencies?, Source Nodes

### Community 454 - "Q: Where is the four-sheet note chain copy and the dome greeting defined?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where is the four-sheet note chain copy and the dome greeting defined?, Source Nodes

### Community 455 - "Q: formatEvent GameEvent TitleScreen SaveControls GameViewData QuizView real names for round-2 re-anchor assertions"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: formatEvent GameEvent TitleScreen SaveControls GameViewData QuizView real names for round-2 re-anchor assertions, Source Nodes

### Community 456 - "Q: round-2 e2e repair: which hazard-free quiz anchor replaces quiz-relay-prologue and how is it reached"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: round-2 e2e repair: which hazard-free quiz anchor replaces quiz-relay-prologue and how is it reached, Source Nodes

### Community 457 - "Q: Which engine channels carry task success and failure feedback to the player, and where is the success signalling contract documented?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which engine channels carry task success and failure feedback to the player, and where is the success signalling contract documented?, Source Nodes

### Community 458 - "Q: How do the Lexicon Dome E2E tests start past the ward and what should they pin?"
Cohesion: 0.50
Nodes (3): Answer, Outcome, Q: How do the Lexicon Dome E2E tests start past the ward and what should they pin?

### Community 459 - "Q: Which nodes own quizView(), the quiz bundle fixtures and the active-quiz view wiring for the conversation-session fixture fix?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which nodes own quizView(), the quiz bundle fixtures and the active-quiz view wiring for the conversation-session fixture fix?, Source Nodes

### Community 460 - "NPCs and conversation"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: ExpANSION: ratchet plate 'section lights' 'hint ladder' seedStorage import putInteraction() useHandler() HintSystem explicitHint() SaveManager 'browser save seeding', Source Nodes

### Community 461 - "QuizOptionNormalisation.test.ts"
Cohesion: 0.31
Nodes (6): ao2Question(), emittedQuestion(), emittedQuestions(), isRecord(), probeCards(), ParsedCardSet

### Community 462 - "Q: Conversation session refactor browser QA: where do session lifecycle, menu enumeration, view data and event formatting live?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Conversation session refactor browser QA: where do session lifecycle, menu enumeration, view data and event formatting live?, Source Nodes

### Community 463 - "Q: Which canonical node decides when a scored quiz finishes early, and are there parallel pass-reachability implementations outside it?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which canonical node decides when a scored quiz finishes early, and are there parallel pass-reachability implementations outside it?, Source Nodes

### Community 464 - "Q: HintSystem resolveContext() sequenceForTarget() hintViews() GameViewData HintPanel hintTargetId(): who owns explicit target precedence and the settled hint view clears?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: HintSystem resolveContext() sequenceForTarget() hintViews() GameViewData HintPanel hintTargetId(): who owns explicit target precedence and the settled hint view clears?, Source Nodes

### Community 465 - "Q: Where do the canonical single speaker handover, conversation view enumeration, bare integer topic selection and conversation end ordering live for slice-menu-speaker?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where do the canonical single speaker handover, conversation view enumeration, bare integer topic selection and conversation end ordering live for slice-menu-speaker?, Source Nodes

### Community 466 - "Q: Where does the second-talk single-speaker handover belong and why does the C-02 talk ai fixture fail?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where does the second-talk single-speaker handover belong and why does the C-02 talk ai fixture fail?, Source Nodes

### Community 467 - "Q: Where does the second-talk single-speaker handover belong and why does the C-02 talk ai fixture fail?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where does the second-talk single-speaker handover belong and why does the C-02 talk ai fixture fail?, Source Nodes

### Community 468 - "Q: Why does the addressed-actor-already-talking regression fail and where is the single speaker handover gated?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Why does the addressed-actor-already-talking regression fail and where is the single speaker handover gated?, Source Nodes

### Community 469 - "Q: Where do the canonical single speaker handover, conversation view enumeration, bare integer topic selection and conversation end ordering live for slice-menu-speaker?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where do the canonical single speaker handover, conversation view enumeration, bare integer topic selection and conversation end ordering live for slice-menu-speaker?, Source Nodes

### Community 470 - "Q: Why is the conversation region hidden after talk ai in Intake and Demonstration rather than naming the AI?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Why is the conversation region hidden after talk ai in Intake and Demonstration rather than naming the AI?, Source Nodes

### Community 471 - "Q: Where is the authored set-actor-state effect applied and why does it clear the engine talking role for C-05?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where is the authored set-actor-state effect applied and why does it clear the engine talking role for C-05?, Source Nodes

### Community 472 - "Q: Which e2e specs type retired ask/tell commands and where is reachRelayHall defined?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which e2e specs type retired ask/tell commands and where is reachRelayHall defined?, Source Nodes

### Community 473 - "Q: Which tests and fixtures pin retired conversation behaviour and which kept files import the shared wardW7Fixes fixture before the conversation session refactor?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which tests and fixtures pin retired conversation behaviour and which kept files import the shared wardW7Fixes fixture before the conversation session refactor?, Source Nodes

### Community 474 - "Q: Which canonical owners resolve typed hint targets, room ladder selection by stuck counter, and plate frame slot aliases for W7PM-09 and W7PM-10?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which canonical owners resolve typed hint targets, room ladder selection by stuck counter, and plate frame slot aliases for W7PM-09 and W7PM-10?, Source Nodes

### Community 475 - "Q: Where are the regenerated Pattern Mill deferral copy, reward joins and Bobbin Window exit sentence verified in the running app?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where are the regenerated Pattern Mill deferral copy, reward joins and Bobbin Window exit sentence verified in the running app?, Source Nodes

### Community 476 - "Q: Pattern Mill W7 findings: ratchet ratchet use, plate put phrases, npc give show item loss, section lights, weft hint ladder, give word order, score grammar"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Pattern Mill W7 findings: ratchet ratchet use, plate put phrases, npc give show item loss, section lights, weft hint ladder, give word order, score grammar, Source Nodes

### Community 477 - "Q: putInteraction() transferItem() useHandler() examineHandler() sceneryInRoom() HintSystem explicitHint() formatEvent() resolveGameCommand() ParseResult ScoreTracker GiveShowMatch"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: putInteraction() transferItem() useHandler() examineHandler() sceneryInRoom() HintSystem explicitHint() formatEvent() resolveGameCommand() ParseResult ScoreTracker GiveShowMatch, Source Nodes

### Community 478 - "Q: Which E2E file and driver own the full authored win, and where is the suite declaration?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which E2E file and driver own the full authored win, and where is the suite declaration?, Source Nodes

### Community 479 - "Q: Which code seams and authored hint IDs decide Weft Counter ladder selection, else plate slot wording and Warp Walk section lights?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which code seams and authored hint IDs decide Weft Counter ladder selection, else plate slot wording and Warp Walk section lights?, Source Nodes

### Community 481 - "Q: Can a seeded else plate save leave the plate in both the player inventory and room-colour-court?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Can a seeded else plate save leave the plate in both the player inventory and room-colour-court?, Source Nodes

### Community 482 - "Q: Where are the conversation session lifecycle, activeTopicsFor menu selection, Game.getViewData conversation source, endQuiz session close and the npc content special keyword gate implemented?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where are the conversation session lifecycle, activeTopicsFor menu selection, Game.getViewData conversation source, endQuiz session close and the npc content special keyword gate implemented?, Source Nodes

### Community 483 - "Q: Why does the TN-08 chrome test see an empty panel, and which canonical owner supplies the conversation view name?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Why does the TN-08 chrome test see an empty panel, and which canonical owner supplies the conversation view name?, Source Nodes

### Community 484 - "Q: seedConversation conversationOf sessionState sessionGame"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: seedConversation conversationOf sessionState sessionGame, Source Nodes

### Community 485 - "Q: Review finding 1: should quizView keep the empty prompt branch for a quiz with no current question?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Review finding 1: should quizView keep the empty prompt branch for a quiz with no current question?, Source Nodes

### Community 486 - "Q: Cleanup: where are quizView, the bare integer comment and the catch-all comment owned?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Cleanup: where are quizView, the bare integer comment and the catch-all comment owned?, Source Nodes

### Community 487 - "Q: Where is the content:verify npm script chain configured and what nodes own it?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where is the content:verify npm script chain configured and what nodes own it?, Source Nodes

### Community 488 - "Q: Where is the Direction union defined and which nodes own the content:verify Prettier gate?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where is the Direction union defined and which nodes own the content:verify Prettier gate?, Source Nodes

### Community 489 - "Q: Where are the canonical nodes for authored conversation topic completion, flag-changed and topic-completed events, menu prompt labels and the E-02 Priya success-signalling pins?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where are the canonical nodes for authored conversation topic completion, flag-changed and topic-completed events, menu prompt labels and the E-02 Priya success-signalling pins?, Source Nodes

### Community 490 - "ConversationMenuSelection.test.ts"
Cohesion: 0.47
Nodes (4): NODE_ID, node(), menuBundle(), namedTopic()

### Community 491 - "CommandTable.ts"
Cohesion: 0.19
Nodes (12): aliasSuffix(), COMMAND_TABLE, commandLine(), CommandSpec, detailSuffix(), DIRECTIONS, DirectionSpec, GROUP_ORDER (+4 more)

### Community 492 - "Q: Why does the out of range menu message now say 1 to 5 after node standing enumeration landed?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Why does the out of range menu message now say 1 to 5 after node standing enumeration landed?, Source Nodes

### Community 493 - "Q: hintViews() .getViewData() GameViewData HintPanel resolveContext() sequenceForTarget() hintTargetId() HintSystem explicitHint() quizEnded() puzzleSolved() quizView(): who owns the hint view clear and target completion filter?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: hintViews() .getViewData() GameViewData HintPanel resolveContext() sequenceForTarget() hintTargetId() HintSystem explicitHint() quizEnded() puzzleSolved() quizView(): who owns the hint view clear and target completion filter?, Source Nodes

### Community 494 - "Q: Where are the targeted bell-wire use reply, the unlock scenery target display name and the exact-noun scenery examine resolution owned?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Where are the targeted bell-wire use reply, the unlock scenery target display name and the exact-noun scenery examine resolution owned?, Source Nodes

### Community 495 - "Q: Dead-code cleanup verification after conversation refactor and ward special match migration: are AskTellMatch/isAskTellMatch, findDeclaredObjectPhrase, retiredKeywordFindings, the talking role or any zero-reference export genuinely unreachable?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Dead-code cleanup verification after conversation refactor and ward special match migration: are AskTellMatch/isAskTellMatch, findDeclaredObjectPhrase, retiredKeywordFindings, the talking role or any zero-reference export genuinely unreachable?, Source Nodes

### Community 496 - "Q: Preexisting menu index: which nodes enumerate the printed conversation options versus the typed topic index?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Preexisting menu index: which nodes enumerate the printed conversation options versus the typed topic index?, Source Nodes

### Community 497 - "Q: Which canonical nodes own the authored hint auto-offer threshold and the stuck-turn crossing tests after the Relay Tower threshold change?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which canonical nodes own the authored hint auto-offer threshold and the stuck-turn crossing tests after the Relay Tower threshold change?, Source Nodes

### Community 498 - "DialogueSystem.ts"
Cohesion: 0.21
Nodes (19): endQuiz(), resetQuiz(), ConversationSession, createSession(), endConversation(), expireNode(), startConversation(), conversationOf() (+11 more)

### Community 499 - "Q: Does the out-of-range conversation menu message diverge when a gated line is printed?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Does the out-of-range conversation menu message diverge when a gated line is printed?, Source Nodes

### Community 500 - "Q: Which canonical node owns addressed-actor name resolution for talk-to the engineer versus talk-to engineer in the Relay Switch Gallery?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which canonical node owns addressed-actor name resolution for talk-to the engineer versus talk-to engineer in the Relay Switch Gallery?, Source Nodes

### Community 501 - "Q: Which canonical nodes own repeated completed use and second take feedback so stale success text is not replayed?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which canonical nodes own repeated completed use and second take feedback so stale success text is not replayed?, Source Nodes

### Community 502 - "Q: OutputLog SaveControls GameEvent GameViewData GameWindow TitleScreen ScorePanel SaveManager RoomSummary .importSave() .clear() .openImport() — who owns import transcript clearing and the single Game imported. notice for I-01?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: OutputLog SaveControls GameEvent GameViewData GameWindow TitleScreen ScorePanel SaveManager RoomSummary .importSave() .clear() .openImport() — who owns import transcript clearing and the single Game imported. notice for I-01?, Source Nodes

### Community 503 - "Q: Does isTargetComplete() in hintViews() hide unrelated ladders that share a spec topic when one quiz passes?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Does isTargetComplete() in hintViews() hide unrelated ladders that share a spec topic when one quiz passes?, Source Nodes

### Community 504 - "Q: Why did the printed Warp Dresser number appear to select the wrong topic before the prompt relabelling?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Why did the printed Warp Dresser number appear to select the wrong topic before the prompt relabelling?, Source Nodes

### Community 505 - "PuzzleSystem.ts"
Cohesion: 0.23
Nodes (10): hasRequiredRoomEvidence(), FiredThisTurn, hasAlreadyFired(), isPossessionInsufficient(), isPossessionOnly(), markFired(), reactionFor(), shouldSkip() (+2 more)

### Community 506 - "engine-issue-30-passmark.test.ts"
Cohesion: 0.27
Nodes (7): ROOM_HEADING, roomEntryLines(), formatEvent(), topicLabel(), transcript(), authoredQuiz(), firstQuestion()

### Community 507 - "DuckPanel.test.ts"
Cohesion: 0.20
Nodes (10): flagEvents(), collectedFlag(), ducksLine(), DuckViewData, duckViewData(), makeDuckGame(), START_ROOM_ID, LOCAL_START_ROOM_ID (+2 more)

### Community 509 - "eslint.config.js"
Cohesion: 0.18
Nodes (10): @eslint/js@^10.0.1, eslint-plugin-sonarjs@^4.2.2, eslint-plugin-unicorn@^80.0.0, globals@^17.14.0, typescript-eslint@^8.74.0, @eslint/js, eslint-plugin-sonarjs, eslint-plugin-unicorn (+2 more)

### Community 510 - "messageTexts"
Cohesion: 0.29
Nodes (6): messageTexts(), authoredSlotPhrase(), expectSeated(), ownersOf(), plateFixture(), progress()

### Community 511 - "Assistance Ward — W7 revision progress"
Cohesion: 0.29
Nodes (6): Assistance Ward — W7 revision progress, Commit and push, Finding disposition, Open questions, To resume (in order), What happened

### Community 512 - "displayNames.ts"
Cohesion: 0.48
Nodes (6): displayNameOf(), isBlockCapitals(), LEADING_ARTICLES, properCase(), withArticle(), announceHandover()

### Community 513 - "PuzzleItemProtection.ts"
Cohesion: 0.47
Nodes (5): interactionFlagsForItem(), isItemRequiredByUnsolvedPuzzle(), PROTECTED_ITEM_REFUSAL, requiredFlags(), conversationTransfer()

### Community 514 - "CalibrationReplyMarkdown.test.ts"
Cohesion: 0.20
Nodes (6): installFakeDocument(), fakeNode(), loadRenderer(), renderedElements(), Renderer, tree()

### Community 515 - "Q: Which canonical node owns leading-article stripping for the addressed-actor command seam and how is it reused without a second resolver?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which canonical node owns leading-article stripping for the addressed-actor command seam and how is it reused without a second resolver?, Source Nodes

### Community 516 - "Q: Which canonical owners handle repeated completed uses and second takes without replaying stale success text or moving state?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Which canonical owners handle repeated completed uses and second takes without replaying stale success text or moving state?, Source Nodes

### Community 517 - "Q: QuizPanel HintPanel quiz-ended getViewData() hintViews() PassMarkQuizView QuizView.remainingWrong GameViewData"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: QuizPanel HintPanel quiz-ended getViewData() hintViews() PassMarkQuizView QuizView.remainingWrong GameViewData, Source Nodes

### Community 518 - "Q: preexisting-menu-index: why does the number printed beside the dressing order line not select the dressing order teaching at the Warp Dresser?"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: preexisting-menu-index: why does the number printed beside the dressing order line not select the dressing order teaching at the Warp Dresser?, Source Nodes

### Community 519 - "Q: QuizPanel HintPanel getViewData() hintViews() GameViewData PassMarkQuizView SaveControls TitleScreen quizEnded() evaluateAnswer() endQuiz"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: QuizPanel HintPanel getViewData() hintViews() GameViewData PassMarkQuizView SaveControls TitleScreen quizEnded() evaluateAnswer() endQuiz(), Source Nodes

### Community 520 - "Q: SuccessSignalling.test.ts completingPriyaTurn() priyaSetup() authoredReply() conversationTopics topic-completed EffectApplier activeTopicsFor() — where are the Priya reason/confirmation pins and what emits topic-completed"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: SuccessSignalling.test.ts completingPriyaTurn() priyaSetup() authoredReply() conversationTopics topic-completed EffectApplier activeTopicsFor() — where are the Priya reason/confirmation pins and what emits topic-completed, Source Nodes

## Knowledge Gaps
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Work-memory lessons

**Preferred sources** — corroborated by past sessions; start here.
- `ContentBundle` (11× useful, score=9.712172961)
- `transferItem()` (10× useful, score=9.016205738)
- `resolveGameCommand()` (10× useful, score=9.001624638)
- `EffectApplier` (10× useful, score=8.644721633)
- `COMMAND_TABLE` (8× useful, score=7.083177831)
- `ConversationPanel` (7× useful, score=6.553652359)
- `AUTHORING_KEYS` (7× useful, score=6.513219467)
- `COLLECTION_KEYS` (7× useful, score=6.513219467)
- `.renderBatch()` (7× useful, score=6.314213139)
- `helpText()` (7× useful, score=6.247687741)

**Known dead ends** — questions that led nowhere; don't re-derive.
- "Find a document heading node named Room entry text"
- "How to override the Playwright baseURL in a scratchpad config?" -> `playwright.config.ts`, `baseURL`
- "graphify section '6.1' — which document owns the event to view mapping?"
- "Can the Playwright MCP browser drive the app in this session?" -> `playwright.config.ts`, `helpers.ts`
- "Can the Playwright MCP browser tools drive the app in this engine-issue-28 session?" -> `playwright.config.ts`, `helpers.ts`
- "Can the Playwright MCP browser tools drive the app in this browser-tester session?" -> `playwright.config.ts,helpers.ts`
- "Can the Playwright MCP browser drive the app in this engine-issue-16 session?" -> `playwright.config.ts`, `SaveControls`, `OutputLog`
- "Why do 11 unrelated e2e tests fail on the port-5224 run?" -> `engine-issue-9-quick-answers.spec.ts,engine-issue-11.spec.ts,engine-issue-25.spec.ts,QuizPanel,ScorePanel,helpers.ts`
- "Which coverage-graph nodes document the tutorial-complete gate for hub east/north?"
- "Why cannot the ten turns-since hint ladders unlock through ordinary browser commands on the clean win?" -> `src_core_puzzles_puzzlesystem_advancecounters,HintSystem,PuzzleSystem`
- "Can the coverage graph supply the round-2 dial blocked string, the saving keyword and the state-true hub/Interface prose?" -> `Room: The Interface (room_entry_interface)`, `GameStateDto`
- "Do style.css, .output-log and .table-scroll exist as labels in graphify-out/graph.json for MD-CSS browser QA?"
- "Does the coverage graph (docs/graphify-out/graph.json) describe the Markdown transcript CSS requirements in spec sections 8 and 10.12?"
- "pinnedToLatest node in graphify-out/graph.json" -> `OutputLog`, `.scrollToLatest()`, `.isAtLatest()`
- "Do C-05, E-02 and E-04 slot tests conflict with canonical validation and save semantics?" -> `Game,loadSlot,saveSlot,validate,MetaAction,SaveManager`
- "Can the pre-existing Vite dev server on port 5173 be used for terminal-theme browser exploration in this worktree?" -> `GameWindow`, `ThemeToggle`
- "Where is the Husky pre-commit PLAYTEST cleanup and staged lint helper owned?" -> `PLAYTEST-arrival-hall.md`, `eslint.config.js`, `scripts`
- "seedConversation conversationOf sessionState sessionGame" -> ``

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `GameEvent` to `CalibrationReplyMarkdown.test.ts`, `parser.ts`, `UnlockTargetNudge.test.ts`, `slotGame.ts`, `validateContent.ts`, `npcs.ts`, `ducks.ts`, `transportNames.ts`, `parsedCard`, `ui.ts`, `zone1.ts`, `GameState.ts`, `contentToolchain.ts`, `content.ts`, `authored.ts`, `persistence.ts`, `TransportNamesAuthoring.test.ts`, `ScoreTracker.ts`, `SuccessSignalling.test.ts`, `ItemUseProducers.test.ts`, `AuthoringKeyCoverage.test.ts`, `HintFlow.test.ts`, `ConversationView.test.ts`, `GameViewData.ts`, `ImportTranscript.test.ts`, `npcRetiredKeywords.ts`, `wardW7Infrastructure.ts`, `ContentBundle.ts`, `authoredBundle`, `mechanics.ts`, `conversationSession.ts`, `devDependencies`, `NpcGates.test.ts`, `authoredGame`, `QuizOptionNormalisation.test.ts`, `ContentBundle.ts`, `LoadConfirmation.test.ts`, `content-generated.spec.ts`, `Favicon.test.ts`, `package.json`, `ConditionalUseSeam.test.ts`, `ConversationMenuSelection.test.ts`, `markdownRendering.test.ts`, `engine-issue-30-passmark.test.ts`, `DuckPanel.test.ts`, `RecordingGame`, `messageTexts`?**
  _High betweenness centrality (0.084) - this node is a cross-community bridge._
- **Are the 9 inferred relationships involving `ContentBundle` (e.g. with `11. Win check owner` and `2. Boot, title screen and session start`) actually correct?**
  _`ContentBundle` has 9 INFERRED edges - model-reasoned connections that need verification._
- **Should `engine-issue-16-saveconfirm.spec.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08973172987974098 - nodes in this community are weakly interconnected._
- **Why does `ContentBundle` connect `Game` to `parser.ts`, `UnlockTargetNudge.test.ts`, `validateContent.ts`, `ScoreTracker`, `content/index.ts`, `ContentBundle`, `npcs.ts`, `ducks.ts`, `transportNames.ts`, `GameEvent`, `ui.ts`, `commandResolution.ts`, `GameState.ts`, `content.ts`, `SaveManager.ts`, `authored.ts`, `persistence.ts`, `TransportNamesAuthoring.test.ts`, `adapt.ts`, `activeTopicsFor`, `ScoreTracker.ts`, `SuccessSignalling.test.ts`, `Content toolchain`, `HintFlow.test.ts`, `ConversationView.test.ts`, `GameViewData.ts`, `EffectApplier.ts`, `wardW7Infrastructure.ts`, `ContentBundle.ts`, `authoredBundle`, `HintSystem.ts`, `mechanics.ts`, `conversationSession.ts`, `QuizOptionNormalisation.test.ts`, `ContentBundle.ts`, `PuzzleSystem.ts`, `engine-issue-30-passmark.test.ts`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._
- **Are the 5 inferred relationships involving `GameEvent` (e.g. with `1. Purpose and authority` and `6. Canonical event union and rendering`) actually correct?**
  _`GameEvent` has 5 INFERRED edges - model-reasoned connections that need verification._
- **Should `GameViewData` be split into smaller, more focused modules?**
  _Cohesion score 0.12063492063492064 - nodes in this community are weakly interconnected._
- **Why does `GameEvent` connect `GameEvent` to `GameViewData`, `TopicResponse.ts`, `parser.ts`, `slotGame.ts`, `ScoreTracker`, `ContentBundle`, `npcs.ts`, `ducks.ts`, `transportNames.ts`, `GameStateDto`, `ui.ts`, `GameState.ts`, `Game`, `Core`, `authored.ts`, `persistence.ts`, `ScoreTracker.ts`, `SuccessSignalling.test.ts`, `ItemUseProducers.test.ts`, `HintFlow.test.ts`, `ConversationView.test.ts`, `GameViewData.ts`, `ImportTranscript.test.ts`, `EffectApplier.ts`, `authoredBundle`, `HintSystem.ts`, `mechanics.ts`, `conversationSession.ts`, `HintSystem.ts`, `.constructor`, `authoredGame`, `LoadConfirmation.test.ts`, `ContentBundle.ts`, `ConditionalUseSeam.test.ts`, `DialogueSystem.ts`, `PuzzleSystem.ts`, `engine-issue-30-passmark.test.ts`, `RecordingGame`, `messageTexts`?**
  _High betweenness centrality (0.013) - this node is a cross-community bridge._