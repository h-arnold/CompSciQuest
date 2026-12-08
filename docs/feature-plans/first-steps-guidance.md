# First-steps guidance and command reference

A pupil arriving for the first time has to infer what to do from a story
paragraph, a generated exit line and a numbered menu. Children observed playing
the game did not know which command to type first, or that the menu was the way
to talk to anyone. The tutorial explains the game after the pupil has already
found it.

The goal is that every step of the first interactions, and of the Assistance
Ward, is spelled out on screen without the pupil having to enter a command to
discover it. Narrative depth gives way to that where the two compete.

## Principles

- The player sees the next step before needing it.
- One step per line.
- Commands are shown exactly as the parser accepts them.
- Guidance stays in the world's voice and adds no new mechanic.
- A guidance surface is truthful: it never offers a command the current state
  cannot accept.
- One owner per fact. The room block, the menu chrome, the command reference
  and `help` do not repeat each other.

## Content: room guidance blocks

### Style contract

- The block is the last element of the room description.
- The block is a Markdown bullet list. Consecutive plain lines collapse into one
  paragraph through the transcript renderer, so a list is the only reliable way
  to keep one step per line.
- Each bullet is one step.
- The first step begins `Type`. A later step in the same sequence begins
  `Then type`. An independent alternative begins `Type`.
- Every command is inline code, exactly as the parser accepts it.
- When the next act is a menu pick, the bullet names the menu line by its label.
- No heading and no out-of-character label such as `What to do`.
- The block names the commands for the current round only, never the whole game.

### Pinned samples

`room-arrival` (`docs/content/entry-interface/rooms.yaml`):

> You land on a floor that hums. The **attendance record** lies open on a
> lectern of coiled wire, a **mark** beside your name, and
> ${npc:npc-the-ai} reads it aloud in a flat voice. It has read that mark many
> times before. One paper finger taps the mark. It has a great deal to explain.
>
> - Type `talk-to ai` to speak to the AI and find out why you're here.
> - Type `south` to start the tutorial.

`room-assistance-intake` (`docs/content/assistance-ward/rooms.yaml`):

> ${npc:npc-the-ai} holds a clipboard, a stamp already inked. ${npc:npc-nia}
> keeps her pencil above the chipped corner of the
> ${item:item-assistance-observation-card}. A brass
> ${item:item-assistance-tally-token} sits in a tray beside a laminated notice,
> and nine waiting chairs face the counter. The radiator ticks. The notice
> reads INDEPENDENCE CLINIC. NO ASSISTANCE BEYOND THIS POINT.
>
> 'There you are,' says the AI. 'Four pupils asked me to do their work, and now
> they cannot do it without me. The ones I could not save went to `/dev/null`,
> the machine's bin. The ward exists to find out whether that can be undone.'
>
> - Type `talk-to ai` and choose the first line from its menu.
> - Type `look`.
> - Type `examine observation card`.
> - Type `talk-to Nia` and choose the observation card line.

The other two ward rooms carry one starter bullet each:

| Room                            | Bullet                                                    |
| ------------------------------- | --------------------------------------------------------- |
| `room-assistance-demonstration` | Type `talk-to ai` and choose "What is the bench lesson?". |
| `room-assistance-records`       | Type `talk-to Priya` and choose the audit card line.      |

### Prose trim

| Room                            | Target                                                                 | Keeps                                                           |
| ------------------------------- | ---------------------------------------------------------------------- | --------------------------------------------------------------- |
| `room-arrival`                  | One scene paragraph of about 60 words, then the block                  | The attendance record, the mark and the AI's presence           |
| `room-assistance-intake`        | One scene paragraph and one AI speech, about 110 words, then the block | The cause, the `/dev/null` aside and every first-mention marker |
| `room-assistance-demonstration` | About 100 words, then the block                                        | Mateo, Kofi, the AI and the practice fixtures                   |
| `room-assistance-records`       | About 100 words, then the block                                        | Priya, the audit card, the recovery board and the dial          |

The intake loses the `Nesaf` gloss and the wider speech. Record in the card's
`authoring:` note why a shorter passage serves the scene, as N8 requires for a
passage below the usual range.

### What must survive the trim

- The N11 signpost: what is wrong in the place and why it matters.
- A first-mention marker for every interactable, in a physical clause.
- The ward's tutorial cue.
- The `/dev/null` aside, stated once.
- The AI's own voice.

### Dialogue

- A lesson response ends on the next exact command. Where there are several
  steps, the commands are a bullet list at the end of the response.
- Do not add command lists to topics outside the ward's tutorial exception
  scope. A default points at the authorised menu line instead.
- Every prompt stays authored. The numbered menu label is derived from it, so a
  prompt is never deleted to remove a transcript line.
- Keep one takeaway per reply (A4). A command list is the takeaway, not a
  second topic.

Pinned sample, the AI's first ward line:

> The AI lays its pointer on the clipboard. 'This is the Assistance Ward. Four
> records, one audit and one dial complete it. Start with OBSERVE.'
>
> - Type `look`.
> - Then type `examine observation card`.
> - Then type `talk-to Nia` and choose the observation card line.

## UI: menu chrome

`ConversationPanel` (`src/ui/ConversationPanel.ts`) gains one hint paragraph
after the numbered options, inside the panel and outside the list.

When the command reference panel ships, the chrome carries one line and the
panel carries the rest:

```text
Type a number and press Enter, or click a line.
```

Until the panel ships, the chrome carries all three:

```text
Type a number and press Enter, or click a line.
Type `bye` to end the conversation.
Type `look` to see the room again.
```

Rules:

- Hidden when no conversation is open. The panel itself is hidden then.
- Hidden while a quiz is active, because the menu is suppressed and a bare
  number is then an answer.
- Plain UI text, not game prose. `bye` and `look` are `<code>` elements built by
  the UI, not Markdown from content.
- No live region. The hint does not announce on every menu change.

## UI: bracketed prompt

`topic-suggested` is emitted when a topic is selected, carrying that topic's
prompt. `OutputLog` currently renders it as the parenthesised line directly
above the menu. The menu label is derived separately from `activeTopicsFor`, so
the transcript line is not needed for the menu to work.

Decision: stop rendering `topic-suggested` in the transcript.

- `src/ui/formatEvent.ts` returns no line for the event.
- `src/application/Game.ts` keeps observing it for `conversationPrompt`
  bookkeeping.
- `ConversationView.prompt` stays in the view data for metadata.
- The prompt stays authored and required (T6).
- Update the tests that pin the line.
- Documentation changes: `application-and-ui.md` §6.1 and §7.2, and `npcs.md`
  T6 and §4, where the prompt is described as the transcript suggestion as well
  as the menu label. That is a rule change owned by the user and written by the
  `docs` agent.

Consequence to record: the transcript no longer shows the question an answer
belongs to. The accepted trade is a cleaner screen for a first-time player. A
later option, if re-reading proves hard, is to render the selected prompt before
the response as the player's line rather than as a suggestion above the menu.

## UI: command reference

### Placement

- A new `CommandReferencePanel` (`src/ui/CommandReferencePanel.ts`) sits in the
  `aside` below `ScorePanel` on the Game tab (`application-and-ui.md` §7.1).
- Hidden on the Help tab, which hides the whole aside.
- Hidden on the Saves tab, which shows the save controls instead.
- On a narrow viewport the workspace stacks and the aside falls below the game.
  The reference must stay visible without scrolling past the transcript. The
  implementation either moves it under the terminal at that width or keeps a
  compact strip there. This is a requirement, not an open choice.

### Data

The panel is display only. It reads a new optional `commandReference` field on
`GameViewData`, built by `Game.getViewData()` from current state, never from the
event stream.

```ts
export interface CommandReferenceEntry {
  readonly command: string;
  readonly description: string;
}

export interface CommandReferenceGroup {
  readonly heading: string;
  readonly entries: readonly CommandReferenceEntry[];
}
```

Entries are target-specific. A bare verb is never offered.

| Context        | Entries                                                                                                                    |
| -------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Conversation   | `1-<n>` select a line, `bye` end the conversation, `look` see the room                                                     |
| Room           | `look`, `inventory`, `help`                                                                                                |
| Visible actor  | `talk-to <name>`                                                                                                           |
| Visible item   | `examine <name>`, plus `take <name>` when portable, `open`/`close <name>` when openable, `use <name>` when it has use text |
| Carried item   | `drop <name>`                                                                                                              |
| Container pair | `put <item> in <container>` only when exactly one carried item and one open container make the command real                |

- Cap the list at six entries, then `Type help for more.`
- Group headings are short: `Talking`, `Here`, `Carrying`.
- The entries are derived from the same item and actor definitions the parser
  uses, so the panel cannot promise a command the definitions do not support.
- No entry is derived from the last examined object. That is transcript
  history, not state, and it would drift.

### Accessibility

- The panel is a labelled region with a heading, rendered as a `<ul>` of
  `<li>` entries.
- Commands are `<code>` elements and descriptions are plain text.
- No `aria-live`. The list changes with state, and announcing every change would
  interrupt play.
- Phase one renders text only. Clickable entries, which would insert a command
  into the terminal input, are a later slice and need a terminal input API.

## What does not change

- No new command, verb, alias, item, actor, topic, flag or gate.
- The canonical command union in `application-and-ui.md` §5 stays the single
  command authority.
- `help` stays the full manual. The reference is a short local index.
- The ward's tutorial exception scope stays as pinned in the card. A change to
  it is a separate design decision.
- No score or coverage change. `tutorial-mechanics` stays non-assessed with
  `maxScore 0`.

## Ownership

| Work                                                                                    | Owner                              |
| --------------------------------------------------------------------------------------- | ---------------------------------- |
| Room prose and dialogue command lists                                                   | `content-editor` via `writer`      |
| `ConversationPanel`, `formatEvent`, `CommandReferencePanel`, view data, CSS, unit tests | `code-lead`                        |
| `application-and-ui.md`, `npcs.md`, `narrative-principles.md`                           | `docs` agent, under user direction |
| Browser QA and E2E for the UI surfaces                                                  | `code-lead` via `browser-tester`   |
| W7 playtest of the tutorial flow                                                        | `content-editor` via `play-tester` |

## Sequence

1. Pin the content style and the UI split in this plan, with user approval.
2. Content: revise `room-arrival` and the three ward rooms. Run
   `npm run content:validate`, then a focused review.
3. Content: revise the ward dialogue command lists. Validate and review.
4. Code: suppress the `topic-suggested` transcript line and update its tests.
5. Code: add the menu chrome.
6. Code: add the command reference panel and its view data.
7. Docs: reconcile the owning sections.
8. W7 playtest with a first-time-player focus, then author E2E from the
   confirmed behaviour.

## Verification

- `npm run content:validate` passes after each content batch.
- `content-critic` and `pck-reviewer` pass the changed cards with no open
  findings.
- Unit coverage: the prompt suppression, hint visibility with and without a
  conversation and during a quiz, and the reference builder for a conversation,
  an empty room, a portable item, an openable item, a usable item, an actor and
  the six-entry cap.
- Browser QA: arrival, intake, an open conversation, a quiz with the menu
  suppressed, and a narrow viewport, with screenshots.
- Accessibility: tab order, focus treatment and no live-region noise.
- W7: a player who has not seen the game can state the first command without
  help, and the ward path completes.

## Open questions

- Confirm that a command list counts as an instructional block rather than a
  prose paragraph for N8.
- Confirm the split between the chrome and the command reference.
- Confirm whether the arrival block should also name the east route to the
  Network Hub.
- Confirm that `look` inside a conversation keeps the session open in the
  runtime, since the guidance recommends it.
