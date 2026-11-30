# Playtest: arrival hall (W7 content review)

Purpose: content playability and effectiveness review
Focus: entry-interface arrival hall

W7 content playtest for the accepted arrival hall prose and voice revision.
Date: 30 November 2026.
This report replaces an earlier run made against a stale server on port 5173. All evidence below comes from a fresh run against the regenerated worktree content.

## Server used

- Directory: `/home/developer/.local/share/opencode/worktree/c327e3/arrival-standards`
- URL: `http://127.0.0.1:5180/CompSciQuest/`
- Port: 5180
- Start command: `npm run dev -- --host 127.0.0.1 --port 5180 --strictPort --base /CompSciQuest/`

Port 5173 was not used. The served bundle was confirmed as the regenerated content by the room prose and dialogue observed on screen, for example "The verdict is attention not satisfied.", "One paper finger taps the mark beside your name." and "What a pleasure to meet you. You're exactly the pupil I hoped for."

The app was played through Playwright MCP tools only. `docs/content/difficulty-and-fairness.md` was read in full before play. No walkthrough or content card was opened during play. No card, code or documentation file was edited.

## Scope

Play ran from New Game through beats A, B and B2 and stopped immediately after the first east exit into `room-network-hub`. No other room was entered. Save, load, download, import, quizzes, puzzles, hints, hazards and scored gates were not exercised because they are outside this focus.

Screenshots are in `playtest-arrival-hall/`:
`playtest-arrival-hall-01.png` boot and arrival prose,
`playtest-arrival-hall-02.png` verdict reply,
`playtest-arrival-hall-03.png` fatal question,
`playtest-arrival-hall-04.png` game over,
`playtest-arrival-hall-05.png` restart state.

## Outcome of the original findings

- Original finding 1, boot preamble naming the Assistance Ward: confirmed again on this build.
- Original finding 2, missing verdict greeting: withdrawn. The warm greeting and the flattering hook are present.
- Original finding 3, promised phrasings returning unrelated replies: withdrawn in part. The accepted prose is present and `verdict`, `why here` and `failure` work. Four listed phrasings still reach other topics, so the reachability part is retained below.
- Original finding 4, fatal question reachable only by one exact phrase: withdrawn in part. The question now uses the accepted prose and `recycling bin` works. The two alternative phrasings still reach other topics, so that part is retained below.
- Original finding 5, yes branch praise: withdrawn. Real praise is now present and the deferred reward no longer reads as a stub.
- Original finding 6, uncleared transcript after restart: confirmed again on this build.
- New finding 7: the fatal reply no longer offers an in voice recovery cue.

## Play transcript in encounter order

Step 1. Title screen at port 5180.
Observed verbatim: "The register marks your attention not satisfied. Pass the Assistance Ward orientation and the mark can be cleared." and "Use plain commands: look, examine, take and a direction such as east. Ask someone about what you can see, or type help for the full list." Continue was disabled. New Game was available.

Step 2. Click New Game. Arrival room boot.
Observed verbatim: "The register lies open, a mark beside your name. The AI reads the mark aloud in a flat voice. It has read that mark many times before. The verdict is attention not satisfied. The classroom folds along its grid lines. The ceiling becomes a row of tiny switches. You stand among humming cable. The AI waits. It is made from the attendance record. Your name is written at the top of the record, and the verdict sits underneath. One paper finger taps the mark beside your name. An east route glows." Then "Exits: east". The first mention of The AI was bold containing italic. The words east route were in italics. Side panel showed Score: 0, Lives: 3, The Machine — The Arrival. Screenshot 01.

Step 3. Typed `ask ai about verdict`.
Observed verbatim: "What a pleasure to meet you. You're exactly the pupil I hoped for. I can see you haven't been paying attention in computer science, and your teacher asked me to help you get the perfect score. Demonstrate mastery of the whole of Unit 1 and you can go." Then a fenced readout: "ATTENDANCE: NOT SATISFIED MASTERY: 0 / UNIT 1 ENTRY: STANDS". Then "(You could ask me anything.)". Screenshot 02.

Step 4. Typed `ask ai about mastery`.
Observed verbatim: "Computer science hasn't had your full attention, and helping you get top marks is what your teacher told me to do. Mastery of the whole of Unit 1 is how you get out." No greeting, readout or catch all prompt.

Step 5. Typed `ask ai about why here`.
Observed verbatim: "You've been pulled into the machine's world, and you stay until you've shown me you understand every topic in Unit 1. I noticed you haven't been paying attention in computer science, and your teacher wants full marks for you, so here I am. Ask me about failure if you'd like to delve into that. Follow the east route to the Network Hub, then go south to the Assistance Ward. I'll be there to help, of course." Then "(You could ask me anything.)".

Step 6. Typed `ask ai about attendance`.
Observed verbatim: "The east route leads to the Network Hub, and from there you go south to the Assistance Ward. I've every confidence in you, so do follow it."

Step 7. Typed `ask ai about failure`.
Observed verbatim: "/dev/null is a special file. Write to it and the data is gone at once. Read from it and nothing comes back. Programmers use it to silence a command that won't stop talking, and I'd be sorry to see you there." Then "(You could ask me anything.)".

Step 8. Typed `ask ai about fail`.
Observed verbatim: "A small glow has appeared beside your name. One caveat: mistakes go to /dev/null, and I'd rather you didn't end up there."

Step 9. Typed `ask ai about dev null`.
Observed verbatim: "Computer science hasn't had your full attention, and helping you get top marks is what your teacher told me to do. Mastery of the whole of Unit 1 is how you get out."

Step 10. Typed `ask ai about recycling bin`.
Observed verbatim: "To be honest, the thing nobody tells you is that there's no recycling bin. Self respecting computer scientists use Linux, so there's nothing to throw away. Everything wrong ends up in /dev/null, and I'd be politely disappointed to send you there. Are you one of them?" Then "(You could ask ai yes or ask ai no.)". Screenshot 03.

Step 11. Typed `ask ai yes`.
Observed verbatim: "Oh, brilliant. I'm so pleased. You're a proper credit to your teacher. Consider a gold star owed to you. Shall we begin?" Then "(You could ask me anything.)".

Step 12. Typed `ask ai about recycling`.
Observed verbatim: "The east route leads to the Network Hub, and from there you go south to the Assistance Ward. I've every confidence in you, so do follow it."

Step 13. Typed `ask ai about waste bin`.
Observed verbatim: "A small glow has appeared beside your name. One caveat: mistakes go to /dev/null, and I'd rather you didn't end up there."

Step 14. Typed `restart`.
Observed: a new The Arrival Bay heading with the full room prose, Lives 3 and Score 0 in the panel. All earlier commands and replies remained in the log above it.

Step 15. Typed `ask ai about recycling bin` again.
Observed: the same question as step 10, with the same yes and no prompt.

Step 16. Typed `ask ai no`.
Observed verbatim: "Oh, lovely. Into /dev/null you go. You're part of the empty void now. Nothing written, nothing read, and nobody will ever see or hear from you again." Then "(There is nothing further to ask here.)", "Lives: 0." and "Game over — lives exhausted. Final score: 0." Side panel showed Lives: 0. Manual and auto slots remained empty. Screenshot 04.

Step 17. Typed `restart` after game over.
Observed: a new The Arrival Bay heading with full room prose, Lives 3, Score 0. The old log, including "Lives: 0." and "Game over — lives exhausted. Final score: 0.", stayed visible above the fresh arrival. No restart acknowledgement was printed. Screenshot 05.

Step 18. Typed `east`.
Observed: a new heading The Network Hub with hub prose and "Exits: west, east, north, south". The exit was ungated and honoured the direction promised by the room prose. This was the boundary of the focus.

Step 19. Typed `ask ai about why here` in the hub.
Observed verbatim: "Computer science hasn't had your full attention, and helping you get top marks is what your teacher told me to do. Mastery of the whole of Unit 1 is how you get out." The arrival only topic was unavailable.

Step 20. Typed `ask ai about failure` in the hub.
Observed verbatim: "The east route leads to the Network Hub, and from there you go south to the Assistance Ward. I've every confidence in you, so do follow it." The arrival only topic was unavailable. Testing stopped here.

## Confirmed expected outcomes

| Claim | Observed result |
| --- | --- |
| World boot starts in the arrival room | Step 2 showed The Arrival Bay with Lives 3 and Score 0. |
| Register open with a mark and flat verdict | Step 2, "The register lies open, a mark beside your name" and "The verdict is attention not satisfied." |
| Folding classroom, switches and cable bay | Step 2, "The classroom folds along its grid lines. The ceiling becomes a row of tiny switches. You stand among humming cable." |
| Addressable AI present, first mention styled | Step 2, first mention of The AI was bold with italic, and the AI speaks when asked. |
| Italic exit and plain exit list | Step 2, "An east route glows" with east in italics, then "Exits: east". |
| Verdict topic reachable by "verdict", with warm greeting | Step 3 gave "What a pleasure to meet you. You're exactly the pupil I hoped for.", the attention premise, teacher direction, mastery route out, a fenced readout after the prose and a catch all prompt. |
| Why here topic reachable by "why here" | Step 5 gave the machine world, the Unit 1 condition, the attention premise, teacher direction, the east then south route and "I'll be there to help, of course." |
| Failure topic reachable by "failure" | Step 7 explained /dev/null as a special file, writes gone, nothing on reads, silences a command, plus the threat. No mechanic list. |
| Recycling question states the threat before asking | Step 10 placed /dev/null and "I'd be politely disappointed to send you there" before "Are you one of them?". |
| Question does not flag no as fatal | Step 10 offered "ask ai yes or ask ai no" without a warning. |
| Sticky node and yes branch with real praise | Step 11 gave "I'm so pleased. You're a proper credit to your teacher." and returned to the catch all prompt. |
| No branch and game over | Step 16 gave a warmly polite cartoon deletion, lives 0 and game over. |
| No flag, gate or score change from arrival conversation | Score stayed 0 and the exit remained ungated through steps 2 to 18. |
| East route ungated and honoured | Step 18 moved to The Network Hub on `east`. |
| Room scoped topics unavailable later | Steps 19 and 20 returned other replies in the hub. |
| Restart restores a fresh game state | Steps 14 and 17 restored the arrival room, Lives 3 and Score 0. |

## Withdrawn findings with evidence

### Withdrawn 2. Verdict greeting is present

Original claim: the verdict reply omitted the warm greeting and the flattering hook.
Fresh evidence: step 3, "What a pleasure to meet you. You're exactly the pupil I hoped for."
Decision: withdrawn. The previous observation came from the stale server. The accepted reply is warm and gently flattering, and the reader can restate it as a welcome followed by the route out. Screenshot 02.

### Withdrawn 3. Accepted prose is present for the main phrasings

Original claim: `verdict` lacked the greeting and `why here` and `failure` used stale prose.
Fresh evidence: steps 3, 5 and 7. The verdict opens with a greeting, `why here` ends with "I'll be there to help, of course." and `failure` ends with "I'd be sorry to see you there."
Decision: the prose part is withdrawn. The separate reachability part for four phrasings is retained as finding 3 below.

### Withdrawn 4. The fatal question uses the accepted prose

Original claim: the question used stale wording.
Fresh evidence: step 10, "Self respecting computer scientists use Linux" and "politely disappointed to send you there. Are you one of them?"
Decision: the prose part is withdrawn. The threat still comes before the question and the question still gives no fatal warning. The separate alias part is retained as finding 4 below.

### Withdrawn 5. Yes branch now gives real praise

Original claim: the reply offered only a deferred reward and a stub-like prompt.
Fresh evidence: step 11, "Oh, brilliant. I'm so pleased. You're a proper credit to your teacher. Consider a gold star owed to you. Shall we begin?"
Decision: withdrawn as a real issue. The deferred gold star and the open ended question remain, but with genuine praise before them they read as the AI's in character slop rather than a stub. The node exits and the catch all prompt returns. Screenshot 03.

## Findings still open, in encounter order

### 1. Boot preamble still names the Assistance Ward

- Scope: in focus
- Original finding: 1, confirmed on this build
- Severity: medium
- Command or click: click New Game, then observe the log after room boot
- Observed: "The register marks your attention not satisfied. Pass the Assistance Ward orientation and the mark can be cleared."
- Why it is a problem: the arrival room is meant to introduce the mark, the AI and the route through the AI's own words. The boot line names a later room and a task before the player has seen either. It pre empties the discovery of the east route in the room prose. The same line appears on the title screen before the game begins.
- Content detail: the player's goal is to understand why they are trapped. The information available at boot is the mark and a named but unseen place. No hint level was used. The next attempt was to read the room and ask the AI, which supplied the route through ordinary dialogue.
- Evidence: step 1 and step 2, screenshot 01.
- Route: content-editor if the line is authored, code-lead if it is a global boot string.

### 3. Four listed phrasings still reach other topics

- Scope: in focus
- Original finding: 3, retained in part after the prose was withdrawn
- Severity: medium
- Command or click: `ask ai about mastery`, `ask ai about attendance`, `ask ai about fail`, `ask ai about dev null`
- Observed:
  - `mastery`: "Computer science hasn't had your full attention, and helping you get top marks is what your teacher told me to do. Mastery of the whole of Unit 1 is how you get out."
  - `attendance`: "The east route leads to the Network Hub, and from there you go south to the Assistance Ward. I've every confidence in you, so do follow it."
  - `fail`: "A small glow has appeared beside your name. One caveat: mistakes go to /dev/null, and I'd rather you didn't end up there."
  - `dev null`: "Computer science hasn't had your full attention, and helping you get top marks is what your teacher told me to do. Mastery of the whole of Unit 1 is how you get out."
- Expected claim: mastery and verdict share the verdict topic, attendance and why here share the why here topic, and fail and dev null share the failure topic.
- Why it is a problem: the player can reach the core facts through `verdict`, `why here` and `failure`, so the game is playable. However, a learner who uses the plain words in the brief gets a different answer from one who uses the exact topic phrase. The AI itself invites the player to ask about failure in step 5, then `fail` and `dev null` miss that explanation. This is avoidable guess the phrase friction for a 14 year old. The parent has confirmed the keywords exist in the regenerated source, so this may be topic resolution rather than missing keywords. That cause was not inferred from the browser and was not investigated.
- Content detail: the player's goal is to understand the threat and the route. The information available was the AI's own invitation and the words /dev/null in its replies. No hint was used. The next attempt was to change wording, which worked for "failure" but not for the listed alternatives.
- Evidence: steps 4, 6, 8 and 9.
- Route: content-editor for topic phrasing. If the authored keywords are correct, pass to code-lead to check resolution.

### 4. The fatal question still misses its two alternative phrasings

- Scope: in focus
- Original finding: 4, retained in part after the prose was withdrawn
- Severity: medium
- Command or click: `ask ai about recycling`, `ask ai about waste bin`
- Observed:
  - `recycling`: "The east route leads to the Network Hub, and from there you go south to the Assistance Ward. I've every confidence in you, so do follow it."
  - `waste bin`: "A small glow has appeared beside your name. One caveat: mistakes go to /dev/null, and I'd rather you didn't end up there."
- Expected claim: recycling bin, recycling and waste bin all reach the recycling question.
- Why it is a problem: this is the only consequential decision in the arrival hall. The room prose does not mention a bin, so the player must think to ask about one. Two natural variants then return unrelated replies, and the player may conclude there is no such topic. The exact phrase `recycling bin` works, so the game is not blocked, but the essential choice still depends on one phrasing.
- Content detail: the player's goal is to answer the AI's question correctly. The information available is the catch all prompt and the /dev/null explanations. No hint was used. The next attempt was to try the exact two word phrase, which worked.
- Evidence: steps 10, 12 and 13, screenshot 03.
- Route: content-editor for topic phrasing. If the authored keywords are correct, pass to code-lead to check resolution.

### 6. Restart leaves the old transcript and game over banner on screen

- Scope: in focus
- Original finding: 6, confirmed on this build
- Severity: medium
- Command or click: `restart` after `ask ai no` produced game over
- Observed: a fresh The Arrival Bay heading, "Lives: 3" and "Score: 0" in the panel, while the log above still contained "> ask ai no", "Lives: 0." and "Game over — lives exhausted. Final score: 0." No restart acknowledgement was printed. The same retention was seen at step 14 before game over.
- Why it is a problem: the brief asks for a clean fresh game after restart. The player sees the game over banner still on screen and only a new room heading to show that they are alive again. This adds retry friction at the point where the design wants a quick cartoon recovery. No save slot was changed, so there is no save damage, but the screen does not explain the recovery.
- Evidence: steps 14, 16 and 17, screenshots 04 and 05.
- Route: code-lead. This is player visible UI state, not a card decision.

### 7. The fatal reply no longer offers an in voice way forward

- Scope: in focus
- Original finding: none, new on this run
- Severity: low
- Command or click: `ask ai no`
- Observed: "Oh, lovely. Into /dev/null you go. You're part of the empty void now. Nothing written, nothing read, and nobody will ever see or hear from you again." The old build added "Start again when you're ready.", which is absent here.
- Why it is a problem: the cartoon deletion still lands, but the joke now ends on permanent sounding absence with no in world suggestion of another try. A 14 year old has the Restart button in the side panel and the game over banner, so recovery is available, but the warm AI voice does not hand the player back to it. This is a small loss of tone at the failure beat rather than a blocker.
- Evidence: step 16, screenshot 04.
- Route: content-editor.

## Notes on the sticky question

After the yes branch, `ask ai about recycling bin` did not repeat the question in the earlier run. In this run the alternative phrasings were tried after yes and neither repeated it. After `restart`, the exact phrase asked the question again. This was not required by the trace and did not block the focus, but it means a player who wants to see the other branch must restart deliberately.

## Difficulty and fairness assessment

Guidance taken from `docs/content/difficulty-and-fairness.md`.

- Goal, obstacle and tools: clear. The room names the mark, the AI and the east route. The verdict and why here replies name Unit 1 mastery as the condition and the east then south route as the way forward. No note taking was needed.
- Clue discoverability: the register, mark, folding classroom, switches, cable, AI and east route are all in two short paragraphs and readable at one sitting. The /dev/null clue is given twice before the fatal question and the second time in the question itself. The alternative phrasings in findings 3 and 4 are the exception.
- Puzzle fairness: not applicable. The arrival hall has no gated exit, puzzle or N6 clue pair. The east exit is ungated and the prose matches the engine.
- Hint usefulness: not applicable. No hint ladder is present or needed in this focus.
- Combat readability: not applicable. There is no quiz or combat here.
- Failure fairness: the threat is stated before the question, the question does not mark no as fatal, and the reply reads as a cartoon deletion. Lives went from 3 to 0 as the trace expects. No save slot or score was damaged. The transcript issue in finding 6 and the missing cue in finding 7 are the only sources of extra friction.
- Retry friction: low in mechanics, since `restart` restores Lives 3 and Score 0 in one command. Moderate in presentation, since the old transcript stays visible. After failure a player can say what to try next, namely restart and answer yes, and can do it.
- Time to first meaningful insight: immediate on room boot. The AI and the east route are named in the first paragraph.
- Repeated actions with no new information: six synonym attempts in steps 4, 6, 8, 9, 12 and 13 returned replies already seen or irrelevant to the question asked. Each was a reasonable first player phrasing. This friction remains after the prose fix.
- Hint level used: none.
- Failed attempts and changed next attempt: the alias misses led to other wordings; the fatal answer led to restart.
- Abandonment point: none.
- Challenge for a 14 year old: appropriate. The ideas of an attendance mark, a machine world and a special file that discards data are within reach. The only avoidable difficulty is wording, not subject matter.
- Voice: the arrival hall now reads warmly and consistently. The verdict greeting, the flattering hook, "I'll be there to help, of course." and the yes praise all support the pinned friendly voice. Menace sits inside helpful sentences. The room prose stays flat as the trace expects. The approved slop vocabulary is confined to AI dialogue. No engine, parser or save vocabulary appeared in AI replies. The only score wording was the game over banner and side panel, which are interface rather than prose.

## Out of scope observations

These were noticed while playing and were not investigated further.

- The first hub screen showed bold port label and patch-bay legend, italic exits and a gated east and north route. This belongs to the network hub, not the arrival hall.
- The redundant "Type help to see available commands." line seen on the stale server title screen is no longer present on this build. Recorded as resolved and not investigated.
- The game over banner used "Final score: 0" while the arrival hall owns no score. This is interface text and was recorded only as part of finding 6 context.

## Priority list from the player's point of view

1. Clear the old transcript on restart so a fresh game looks fresh. Finding 6, code-lead.
2. Make the listed plain phrasings reach their topics, especially recycling and waste bin, so the fatal question does not depend on one phrase. Findings 3 and 4, content-editor, with code-lead if resolution is at fault.
3. Restore a small in voice invitation to try again after the cartoon deletion. Finding 7, content-editor.
4. Remove or reframe the boot preamble that names the Assistance Ward before the player reaches it. Finding 1, content-editor or code-lead depending on where the line is authored.
