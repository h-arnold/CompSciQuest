# NPCs and conversation

NPCs are the main revision interface: they explain concepts, ask questions and
can challenge the player to a quiz ([combat](combat.md)). The model follows TADS
3's conversation system (`ActorState`, `TopicEntry`, `ConvNode`, `knowsAbout`),
so small data tables produce dialogue without a generative model or backend.
This document owns NPC authoring rules, the runtime model, card shape, review
checks, gates and acceptance. Rules are cited by ID from their owning documents;
the W1–W7 workflow lives in
[content-editor.md](../../.opencode/agents/content-editor.md). `npc-writer` MUST
read this document in full before beginning work; its agent brief supplies
workflow and a short operational checklist, never a substitute for these rules.

The cast is designed after the puzzle goals are pinned, so a character exists
for a reason the game has already committed to, and each actor's profile is
pinned and approved before its dialogue brief. See the
[design stages](../../.opencode/agents/content-editor.md#design-stages-w1w2).

Start with the exchange the player should experience: voice, narrative aim,
takeaway, fallback and comprehension. Only then choose the match kinds, gates,
nodes and effects that deliver it. Rule map:
[write the dialogue first](#write-the-dialogue-first),
[technical rules](#technical-conversation-rules-t),
[mechanism choice](#choosing-the-mechanism),
[card format](#8-npc-card-format),
[review and playtest](#9-reviewer-and-playtest-checks),
[gates](#10-structural-validation-gates) and
[acceptance](#11-agent-acceptance-for-npc-cards).

## Write the dialogue first

An NPC exchange exists to move the story forward and teach something the player
can use. Draft the lines before filling in `match`, `isActive` and `effects`;
those fields must serve the exchange, not replace it. The MUST, SHOULD and MUST
NOT labels and finding severity are defined under
[review labels](content-toolchain.md#review-labels).

Apply A and T rules in this reading order: P0 D6/T4; P1 A3/A6/T6; P2
A1/A2/A5/T1; P3 T2/T3/T5; P4 A4. A lower-priority pass never overrides a
higher-priority finding.

### Authoring conversation rules (A)

Each A row is both a writing rule and a review test. Apply it to every useful
reply, prompt and fallback. Related IDs point to other rules and do not replace
the A row.

**Reply, sentence and line.** A reply is the whole response to a conversational
input. A sentence is one unit inside it. The A3 and A4 tests apply to the reply,
not to each sentence. A reply may open with a setup sentence, state the point,
and close with a next action. The one-takeaway rule is about the reply.

| ID  | Test              | MUST                                                                                                                                                                                                                        | SHOULD                                                                                                                                          | MUST NOT                                                                                                                                | Related IDs            |
| --- | ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- |
| A1  | Tone and identity | Give the actor a distinct role, voice, motivation and relationship; record the approved tone mode, address form, one sample line and at most one recurring phrase. Cover-test failure is major.                             | Prefer opposing motivations.                                                                                                                    | Drift from the register or use more than one recurring phrase for one NPC.                                                              | N4                     |
| A2  | Goal and payoff   | Carry a D6 plan on every non-default topic; deliver its takeaway in character so the player can say why the exchange exists and what to do next.                                                                            | Offer a reachable next question after the takeaway.                                                                                             | Restate another topic, add no information, give away a quiz answer, or leave the goal implicit. Each is a major finding.                | D6, T6, V4             |
| A3  | Relevance         | Answer the player's question or change the situation. The reply advances one topic. A sentence inside the reply may set up, illustrate or land the point. It does not have to carry a new fact on its own.                  | Add a fresh in-world detail that helps the player continue.                                                                                     | Restate another topic, give no new information, reveal a quiz answer, or add unrelated exposition.                                      | N9, A6                 |
| A4  | Length            | Limit each reply to one takeaway. A reply may use two or three short sentences to set up, state and land that takeaway. Split the reply only when it has a second takeaway. Let the learner's comprehension set the length. | Cut padding, not explanation: give the concrete beat or example the learner needs to follow the point, and run the reply as long as that takes. | Write a wall of text or stack several topics or mechanics into one reply.                                                               | N8, A2, A6             |
| A5  | Comprehension     | Let a typical 14–16 learner restate the point, why it matters and the next action; use plain GCSE vocabulary before invented world terms. Never use parser-error phrasing.                                                  | Gloss the first technical term in apposition.                                                                                                   | Use engine or authoring vocabulary, parser phrases, or lists of lives, resets, progress costs, save behaviour or revision-game framing. | N9, T1, `PCK-DIALOGUE` |
| A6  | Fallback value    | Give a default or catch-all reply a clue, reaction, useful next question or changed stance; repeats add information or change the response.                                                                                 | Change the character's stance when repetition is likely.                                                                                        | List lives, resets, progress costs, parser commands, save behaviour or revision-game framing.                                           | N9, T1                 |

**Scoped controls tutorial exception.** The Assistance Ward is the game's
controls tutorial, and its lesson topics are allowed to name the commands they
teach and to list one command family across their replies. The commands are the
subject of those topics, so A4, A5 and A6 are read with this exception inside
that area. The ward default is not a lesson topic and keeps A4, A5 and A6
unchanged. The authorised topic list and the scope are pinned in
[assistance-ward.md](../content/topics/assistance-ward.md) §6.2 and §9.1. No
other area inherits this exception.

**Examples.** Two voices on the same topic:

> **The maintenance engineer (blunt, practical):** "Trace table? One row per
> step, in order. I scribble them when the lift plays up."
>
> **The school archivist (precise, gently theatrical):** "A trace table is a
> ledger of the machine's reasoning, row by row. Shall I demonstrate?"

For an unexpected question, the same engineer stays in voice:

> **Pupil:** asks about the weather.
>
> **Engineer:** "Dry enough in here. Have a look at the board yourself if you
> want to see what this thing's actually doing."

Avoid parser-error phrasing ("Error: input not recognised. I don't understand
that"), interchangeable replies from two voices ("An algorithm is a sequence of
steps") and answer leakage ("The answer is B, binary search"). The rule table
governs; these lines only illustrate A1, A3, A5 and A6. For the audience and
shared tone rules, follow
[narrative-principles.md](../content/narrative-principles.md).

A brief must supply the actor profile at the depth set in
[Profile depth](#profile-depth). A voice adjective and a relationship label are
not enough to brief a writer.

### Voice and temperament

NPCs span the full temperament range: brash, rude and wittily sarcastic; warm,
loving and compassionate; characters who present as warm but are cruel and
passive-aggressive; and the exact opposite. There is no quota on inverted
personas, and any target inside the fiction is fair game, including the player's
avatar, their intelligence and their ability. Wit is the only limit beyond the
harm floor in
[narrative-principles.md §8](../content/narrative-principles.md#8-harm-floor).

An approved area-specific variation, such as the **Assistance Ward guide** or
the Lexicon Dome greeting, is a creative decision recorded in
[content-bible.md §9](../content/content-bible.md#9-tone-guide) and the owning
topic file. Carry it into the profile as written: never invent a register, add a
catchphrase or rewrite an approved trait. This section owns how an approved
voice becomes a profile, not what any character's voice says.

Each NPC has a distinct role, voice, motivation and relationship (A1) and may
own at most one recurring phrase. There is no global catchphrase cap: variety
comes from the cast, not a count.

**Example.** "Oh, brilliant. Another student who's read the spec. I'll just
fetch the mop, shall I?" — brash, delivered straight.

### Profile depth

A recurring actor's profile is the brief its writer works from. It is not a mood
board and it is not a list of adjectives: it states what the actor is for, what
they believe, what they want, who stands in their way, and how they sound, in
enough detail that a writer can write their lines without inventing a motive.

The minimum for a new or revised actor is the table below. Each row names the
`authoring:` field and what that field must record. These are the fields the
card format already carries — four on the actor, one beside them under
`authoring:`, one on each non-default conversation topic — so a profile needs
no new schema.

| Field                            | MUST record                                                                                                                                                                                 | Test the field must pass                                                                                                                |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `authoring.role` (actor)         | What the actor does in the area, who they answer to, and the thing in the world that would not work without them                                                                            | Swap in another actor's name: if the role still fits, it is a job title, not a role                                                     |
| `authoring.motivation` (actor)   | What the actor wants from the player, what they would trade for it, and the core belief behind the want that they would defend                                                              | The belief predicts behaviour the card never stages                                                                                     |
| `authoring.relationship` (actor) | One relationship the actor is defined by: who it is with, what that other party wants, and how it shapes the actor's behaviour                                                              | The relationship names a person, not a mood; swap the actor out and it no longer holds. Opposing wants are preferred, not required (A1) |
| `authoring.voice` (actor)        | Sentence length and shape, register, contractions, point of view, and the truths the actor never says out loud                                                                              | A writer could produce two lines in this voice without looking anything up                                                              |
| `authoring.voiceSamples` (actor) | The D6 voice plan in full ([D6](#dialogue-plan-metadata-d6))                                                                                                                                | The sample line is something the actor would say, not a description of how they speak                                                   |
| `authoring.dialoguePlan` (topic) | The D6 plan in full for every non-default topic the actor owns: `intent` is pinned at the profile stage, the rest is completed when the topic is written ([D6](#dialogue-plan-metadata-d6)) | Each intent says what the exchange is for, not what it says                                                                             |

A profile passes when it is **specific**: a writer can predict how the actor
behaves in a situation the game never stages, and can write a line for them
without inventing a new motive or a new voice. A profile that would fit a
different actor unchanged is a label, not a profile, and it fails A1's cover
test — which is a major finding. A missing or contradictory D6 plan is the A2
finding [D6](#dialogue-plan-metadata-d6) names, and an actor whose profile
falls short of the actor-level rows above is returned at the profile stage
before any card is written.

**Non-example.** "Role: a grumpy but kind mentor. Voice: warm and wise." It
names no world-need, no belief, no relationship and no sample line, and it
would fit any mentor in any area.

The profile is a design decision, not a writing one: it is pinned and approved
before the dialogue brief is dispatched
([design stages](../../.opencode/agents/content-editor.md#design-stages-w1w2)).
A writer implements the pinned profile in the `authoring:` fields and completes
each topic's D6 plan from the pinned intent; inventing a new motive,
relationship or voice departs from the brief rather than revising it.

### Dialogue plan metadata (D6)

Priority: P0 · Applies to: NPC authoring metadata · Checked by: `content-critic`

**MUST**

- Keep plans only under `authoring.voiceSamples` on an actor and
  `authoring.dialoguePlan` on a topic ([§8](#8-npc-card-format)).
- Treat a missing or internally contradictory plan as an A2 review finding, not
  a structural validation finding.

**SHOULD**

- Keep each plan beside the artefact it explains.

**MUST NOT**

- Expect the generator to emit these keys; it drops both blocks.

| Authoring field                          | Applies to        | MUST record                                                                        | Review purpose              |
| ---------------------------------------- | ----------------- | ---------------------------------------------------------------------------------- | --------------------------- |
| `authoring.voiceSamples`                 | actor             | Approved tone mode and address form; one sample line; at most one recurring phrase | A1 tone and cover test      |
| `authoring.dialoguePlan.playerQuestion`  | non-default topic | The question the player is expected to ask                                         | A2 question-to-reply match  |
| `authoring.dialoguePlan.intent`          | non-default topic | What the reply is for                                                              | A2 purpose check            |
| `authoring.dialoguePlan.takeaway`        | non-default topic | What the player should understand after the reply                                  | A2, V4 player-outcome check |
| `authoring.dialoguePlan.scopeCheck`      | non-default topic | Where the topic is active and where it is not                                      | T2, T6 scope check          |
| `authoring.dialoguePlan.promptPromise`   | non-default topic | Player wording the prompt advertises                                               | T6 prompt-to-topic trace    |
| `authoring.dialoguePlan.repeatBehaviour` | non-default topic | What happens when the topic is spent or the question repeats                       | A6 fallback check           |

The plan is evidence for review, not a substitute for the response (A2). A
`promptPromise` must satisfy T6 everywhere the prompt can appear.

### Technical conversation rules (T)

T rows prove that the engine can select and deliver the exchange. Apply them
after the A rows; a structurally valid exchange still fails if the player
does not receive the intended line.

| ID  | Concern                    | MUST                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | Checked by                                                 | Related IDs                                                                            |
| --- | -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| T1  | Input resolution           | Every conversational input is a numbered menu pick or a `give`/`show` object named by the command. Other text reaches the actor's catch all. Typed `ask` and `tell` take the standard unknown reply ([§3](#3-commands-and-topic-resolution)); prompts surface reachable vocabulary. Parser-error wording is an A5 failure.                                                                                                                                                                                                                                                     | `content-critic`, runtime topic selection                  | A5, A6                                                                                 |
| T2  | Knowledge gating and scope | Gate knowledge with `isActive` and `npc-knows`; add a negated second topic when the fact can be found independently ([§4](#4-conversation-flow)). For a lesson ladder, gate the later topic on the earlier beat's evidence and add that evidence as a negated condition on the earlier topic; do not rely on declaration order. Author locality with `in-room`/`in-area`; an unscoped topic is global, and a room-bound actor's catch-all carries the same scope.                                                                                                              | `content-critic` for scope; `npc-content` for card shape   | A2, D6                                                                                 |
| T3  | Node flow                  | Use a `ConvNode` only for a deliberate teaching beat. A node whose `isSticky` is false closes on the first selected topic that is not its default. An idle `talk-to` leaves it open ([§5](#5-conversation-nodes)). An authored `exit-node` ends only the node and the session survives. Engine expiry from a consumed non sticky pick closes the session. `isSticky: true` needs an explicit reason. Conversation ends on `bye`, leaving the room, addressing another actor, the end of a quiz whose actor is the session actor, or terminal status. There is no turn timeout. | `content-critic`, `npc-content`                            | A4                                                                                     |
| T4  | Bindings and data shape    | Use the shared `Effect` union and IDs and aliases from the brief and approved cards; never duplicate their vocabulary. Bind every authored topic and node with `actorId`; a global topic is valid only when the brief explicitly asks for one, and the runtime admits an unbound topic as globally reachable. Give every actor an in character default catch all topic the menu can select, keep the ready state silent, mark an unproduced node reserved with a reason, and use only schema-admitted variants. Authoring metadata stays under `authoring:`.                   | `npc-content`, `content-critic` (D6 placement)             | [shared-rules.md §9](shared-rules.md#9-content-registration), [§8](#8-npc-card-format) |
| T5  | Topic overlap              | Keep topics that share a beat mutually exclusive with complementary `isActive` conditions. The authoring overlap proof still reports pairs whose match metadata overlaps, as a structural check rather than a runtime reachability rule ([§3](#3-commands-and-topic-resolution)).                                                                                                                                                                                                                                                                                              | `npc-content`, [§10.1](#101-free-text-topic-overlap-proof) | [§3](#3-commands-and-topic-resolution)                                                 |
| T6  | Prompt truthfulness        | Every authored topic carries a non blank `prompt`, a short pupil voice line inside parentheses that serves as both the numbered menu label and the transcript suggestion. It advertises the subject of the topic in pupil vocabulary and never names an internal ID. It never promises a room scoped topic from a global catch all. A global catch all prompt is safe wherever the actor can be addressed. Active prompts on one actor stay distinct, because the engine does not disambiguate two labels that match.                                                          | `npc-content`, `content-critic`, V4 trace                  | A2, D6                                                                                 |

**Deprecated "ask me about X" nudges.** A conversation line of the form "ask me
about X" is deprecated. The numbered menu already enumerates the available
topics ([application-and-ui.md §7.2](application-and-ui.md#72-view-data)), so an
actor must not instruct the player to ask about a subject. This governs replies
and fallbacks (A2, A6) and leaves the authored `prompt` that supplies the menu
label unchanged (T6). When a card containing such a line is touched for any
reason, delete the deprecated wording in that same change rather than carrying
it forward or rewording it. New content must never introduce an "ask me about X"
line. This does not remove genuine command teaching topics whose purpose is to
explain a command used outside conversation, such as the Assistance Ward topics
for the hint command or quiz answering
([narrative-principles.md §7](../content/narrative-principles.md#7-npcs-and-voice)).

### Choosing the mechanism

All authored topics share one pool and the numbered menu from `activeTopicsFor`
is the only topic selection surface. Take the first row that fits the exchange
and implement it with the fields the T rows and [§8](#8-npc-card-format) define.

| The beat should do this                                                    | Mechanism                                                                                                                                                       | Owning rules                                                             |
| -------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Let the player raise a subject whenever the actor can be addressed         | A standing topic on the actor, scoped with `in-room` or `in-area` in `isActive`                                                                                 | T2, T4                                                                   |
| Keep a subject unaskable until the actor mentions it                       | `learn-topic` on the mentioning reply and `npc-knows` on the topic, with a negated twin for independent discovery                                               | [§4 step 5](#4-conversation-flow), T2                                    |
| Change the reply once a fact is known or done                              | A twin topic whose `isActive` is the complement, provably exclusive under T5                                                                                    | T2, T5, [§10.1](#101-free-text-topic-overlap-proof)                      |
| Record that a beat is finished                                             | Nothing by default, because a `once` topic retires itself. Evidence only when something else must key on the beat                                               | [§4 step 2](#4-conversation-flow), A6                                    |
| Push a question the player must answer before the talk moves on            | A node entered from the producing topic, with `defaultTopicId` repeating the prompt and the node's menu topics carrying the answers                             | T3, [§5](#5-conversation-nodes)                                          |
| Give the beat several of its own answers before it closes                  | The same node with `isSticky: true` and the reason in `authoring.note`                                                                                          | T3                                                                       |
| Confine a topic to the node it serves                                      | `in-node` in the topic's `isActive`, because node membership is priority, not exclusivity ([§5](#5-conversation-nodes))                                         | T2, [§10.1](#101-free-text-topic-overlap-proof)                          |
| Change how the actor presents from then on                                 | A further actor state reached with `set-actor-state`, which changes `stateDesc` and `specialDesc`                                                               | [§2](#2-model), [§7](#7-state-events-and-ui)                             |
| Hand an object over permanently, present one, or hand the player to a quiz | A `give` topic with `transfer-item`, a `show` topic with no `transfer-item` effect, or a `start-quiz` topic that records the state the quiz leaves the actor in | [§4 step 6](#4-conversation-flow), [§6](#6-link-to-quiz-combat)          |
| Make every repeat carry something new                                      | The strategy that satisfies A6: `once` ends the topic, `sequence` advances, `rotating` cycles                                                                   | A6, D6 `repeatBehaviour`                                                 |
| Answer a question the actor has no topic for                               | A default catch all with empty `objectIds` that the menu lists and an idle `talk-to` speaks, which every actor must carry                                       | T4, A6, [§3](#3-commands-and-topic-resolution), [§8](#8-npc-card-format) |

A gate reads the evidence an earlier beat records. By default a finished beat
records nothing: author the topic `once` and `topicUses` retires it from the
menu without an explicit marker. An idle `talk-to` then speaks the default catch
all ([§5](#5-conversation-nodes)). Add explicit evidence only when something
else must key on the beat, and choose the kind by what factually happened:

| The beat factually did this                                             | Evidence                                                 |
| ----------------------------------------------------------------------- | -------------------------------------------------------- |
| The player told the actor something, or the actor learned vocabulary    | `npc-knows`, written by the `learn-topic` effect         |
| The actor's disposition or stage changed                                | An actor state, written by the `set-actor-state` effect  |
| The beat gates systems outside conversation, such as puzzles or hazards | A flag, written by the `set-flag` effect                 |
| The beat is a topic other topics sequence on                            | `topic-complete`, written by the `complete-topic` effect |

All four kinds persist in saves and all four require an authored effect, so
none is cheaper than another. The choice is semantic
([storage-schema.md §3.2](storage-schema.md#32-entity-and-system-state)). A
flag is the only arbitrary boolean record, which is why it carries the gates
that systems outside conversation read. Revisiting finished prose is
acceptable by design: `sequence` and `rotating` topics never retire, so a
spent beat can be heard again. The hazard is an effect firing twice, which the
`once` strategy and the negated gates of T2 already guard.

## 1. Scope

Conversation is authored as actors, actor states, topics and nodes.
`DialogueSystem` reacts in phase 4, applies topic effects through
`EffectApplier` and returns the resulting events.

## 2. Model

```ts
// src/core/npcs/ActorState.ts — data, not behaviour
export interface ActorState {
  readonly id: string; // e.g. 'idle', 'ready', 'hostile'
  readonly stateDesc: string; // current-state actor examine text (emitted verbatim)
  readonly specialDesc: string; // shown in the room listing
  readonly onEnter?: readonly Effect[];
  readonly onExit?: readonly Effect[];
}

// src/core/npcs/ConversationTopic.ts
export type TopicMatch =
  | {
      readonly kind: 'ask' | 'tell' | 'askTell';
      readonly objectIds: readonly string[];
    }
  | { readonly kind: 'give' | 'show'; readonly itemIds: readonly string[] }
  | {
      readonly kind: 'special';
      readonly keywords: readonly string[];
    };

export type ResponseStrategy =
  | { readonly kind: 'once' }
  | { readonly kind: 'sequence' } // play in order, repeat the last
  | { readonly kind: 'rotating' }; // cycle; uses injected Random if shuffled

export interface ConversationTopic {
  readonly id: string;
  readonly actorId?: string; // optional binding; an unbound topic stays global
  readonly match: TopicMatch;
  readonly isActive: Condition; // shared rule spine §3
  readonly responses: readonly string[];
  readonly strategy: ResponseStrategy;
  readonly effects: readonly Effect[]; // learn-topic, set-flag, enter-node, start-quiz…
  readonly prompt?: string; // "(You could ask why.)"
}
```

Every authored conversation topic carries a non blank `prompt`, a short line in
the pupil's voice inside parentheses. The `npc-content` gate reports a topic
whose `prompt` is missing or blank. The full parenthesised string is the
transcript suggestion. `menuLabel` strips the parentheses to produce the
numbered menu label
([application-and-ui.md §7.2](application-and-ui.md#72-view-data)). Both are
renderings of one authored string. The runtime DTO keeps `prompt` optional so an
imported save with no prompt still loads. Only authored content must supply it.

A topic may carry an optional `actorId` binding
([§8 "Actor binding"](#8-npc-card-format)): a bound topic is reachable only from
that actor; an unbound topic stays globally reachable. Authored cards bind every
topic and node to an actor; a global topic is valid only when the brief
explicitly asks for one (T4). Room or area locality is not a field on the topic:
use `isActive` with the `in-room` or `in-area` conditions
([shared-rules.md §3](shared-rules.md#3-condition)). A room-bound actor's default
or catch-all topic must carry the same scope (T2). `in-room` and `in-area` match
only the player's current `Position`
([shared-rules.md §11](shared-rules.md#11-invariants-the-implementation-must-keep)).

```ts
// src/core/npcs/ConversationNode.ts
export interface ConversationNode {
  readonly id: string;
  readonly isSticky: boolean; // false = closes on the first non-default answer (§5)
  readonly topics: readonly ConversationTopic[];
  readonly defaultTopicId: string; // catches unmatched input, keeps node open
  readonly onEnterEffects?: readonly Effect[];
}
```

`ActorDefinition` (`src/content/ActorDefinition.ts`) supplies the authored `id`,
`aliases` and `initialStateId`, plus an optional `displayName` used when the
engine names the actor
([application-and-ui.md §5.3](application-and-ui.md#53-display-names-in-generated-lines)).
Runtime state lives in `NpcStateDto`: `stateId`,
`knownTopics`, `inventory`, `activeNodeId?` and `topicUses`
([storage-schema.md §3.2](storage-schema.md#32-entity-and-system-state)).
`stateId` names an authored presentation state only. The conversation role is a
runtime `conversation?: { actorId: string }` field on `GameState`, absent from
`GameStateDto` in the same way as the derived `score`. It is never persisted,
imported or exported, and `createFromDto` creates every restored state with no
conversation. Load, import, restart and new game therefore never carry a
speaker over. There is no engine `talking` role in the authored vocabulary.

When an actor has no authored `examine` interaction, `examine <actor>` (aliases
`x`, `look at`) emits a single `message` whose text is that actor's current-state
`ActorState.stateDesc` verbatim. No base or fallback string is appended, and
`ActorDefinition` supplies no `description` on this path. Item and scenery
examine paths are unchanged.

## 3. Commands and topic resolution

The NPC commands are `talk-to`, `give`, `show` and `bye`. Their exact shapes are
part of the canonical union in
[application-and-ui.md §5](application-and-ui.md#5-canonical-command-union-and-verbs);
do not redeclare them here. Typed `ask` and `tell` are no longer verbs. They
take the standard unknown reply with no bespoke nudge.

`NameResolver` resolves object IDs. Topic resolution for `give` and `show` uses
the object the command already names: a visible object alias, or a phrase
naming exactly one declared object ID bound to the speaking actor. Actor
binding is preserved through that resolution. No free text phrase or `special`
keyword selects a topic, and no actor is inferred from a topic name. A
`special` topic's `keywords` are inert metadata during content migration
([§8](#8-npc-card-format)). The resolver reads state only. `isActive` is the
only gate on availability ([§4](#4-conversation-flow)). Conversation topic IDs
are never player vocabulary and must not select, rank or promote a topic. The
default catch all is reached by an idle `talk-to` or by a menu pick. A
numbered option can be picked by clicking its button or by typing its number;
both take the same one-based index through `select-topic`
([application-and-ui.md §7.2](application-and-ui.md#72-view-data)).

Object and NPC aliases must be **globally unique**, validated when content is
loaded. This keeps `NameResolver` unambiguous without a disambiguation prompt.

## 4. Conversation flow

1. `talk-to <actor>`, `give` or `show` addressed to an actor opens the session:
   emit `conversation-started` and apply the actor's current authored state's
   `onEnter` effects. Opening writes no state and applies no authored `onExit`
   effects. Only one session exists. Addressing another actor ends the first
   session with `conversation-ended` and leaves its actor in the authored state
   it already holds. The session actor is the only speaker and supplies the
   single `ConversationView`
   ([application-and-ui.md §7.2](application-and-ui.md#72-view-data)). A close
   made by `bye`, by addressing another actor, by leaving the room or by terminal
   status carries no reset of an actor's `initialStateId`.
2. In **phase 4 (React)**, `DialogueSystem` enumerates the session actor's
   topics through `activeTopicsFor`: open node topics first in declared order,
   then standing topics in authored order. `isActive` gates topics on world
   state, including `in-room`/`in-area` checks against the player's current
   `Position` for room-scoped dialogue. A `once` topic already used by this
   actor is excluded from both layers.
3. Only the selected topic reaches response, effect and use-count dispatch. It
   emits its response as `npc-spoke`. Its effects are applied through the injected
   `EffectApplier` and the resulting events are returned for the turn's buffer
   ([application-and-ui.md §8](application-and-ui.md#8-behavioural-signatures)).
   `topic-suggested` events carry the prompt strings that supply the transcript
   suggestion and the menu label. Inactive and unselected topics do not respond,
   apply effects or increment use counts. Nested transitions inside
   `onEnterEffects` follow the same sequence ([§5](#5-conversation-nodes)). A
   topic's effects may apply `set-actor-state` freely. The menu stays open and
   the authored presentation state persists through and after the conversation.

   When no topic or default can answer, absence requires unmet mandatory
   positive `in-room` evidence on an actor-bound topic and no matching mandatory
   positive room evidence on any actor-bound topic. `any` alternatives,
   negations, `in-area` conditions and node-only conditions provide no evidence. The flow returns
   `You cannot see that here.` through the canonical `message` effect path.
   `DialogueSystem` may already have applied the actor state's `onEnter` effects
   during conversation start (step 1). The absence branch itself adds no lesson
   response, topic effects, topic-use increment or lesson-state mutation. Actor
   location is inferred rather than stored on `NpcStateDto`.

4. `bye`/`goodbye` while in conversation emits a single plain `message`
   `Goodbye.` and then closes the session. It applies no authored `onExit`
   effects and does not reset the actor's authored state. The
   `conversation-ended` event is suppressed in the transcript
   ([application-and-ui.md §6.1](application-and-ui.md#61-event-to-view-mapping));
   the farewell emits no `npc-spoke`, selects no topic and changes no flag or
   gate. Outside a conversation, `bye`/`goodbye` keeps the code-owned
   `You are not in a conversation.` reply and emits no event. Leaving the room
   in phase 4 also closes the session. There is deliberately **no turn timeout**.
5. A topic's `effects` can call `learn-topic`, adding a topic ID to
   `knownTopics`. This is TADS's `knowsAbout`: the player cannot ask about the
   ring until the NPC mentions it. Where the player could have discovered the
   thing independently, define a second topic with a negated `npc-knows`/
   `has-item` condition (the TADS `AltTopic` pattern).
6. `give` transfers the item permanently, using its authored `transfer-item`
   effect or the runtime's built-in transfer when the topic has none, so the
   player's and the NPC's inventories update atomically, and emits a short
   in-world handover message at the moment of that transfer. `show` has no
   built-in transfer: it presents the carried item, leaves it in the player's
   inventory and emits a display line. An authored `transfer-item` effect on a
   `show` topic still applies and still moves the item; the same authored path is
   not blocked on a `give` topic, and the puzzle refusal blocks only the built-in
   `give` transfer. A `give` or `show` topic must therefore not carry a
   `transfer-item` effect for an item still required by an unsolved puzzle. The
   display line is emitted either way. Both commands require the item in the
   player's inventory and the addressed actor in the room.
7. A `start-quiz` effect hands the player to a quiz while the session stays open
   and the menu is suppressed. `end-quiz` closes the session only when its actor
   is the quiz's `actorId`, and keeps the documented reset of that quiz actor to
   its declared `initialStateId`. A session owned by a different actor stays
   open ([§6](#6-link-to-quiz-combat)).
8. Terminal `won` or `lost` status closes the session in the session observer.
   The close emits `conversation-ended` like every other close. That event is
   suppressed in the transcript. The final `game-won` and `game-over` transcript
   lines are unchanged.

**Success signalling.** After a task is complete, its confirmation topic gates
on `flag-set`, `puzzle-solved` or `quiz-passed`. It never gates on
`topic-complete`. `topic-completed` is emitted only by an authored
`complete-topic` effect, or derived for a puzzle bound topic. The completing
topic is `once`, or puts its completion flag on its final sequence step, so its
last reply is spoken in the same turn as the flag. The menu is recomputed from
post turn state, so the next menu offers the confirmation topic while the
session stays open. An authored `exit-node` on the completing topic ends only
the node. Quiz pass and puzzle solve keep their transcript messages and do not
speak in voice at completion. Their confirmation is an after completion menu
topic gated on `quiz-passed` or `puzzle-solved`. The arrival room has no
completable task and owes no success beat.

## 5. Conversation nodes

A ConvNode forces a question, which is how the game makes a student engage with
a concept.

**One pool, two routes.** Authored topics stay in the actor's standing pool. A
node card lists `topicIds` from that pool and the generator embeds copies under
the node, so every node topic is also a standing topic with the same id. While
the node is open its topics resolve before the actor's; outside it the same ids
are ordinary standing topics under their own `isActive`. Node membership is
priority, never exclusivity: gate a topic with `in-node` in its `isActive` when
it must answer only inside its node. `topicUses` is recorded per topic id, so
the two copies share one use count and one strategy state.

A node opens through an `enter-node` effect and closes through `exit-node`,
leaving the room or engine node expiry. Its `defaultTopicId` is the menu choice
that keeps the node open. When `isSticky` is false, picking any other active
topic consumes the node and closes the session. Set `isSticky: true` when the
beat needs several of its own answers before it closes, and record the reason
in `authoring.note` (T3). An authored `exit-node` effect ends only the node and
leaves the session open. Engine `expireNode` from a consumed non sticky pick
ends the node and closes the session.

An idle `talk-to` on the session actor is not a topic pick. It speaks the
default catch all, counts no topic use and leaves both the session and the open
node in place. A non sticky node expires only when a selected topic consumes it.

A topic picked by its menu index follows the same rules as any other selected
topic. Node membership and default status come from the enumerated topic, not
from the input form. A default topic keeps the node open. Any other active
choice from a non sticky node consumes it and closes the session.

**Nested transitions.** A node's `onEnterEffects` join the same sequential
application as the topic effects that opened the node, with last write
winning. A nested `enter-node` redirects the conversation to the nested node,
and a nested `exit-node` closes the node and counts as the turn's exit, so the
authored exit path cannot add a second `node-exited`. The `EffectApplier` is
the sole writer of `activeNodeId`: the flow layer never re-writes it.

- `special` topic keywords are inert metadata. Typed words never select a topic
  by keyword ([§8](#8-npc-card-format)).
- Every authored topic carries a non blank `prompt` (T6), a short pupil voice
  line inside parentheses. It is surfaced through `topic-suggested` when the
  topic is selected, and the panel derives each numbered label from that prompt
  with parentheses stripped
  ([application-and-ui.md §7.2](application-and-ui.md#72-view-data)). A missing
  or blank prompt fails `npc-content`, so an empty numbered label occurs only in
  a malformed imported save. Authors keep the active prompts on one actor
  distinct, because the engine does not disambiguate two labels that match.

Example shape: after explaining a topic, the NPC enters node `explain-evaluate`.
The menu lists that node's topics before the standing ones, and its default
topic repeats the prompt. Picking a node topic applies `learn-topic` and
`complete-topic`.

## 6. Link to quiz combat

A topic effect `start-quiz` ([combat](combat.md)) hands the player to an
adversarial quiz. The node is exited first, but the session stays open and the
menu is suppressed while the quiz runs. On `quiz-ended`, the actor returns to
its declared `initialStateId`. There is no pre-quiz state snapshot in
`NpcStateDto`. Content that needs a different post-quiz state applies
`set-actor-state` in the quiz's `onPass`/`onFail` effects. Record the intended
post-quiz state in the brief or the `start-quiz` topic's `authoring.note`.
`end-quiz` closes the session only when its actor is the quiz's `actorId`. A
session owned by a different actor stays open.

## 7. State, events and UI

- `GameStateDto.npcs[id]: NpcStateDto` — see
  [storage-schema.md §3.2](storage-schema.md#32-entity-and-system-state).
- The conversation events (`conversation-started`, `npc-spoke`,
  `conversation-ended`, `topic-suggested`) are part of the canonical union in
  [application-and-ui.md §6](application-and-ui.md#6-canonical-event-union-and-rendering).
  Every session close emits `conversation-ended`, including the close made by
  the session observer at terminal `won` or `lost` status. That event is
  suppressed in the transcript.
- `GameWindow` mounts `ConversationPanel` beside `OutputLog` and refreshes it
  from `GameViewData`; the panel renders all text via `textContent` and never
  computes responses.

## 8. NPC card format

`npcs.yaml` holds `actors`, `actorStates`, `conversationTopics` and
`conversationNodes`. The common card conventions are in
[content-toolchain.md §2](content-toolchain.md#2-authoring-format).

```yaml
kind: npc
areaId: 1-2-1-data-representation
status: approved
topicIds: [data-types, number-conversion]

actors:
  - id: npc-archivist
    aliases: [archivist, keeper]
    initialStateId: actorstate-ready
    displayName: The Archivist # optional; exact form printed in generated lines
    authoring:
      role: tutor # A1
      voice: clipped, patient # A1
      motivation: ...
      relationship: ...
      voiceSamples: # D6
        toneMode: clipped-patient
        addressForm: second person present
        sampleLine: ...
        recurringPhrase: ... # omit when there is none

actorStates:
  - id: actorstate-ready
    stateDesc: ...
    specialDesc: ...
    # onEnter: [...] # optional; the ready state declares no greeting
    authoring:
      note: Generic default and return state.

conversationTopics:
  - id: topic-fde-explain
    actorId: npc-archivist # binding; omit only for a brief-approved global topic
    match: { kind: askTell, objectIds: [fetch-decode-execute] }
    isActive:
      kind: not
      of:
        {
          kind: npc-knows,
          actorId: npc-archivist,
          topicId: fetch-decode-execute,
        }
    responses:
      - >-
        ... # in-character, N4
    strategy: { kind: once }
    effects:
      - {
          kind: learn-topic,
          actorId: npc-archivist,
          topicId: fetch-decode-execute,
        }
    prompt: (Why has the cycle stalled?) # pupil voice menu label
    authoring:
      misconception: ...
      dialoguePlan: # A2, D6
        playerQuestion: ...
        intent: ...
        takeaway: ...
        scopeCheck: ...
        promptPromise: ...
        repeatBehaviour: ...

conversationNodes:
  - id: node-fde
    actorId: npc-archivist # authoring-only; the generator drops it
    isSticky: false
    topicIds: [topic-fde-why] # generator resolves these to embedded topics
    defaultTopicId: topic-fde-default
    authoring:
      note: Deliberate one-turn teaching beat (T3).
```

During content migration, cards may still carry `askTell`, `tell` and `special`
match kinds. They are inert metadata at runtime. The numbered menu is the only
topic selection surface, and typed words never select a topic by keyword.
`content:validate` reports every remaining `special` keyword as a finding
([§10](#10-structural-validation-gates)).

Every conversation topic on an authored card carries a non blank `prompt`,
including default and catch all topics. A missing or blank prompt fails
`npc-content` ([§10](#10-structural-validation-gates)). Each prompt is a short
line the pupil says, inside parentheses. It is both the numbered menu label and
the transcript suggestion. Keep the active prompts on one actor distinct,
because the engine does not disambiguate two labels that match. Each prompt
names the subject of its topic in the pupil's own words. Keyword and object
phrase advertising are not part of the selection surface.

Three distinct pupil lines on one actor may present as this menu:

1. Why am I here?
2. What happens if I fail?
3. Can you turn the practice crank?

The authored `prompt` strings carry the surrounding parentheses. `menuLabel`
strips them for this numbered list, and the transcript keeps the full
parenthesised line. Both come from the one authored string
([application-and-ui.md §7.2](application-and-ui.md#72-view-data)).

| Concern             | MUST                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Topic vocabulary    | Record `objectIds` and `itemIds` from the brief and approved cards; never duplicate their aliases. `keywords` are legacy inert metadata on cards written before the migration and are reported by `content:validate`; do not author them on new cards. Resolve every topic ID to a `## Topic: <id>` heading in `COVERAGE.md` or a declared spec topic; `content-critic` checks conformance with the brief and cards ([§9](#9-reviewer-and-playtest-checks)). |
| Actor binding       | Authored topics and nodes carry an `actorId`; a global topic is valid only when the brief asks for one. A topic's `actorId` is emitted and validated; a node's `actorId` is authoring-only and dropped by the generator. Runtime node membership comes from `enter-node` effects; do not work around topic binding with node membership alone ([§3](#3-commands-and-topic-resolution)).                                                                      |
| Display name        | An actor may carry optional `displayName`, the exact form printed in transport lines and conversation chrome. Author it when the alias-derived fallback cannot produce the form (for example `AI`); aliases stay lowercase for command resolution ([application-and-ui.md §5.3](application-and-ui.md#53-display-names-in-generated-lines)).                                                                                                                 |
| Silent greeting     | `actorstate-ready` declares no `onEnter` effects; greetings live in topic responses. The schema admits `onEnter` on other states, but `npc-content` rejects a ready-state greeting.                                                                                                                                                                                                                                                                          |
| Reserved nodes      | A node with no `enter-node` producer carries `authoring.reserved: true` and a reason in `authoring.note` or `authoring.reason`. Every `defaultTopicId` belongs to the same actor; a catch-all is an `askTell` topic with empty `objectIds`, whatever its ID. A `defaultTopicId` naming any other shape is ignored at runtime.                                                                                                                                |
| Admitted variants   | Use any schema-admitted `TopicMatch`, `Condition`, `Effect` or `ResponseStrategy` kind, including `sequence`; an unused variant is not a finding.                                                                                                                                                                                                                                                                                                            |
| Generated node data | Authors write `topicIds`; the generator resolves them into runtime `ConversationNode.topics` in declared order. Each node topic stays a standing topic on its actor with the same id, so node membership gives resolution priority, not exclusivity ([§5](#5-conversation-nodes)).                                                                                                                                                                           |

## 9. Reviewer and playtest checks

Findings use the format in
[content-critic.md](../../.opencode/agents/content-critic.md). Apply A, T and D6
as written; those tables are the technical and authoring passes. The checks below
cover evidence that the tables cannot carry alone.

`content-critic` MUST:

- Compare each D6 plan with its response; a plan is not evidence that the reply
  delivers the takeaway.
- Check location scope, catch-all scope, conformance with the brief and cards and the
  `npc-content` gate ([§10](#10-structural-validation-gates)); T5 has no
  same-input overlap.
- Check the recorded player takeaway for each key NPC beat in the V4 trace.
- Keep parser-error phrasing and one-takeaway discipline under A4/A5 and N4/N8.

`content-critic` SHOULD note a cover-test pass that depends on one phrase rather
than a stable voice, where A1 is otherwise satisfied. It MUST NOT accept
`content:validate` as proof of prose, fairness or subject accuracy, and MUST NOT
edit a card or invent course facts.

`pck-reviewer` follows the format and shared tags in
[pck-reviewer.md](../../.opencode/agents/pck-reviewer.md). `PCK-DIALOGUE` is an
authoring comprehension test: a 14–16 learner can restate what an NPC told them,
why it helps and what to do next. Internal mechanics, parser vocabulary and
authoring constraints are not course knowledge; register and comic timing stay
with `content-critic`. Teaching depth against the topic's **Teacher guidance**
and the correction of garbled guidance are checked under `PCK-TEACH`
([Teachable interactions](../content/narrative-principles.md#teachable-interactions)).

**V4 — walkthrough audit for NPC beats.** Name the natural player wording for
each key beat and check the recorded takeaway against the response, not only the
plan.

**V5 — playtest for NPC-focused areas.** Use ordinary commands, follow prompts
literally and repeat a question to test the fallback. Record whether the player
can restate what they learned and what to do next; SHOULD record the exact
wording that exposed a weak reply for comparison with
`authoring.dialoguePlan.playerQuestion`. The playtest MUST NOT be scripted or
replace the critic's V4 audit.

## 10. Structural validation gates

The `npc-content` gate runs at authoring time in `content:validate` and again
before generation, never against the runtime bundle
([content-toolchain.md §4](content-toolchain.md#4-validation)).

| Gate          | Checks                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `npc-content` | Every topic and node `actorId` names a declared actor; a resolving `defaultTopicId` belongs to that actor's topics; node `topicIds` resolve; an unproduced node carries `authoring.reserved: true` with a reason; `actorstate-ready` authors no `onEnter`; the T5 overlap proof ([§10.1](#101-free-text-topic-overlap-proof)). Every authored topic carries a non blank `prompt`. `content:validate` reports every remaining `special` keyword as a finding. `content:generate` runs this gate with the retired keyword clause unchecked and `topicOverlap` enabled, and emits no keyword matching. The gate does not check location or catch all scope, resolve `itemId`s or check aliases against the brief and cards; `content-critic` checks those in [§9](#9-reviewer-and-playtest-checks). |

### 10.1 Free-text topic-overlap proof

This is T5's authoring-time structural test. It compares non-default topics
whose match metadata could receive the same input. `give` pairs with `give` and
`show` with `show` only when their `itemIds` intersect. A give/show topic is
never compared with a catch all topic. A `special` topic is outside T5, and
`content:validate` reports any remaining `special` keyword as a finding
([§10](#10-structural-validation-gates)).

A pair is reported unless `isActive` is provably exclusive. The proof covers
complements of `flag-set`, `npc-knows`, `has-item`, `visited-room`,
`puzzle-solved` and `quiz-passed`, single-valued `in-room`, `in-area`,
`actor-state` and `in-node` literals, and `counter-at-least` ranges, lifted
through `all`, `any` and `not`. A `topic-complete` complement is not proved.

Two topics in one node's `topicIds` are an explicit teaching sequence: the gate
exempts the pair and `content-critic` checks it against the V4 trace. Every
other unproved pair is a finding naming both topic IDs. The proof runs with
`npc-content` at authoring time and again before generation, where
`topicOverlap` stays enabled. It proves structure only. Typed words no longer
select a topic at runtime, so an overlap finding is not a claim that a menu item
is unreachable. Usefulness, tone and comprehension are A tests.

## 11. Agent acceptance for NPC cards

### 11.1 Definition of done

- The brief names the approved tone mode and address form and requires the D6
  dialogue plan ([§8](#8-npc-card-format)).
- Only the named `npcs.yaml` card changed; IDs and aliases come from the brief
  and approved cards and runtime field names match the subsystem docs.
- `content:validate` passes, including the `npc-content` gate and T5 proof
  ([§10](#10-structural-validation-gates)).
- A1–A6, T1–T6 and D6 pass; every reviewer blocker and major is resolved.
- `start-quiz` topics name a real quiz ID and record the expected post-quiz
  state in the brief or the topic's `authoring.note`
  ([§6](#6-link-to-quiz-combat)).
- The final report includes the card path, actor and topic IDs, the
  `content:validate` verdict and flagged assumptions.
- An NPC-focused W7 playtest reports the checks in
  [§9](#9-reviewer-and-playtest-checks) with screenshots to `content-editor`.

### 11.2 Hard constraints and escalation

Return `BLOCKED: <reason> — needs <owner>` rather than guessing when a required
actor ID, topic ID or alias is missing; the brief conflicts with the bible, the
spec or either rule doc; an `actorId` names no declared actor; the silent ready
state gains a greeting; an unentered node has no reserved reason; same-input
topics cannot be proved exclusive; a prompt promises unreachable wording; or a
subject claim is unverifiable.

After a review round, a writer revises only its own card, at most two rounds. A
finding that needs another card, a bible change or an engine change returns
`BLOCKED` to the editor with the owning agent named.
