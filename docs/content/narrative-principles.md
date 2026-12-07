# Narrative principles

## Prime directive

**All prose must be easy and enjoyable to read.** Students will not revise if the
writing, the storyline and the narrative fail to engage them. This overarching
goal outranks every rule below except the harm floor in §8, which always comes
first.

**Easy to read** means a 14 year old reader with only basic inference skills
understands the passage after a single reading. The reader never has to work out
what a sentence must mean, fill in a missing step or guess at an unusual word.

**Clarity always wins over brevity.** When the two compete, take the longer
version. Three plain English sentences that a reader understands straight away
are always better than one compressed sentence with odd word choices. This is a
rule about understanding the text, not about the difficulty of the task. It never
justifies padding, a repeated clue or an easier puzzle.

The punctuation ban applies to player facing prose only. Do not use semicolons,
dashes or em dashes in it. Hyphenated compound words are allowed, for example
"9th-century" and "eight-pointed". Banned punctuation makes writing dense and
difficult to read. Prefer full stops and rewrite the sentence. Do not replace a
semicolon with a comma splice or a chain of "and".

## 1. Purpose and authority

- These principles govern readability, register, humour, stakes and consequences
  in all game text. They are not game content: no design cards and no TypeScript
  live here.
- Cross-cutting rules live with the documents that own their subject: N4, N5,
  N9 and N10, the register, comic mode, stakes, consequences, absurd options
  and the tonal modes here; N1–N3 and N11 in `world-design.md` (N1 premise, N2
  key-node spine, N3 pillars and diegetic teaching, N11 area narrative arcs),
  with character voice in
  the owning card's `authoring:` block; N6 and N8 in `areas.md` (N6 is applied
  to puzzle gates in `puzzles.md` and carried as pillar P-c in `world-design.md`)
  and N7 in `puzzles.md`; P1 and P2 in
  [coverage-rules.md](../developer/coverage-rules.md), P6 in
  `application-and-ui.md` §10; D rules in
  `content-toolchain.md`; V rules in the editor and play-tester instructions.
  Kind-specific authoring rules live in the owning contract doc (`areas.md`,
  `npcs.md`, `combat.md`, `puzzles.md`, `hazards.md`, `hints.md`); `npcs.md`
  owns the A/T rules and how an approved voice becomes a profile.
- If a principle and a rule disagree, the rule wins and the editor escalates
  rather than quietly choosing one. The prime directive is the exception: its
  readability rule outranks any length or brevity rule. The harm floor in §8
  still comes first.
- `docs/exam-specs/wjec-unit1.md` remains the authority for every course fact.
  Humour never changes a definition, an example, a number or a spec depth
  ("should know" versus "should be aware of"). A joke that teaches a wrong fact
  is a `PCK-ACC` blocker, not a gag. Where the guidance's own prose or worked
  examples are garbled, teach the coherent correction of its own rules and
  record it ([Teachable interactions](#teachable-interactions)).

## 2. Register and technical language

- Use the full, precise technical term from the Unit 1 teacher guidance. On its
  **first use** pair it with a short plain-English gloss in apposition; after
  that the term stands alone.
- Adopt a voice closer to Terry Pratchett or Douglas Adams: flair, timing and a
  comic beat, with the prime directive setting the length. Cut padding, not
  explanation.
- Keep second person, present tense and one consistent register (N4).
  Failed commands, unknown topics and hint text stay in voice; a card that
  drifts from the register is a major finding.
- Every submitted command produces text. Failure text gives new information — a
  clue, a sensory detail, a character reaction — never a bare "you can't" or
  "nothing happens". This includes `use` on the wrong target and `answer`
  outside a quiz (N5).

  N5 is about the response to a command. It does not require every sentence
  inside the response to carry a separate clue. A response may use a setup
  sentence and a landing sentence.

- A typical GCSE learner can identify the point of the reply or short passage and
  its bearing on the current situation without authoring vocabulary or engine
  knowledge. A single sentence may be setup, texture or a character beat. The
  passage must be clear, not every sentence has to stand alone. Merely restating
  an instruction, listing global mechanics or exposing design constraints is a
  major finding (N9).
- Avoid repetition of sentence structures or writing effects. Especially cliches such as:
  - It's not x it y.
  - Repetitions of what something is not. This is appropriate when used sparingly.
- Technical language and plain language are not in competition: the term carries
  the marks, the gloss carries the meaning, and neither is padded out.
- **A world term rides with the formal term.**
  On first use, pair the world's name for a thing with the technical term it carries —
  "the rogue thread — the **rogue value**, the mill's name for it — reads −1". After the
  pairing, either may lead, but quizzes, hint targets and coverage evidence always use
  the formal term, so the world never becomes the only route to the marks.
- **Craft and cultural vocabulary is explained in passing**. Where a pupil may reasonably not know the word — warp, weft, shed,
  selvedge, heddle, carthen, paned — the area, the items and the NPC conversations
  give a short in-voice explanation on first use: one clause, deadpan, never a lesson
  (N8 discipline still applies). The explanation never displaces a technical term and
  never becomes the joke. The mill's working list is the Zone A glossary in
  [rooms.yaml](1-4-programming-constructs/rooms.yaml)
  (`definition.authoring.glossary`).

**Example:** "The fetch–decode–execute cycle — fetch an instruction, decode it,
then carry it out — has stalled mid-step. The control unit is still pointing at
the same empty slot."

**Non-example:** "The FDE cycle is sort of like a tiny assembly line in the brain
of the computer, if you think about it." The shorthand is imprecise, the gloss
never names the formal term and the sentence eats space without teaching.

**World richness** belongs to room authoring: see
[areas.md §World richness and examinables](../developer/areas.md#world-richness-and-examinables)
for examinable props, `portable`, in-world refusals and the confirmed
"Presence, not labels" pattern. Room prose length is likewise owned by
[areas.md N8](../developer/areas.md#write-the-room-first): at most two paragraphs,
usually 200–300 words unless extra detail is warranted.

### Prose quality: the second reading

This is the practical test for the [prime directive](#prime-directive) in any
passage. A passage is ready when a 14 year old reader with only basic inference
skills understands it after one reading and every sentence earns its place.
Read the prose back and rewrite or remove:

- a last clause that is a cryptic flourish and adds no information, such as
  "The rate is the point.", where the reader cannot tell what the rate is for,
  or a noun phrase used as a verdict without saying what it means;
- a pronoun the reader has to resolve where two nouns compete;
- a compressed clause, stacked metaphor or joke that hides the instruction;
- dialogue that neither answers the question it was asked nor changes the
  situation, or that merely restates the prompt or repeats a clue already
  visible in the room (A3);
- an epithet or catchphrase beyond the single recurring phrase A1 allows, or a
  sentence rhythm repeated until it tires the reader;
- a teaching line where too many clauses separate the formal term from its gloss
  or example;
- a hint or puzzle line that is clear about the verb but vague about the goal,
  or the reverse;
- a flat line where a concrete detail would cost the same words.

Voice, dialect, dry humour and period pastiche are not awkwardness, and setup,
texture and landing sentences still earn their place (§2). Do not remove a clue
or a teaching fact to shorten a sentence. Clarity outranks brevity, and the
prime directive outranks every rule except the harm floor (§8). A finding under
this heading names the exact text, what the reader stumbles on, and a
replacement that keeps the voice and any clue content.

### Tonal modes

All text is second person, present tense, British English, in one deadpan
register. That register has two tonal modes, selected by context rather than
mixed at random:

| Mode                          | Where it applies                                 | Example shape                                                   |
| ----------------------------- | ------------------------------------------------ | --------------------------------------------------------------- |
| Comic and whimsical (default) | Rooms, traversal text, most NPCs, absurd options | Daft machinery delivered straight; Looney-Tunes-level peril     |
| Ominous                       | Key nodes and digital-death threats              | "A bright 'well done' lands a beat before the deletion notice." |

Every mode stays in voice and is read with §2, §8, §9 and §10 of this document.
Character voice is the exception to the modes: what a character says and how
they say it is recorded in the owning card's `authoring:` block, and
[npcs.md §Profile depth](../developer/npcs.md#profile-depth) owns how an
approved voice becomes a profile.

### Markdown affordance formatting (N10)

Player-facing prose is rendered as constrained Markdown
([application-and-ui.md §6.1](../developer/application-and-ui.md#61-event-to-view-mapping)).
Styling describes an affordance, not a taxonomy: it gives one precedence rule
when a noun is also a door or a person, matches the parser's command families,
and can be taught in `help`.

A room description marks a person with `${npc:<actor-id>}` and a thing with
`${item:<item-id>}`. The marker replaces the noun alone, leaving its article and
adjectives as ordinary prose. Only `rooms[].description` takes markers. Item
descriptions, dialogue, hints, quizzes and Help keep the Markdown rules below.
Scenery keeps `**bold**`; exits carry no styling, because wayfinding is the
generated location line. No exit or scenery marker exists.

The resolved name prints as authored. Only at the start of a description or
after a full stop, exclamation mark or question mark followed by whitespace does
its first letter become a capital. A marker in the middle of a sentence keeps its
authored case.

Outside room descriptions, and for scenery inside them, the styles are:

| Style               | Meaning                                    | Commands it advertises                               |
| ------------------- | ------------------------------------------ | ---------------------------------------------------- |
| `**bold**`          | A thing the player can handle              | `examine`, `take`, `use`, `open`, `put`              |
| `***bold italic***` | A person the player can address            | `talk-to`, numbered menu pick, `bye`, `give`, `show` |
| `*italic*`          | Only the note on a generated location line | None                                                 |
| Plain               | Scene, atmosphere, abstract nouns          | None                                                 |

A room description carries no italic direction span: a way through is never
styled inside a sentence, and the generated location line carries the
wayfinding. A noun that is both a thing and a way through is styled once, as
the thing:

```text
The **east door** is bolted.
A **port label** on the east socket reads LIVE.
```

Do not stack `***` on a door or scenery; bold italic marks a person alone.

In a room description, every interactable is styled on its first mention,
non-interactables are not styled, and the number of spans is set by the room
rather than a cap.

Guardrails:

1. **Resolvable spans only.** A marker ID must name a declared actor or item. In
   authored prose, a bold span must resolve through an item name or alias, an
   actor name or alias, or a scenery entry, and any italic span must name a
   direction the room accepts, even if the exit is currently gated. Descriptions
   normally carry no italic: wayfinding is the generated location line. Bold
   must never promise an `EXAMINE` that fails. The generated location line is an
   index, not authored prose, so this guardrail does not bind its direction
   labels.
2. **First mention only.** Mark or style a noun on its first mention in a room
   entry or message; repeat mentions are plain.
3. **No rhetorical emphasis.** No `*very*`, no `**never**` and no bold for
   shouting. Rewrite a sentence that needs stress; the cues stay unambiguous.
4. **Formatting supplements presence.** Every styled noun still sits in a
   physical clause; no "Items here:" lists or labels standing in for prose
   ([§11](#11-pattern-log-living)).
5. **No styles in titles, names, aliases, topic prompts or quoted speech.**
   Dialogue stays in quotation marks. Inline code inside speech is allowed when
   an NPC dictates code or a value.
6. **No emphasis in hints, quiz prompts, quiz options or quiz explanations.**
   Inline code, lists, tables and fences are enough; emphasis must not cue an
   answer.
7. **Accessibility does not depend on styling.** Screen readers flatten bold
   and italic and do not announce colour or weight, so each cue is additional and
   the words carry the meaning. An entity gets no aria label or screen-reader-only
   text.

Where each format belongs:

| Context                   | Paragraphs                                  | Emphasis / markers                                                                                                                                               | Inline code              | Lists                                         | Tables                                                                   | Fences                                                     | Links                             |
| ------------------------- | ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------ | --------------------------------------------- | ------------------------------------------------------------------------ | ---------------------------------------------------------- | --------------------------------- |
| Room description          | Yes                                         | ID markers for interactables; `**bold**` scenery                                                                                                                 | Sparingly                | No                                            | No                                                                       | No                                                         | No                                |
| Generated location line   | No                                          | `**Direction:**` labels the direction; destination name is plain; optional `*note*` is italic. This is an index, not prose, so italic here is not a way through. | No                       | No                                            | No                                                                       | No                                                         | No                                |
| Item or actor description | Yes                                         | Yes                                                                                                                                                              | Yes                      | Yes when it teaches, otherwise sparingly      | Reference objects, or a teaching comparison                              | ASCII diagram when it teaches                              | No                                |
| NPC dialogue or node text | Yes                                         | No                                                                                                                                                               | Yes, for code and values | Yes in a teachable reply, otherwise sparingly | Yes in a teachable reply                                                 | Machine readouts, or an ASCII diagram in a teachable reply | No                                |
| Hint                      | Yes                                         | No                                                                                                                                                               | Yes                      | Yes, for steps                                | Yes, for comparisons                                                     | Yes, for code                                              | No                                |
| Quiz prompt and options   | Prompt yes; options no                      | No                                                                                                                                                               | Yes, for expressions     | No                                            | Prompt only, for a table the player completes or reads; never in options | No                                                         | No                                |
| Quiz explanation          | Yes                                         | No                                                                                                                                                               | Yes                      | Yes                                           | Yes                                                                      | Yes                                                        | No                                |
| Help, title and credits   | Yes                                         | Group headings and the legend                                                                                                                                    | Yes, for syntax          | Yes                                           | Directions if useful                                                     | No                                                         | GitHub Pages only, when requested |
| Anywhere                  | No raw HTML, no images, no decorative rules |                                                                                                                                                                  |                          |                                               |                                                                          |                                                            |                                   |

A **teachable reply** or **teaching item text** is one whose job is to teach or
clarify a topic point (see [Teachable interactions](#teachable-interactions)).

**Links.** The renderer permits only the GitHub Pages site
`https://h-arnold.github.io/CompSciQuest/` and paths beneath it. Links are
allowed by the renderer but must not appear in content unless the user explicitly
requests one; the default is no links. Link text is descriptive, never a bare URL
or "click here", and a link is never required to understand or solve anything.
Disallowed links render as plain label text.

Content headings start at `###`, because `##` is reserved for the location
heading in the transcript ([application-and-ui.md §6.1](../developer/application-and-ui.md#61-event-to-view-mapping)).

### Teachable interactions

A teachable interaction is any reply, item text, quiz explanation or hint whose
job is to teach or clarify a topic point. An NPC's lesson chain, an item whose
examine text explains its concept and a quiz explanation teach the topic. A
hint level or a fallback clarifies a point already taught. In both jobs the
teaching comes first. The prime directive already puts clarity above brevity.
In a teachable interaction it outranks voice as well.

- **Teaching content and clarity come first.** The interaction must be
  complete, correct and clear before anything else about it is judged. Voice,
  humour and brevity never truncate, garble or displace the teaching. A reply
  that is charming but incomplete, or accurate but confusing, fails.
- **Work the voice in around the teaching.** The character delivers the
  explanation in their own words and the framing may carry the joke, but every
  fact survives in the order the learner needs it. Voice is the wrapper, never
  the content.
- **Match or exceed the Teacher guidance.** Read the topic's **Teacher
  guidance** section in `docs/exam-specs/wjec-unit1.md` directly rather than a
  second-hand summary, and teach to at least its depth. The amplification verbs
  set the ceiling ("should know" versus "should be aware of"). One reply still
  carries one takeaway (A4), so depth is a property of the topic's teaching
  chain: the replies, item text and quiz explanations that together deliver it.
  A hint stays inside H2 and never becomes the topic's only full explanation.
- **Correct or clarify the guidance where it is garbled.** The Unit 1 teacher
  guidance has not been rigorously copy edited. Where its worked examples break
  mid-calculation, its arithmetic contradicts its own rules, its markup is
  broken or its terminology drifts, teach the coherent correction. Record what
  was corrected and why in the card's `authoring:` evidence note. `pck-reviewer`
  verifies corrections against the guidance's own definitions under
  `PCK-TEACH`. Never reproduce the garbled version for the sake of fidelity.
- **Choose the clearest structure.** Use prose, bulleted or numbered lists,
  tables and ASCII diagrams wherever the structure explains better than
  sentences alone. Lists suit ordered procedures. Tables suit comparisons.
  Fenced blocks suit ASCII diagrams, such as a place-value ladder or a worked
  sum with carries. The
  structure stays diegetic (N3): the character presents the table or diagram as
  a thing in the world they show, print or chalk up. Plain prose remains right
  for a short point. Structure is a tool, not an obligation.
- **Room descriptions stay under N8.** A room that cues a topic keeps its
  two-paragraph prose shape. The formats above belong to teachable
  interactions, not to room prose.

**Example:** The capacity auditor stamps a storage ladder into your notebook:

> "The machine counts in twos, and the ladder runs like this."
>
> | Unit     | Equivalent      |
> | -------- | --------------- |
> | byte     | 8 bits          |
> | kilobyte | 1,024 bytes     |
> | megabyte | 1,024 kilobytes |
> | gigabyte | 1,024 megabytes |
>
> "Each row up, times by 1,024. Every time."

The table carries the comparison and the voice frames it. The guidance's own
storage table carries a copy-paste slip in its Equivalent column from the
gigabyte row up, so the card teaches the corrected ladder and the evidence note
says so.

**Non-example:** "The machine counts in twos, my love, in units you would
scarcely believe. Ask me again when the shelves are sealed." That is voice
displacing teaching. Equally wrong is reproducing the guidance's broken worked
example verbatim because it is the source.

## 3. Comic mode

- The world is whimsical and slightly absurd. Monty Python, Terry Pratchett and
  _Futurama_ are the compass for timing, staging and tone.
- Ridiculous, over-the-top cartoon violence is encouraged and expected. The
  ceiling is a Looney Tunes gag: improbable, elastic and consequence-free beyond
  the joke itself. Nothing approaches realistic injury or suffering.
- Favour exaggerated reactions, improbable machinery and daftness delivered
  deadpan. The fun is in the situation, not in a pun that stops the story to
  congratulate itself.

**Example:** "The printer has developed opinions. It prints one sheet, eats the
next, and burps a cloud of toner at anyone who calls it a peripheral device."

**Non-example:** A lingering description of a creature in pain, or a "joke" that
depends on a real person's suffering. If it would not sit comfortably in a
cartoon, it does not go in the game.

## 4. Stakes and difficulty

- Challenges carry real jeopardy. They must not be too easy, and the outcome
  must never feel bland or anodyne. Failure stings.
- **Hard means reasoning, not obscurity.** Difficulty comes from applying
  knowledge — AO2 and AO3 thinking — never from hiding information the player
  could not reasonably find.
- Fairness still holds: two discoverable clues on every gate (N6), hint ladders
  that nudge rather than reveal (H2/H3), unlimited retries and no timer (P5).
  A challenge is hard because it asks the player to think, not because it lies.
- Failure costs a life and a comic indignity. It never resets topic or puzzle
  progress (P5, H1).
- An area earns attention through its arc (N11 in
  [world-design.md](world-design.md#area-narrative-arcs-n11)): a problem the
  player can name and care about before any gate is met.

**Example:** A puzzle asks the player to route a signal through the correct bus
using two clues found earlier; getting it wrong costs a life and sends them back
to the level start wiser than before.

**Non-example:** A locked exit whose clue is a single word buried in the third
sentence of a room the player has no reason to revisit. That is obscurity, and
N6 forbids it.

## 5. Consequences

- `change-lives` is the only mechanical harm. The comic trimmings below are
  flavour unless a joke item is explicitly lost.
- **Save games:** a save game may be threatened, shattered or "deleted" only as
  an in-fiction prop. `compsciquest:save:v1` is fixed by `storage-schema.md` §2 and
  is never touched. A "save crystal" can break; the real save cannot.
- **Comic Sans MS:** a valid and welcome casualty, described in prose only. There
  is no HTML or CSS, so the font can be a cursed cartridge, a cursed poster or a
  villain, but it is never actually rendered.
- **Joke items:** a dedicated expendable item may genuinely be removed from
  inventory with `remove-item`, provided it is registered as expendable in the
  owning item card's `authoring:` block, is required by no puzzle and its loss
  cannot strand the player.
- **Cute animals:** peril is cartoonish and reversible. H1 forbids lasting harm,
  so a duck can explode into glitter and be perfectly fine in the next room.

**Example:** "The Comic Sans cartridge cracks. A small puff of pink smoke escapes
and the caretaker mutters something unrepeatable. You are back at the lab door,
one life lighter, with every puzzle exactly as you left it."

**Non-example:** "Your save has been permanently deleted. Start again." That is
not a cartoon consequence; it is a broken promise and a direct breach of §8.

## 6. Absurd options

- Absurd options are occasionally presented to the player. The editor decides
  when and how often, and coordinates them across areas; there is no fixed
  quota. They are comic detours, not mandatory gates.
- **Do not flag them.** The choice is written in ordinary in-world language,
  using verbs and nouns from the brief and approved cards, with no warning label and no
  "are you sure?". The absurdity must be obvious from the option itself. If a
  reader cannot tell it is ridiculous, rewrite the option — do not annotate it.
- Choosing one costs a life and triggers a severe, hilarious but bounded
  comeuppance. "Severe" means maximum comic indignity, not maximum mechanical
  loss. H1 and P5 still apply: no progress loss, no real save damage, no puzzle
  phase reset.
- The punishment is delivered entirely in-world, by a character or the
  situation (§9).

**Example:** Among three ordinary exits there is a biscuit tin with a handle
labelled ABSOLUTE UNIT. Taking it leads to a spectacular, entirely deserved
Humiliation involving a mop and a very unimpressed caretaker, and a life lost.

**Non-example:** "Warning: the following option is a joke. Do not choose it."
That removes the joke. Equally bad is an absurd option built from an
unregistered noun, which turns it into the guess-the-noun trap N6 forbids.

## 7. NPCs and voice

A character's voice is a creative decision: role, motivation, register,
recurring phrases and area-specific variations are recorded in the owning
actor card's `authoring:` block
([npcs.md §Profile depth](../developer/npcs.md#profile-depth)), and the tonal
modes above colour every mode of speech.
[npcs.md §Authoring conversation rules](../developer/npcs.md#authoring-conversation-rules-a)
owns how an approved voice becomes a profile and authored lines, including its
[Voice and temperament](../developer/npcs.md#voice-and-temperament) section.
Every conversational input resolves in character (T1) and teaching beats stay
diegetic (N3).

### Menu labels in the pupil's voice

A numbered conversation option is the short line the pupil says to the actor.
It is written inside parentheses in the authored `prompt`. It follows the same
plain English, readability and harm floor rules as other player facing text and
carries no Markdown styling. It is not a place for NPC voice or fourth wall
commentary. The parenthesised line is the transcript suggestion and the menu
shows the same words without parentheses. The authoring rule is
[npcs.md T6](../developer/npcs.md#technical-conversation-rules-t).

## 8. Harm floor

- No sexual content; no slurs; no gore or realistic cruelty; no real-world
  atrocity gags; and no use of Welsh language or culture as the target of a joke.
- Peril falls on fictional creatures, objects and the player's cartoon avatar —
  never on the reader.
- This floor overrides every other principle in this document, including the
  full range of NPC targets recorded in
  [npcs.md §Voice and temperament](../developer/npcs.md#voice-and-temperament).

## 9. Fourth wall

- The world is fully self-contained. Characters never comment on the parser, the
  save file, the engine, the score panel or the fact that this is a revision
  game.
- Even absurd-option punishments stay in-world (§6). A character may be
  humiliated by the situation; the reader is never addressed.
- This sits alongside T1 and A5: no "parser error" phrasing and no out-of-character
  defaults.

**Scoped tutorial exception.** The Assistance Ward is the game's controls
tutorial, and its lesson topics may name the controls they teach, including the
save, load, download, import and restart commands and the lives and score terms
tied to them. Those controls are the subject of the lesson, so this section is
read with that exception inside the ward. The ward default and every other area
keep this section unchanged. The authorised topics and the scope are pinned in
the ward npcs card's `authoring.conventions`
([npcs.yaml](assistance-ward/npcs.yaml)): the authorised lesson-topic list,
including the quiz handoff and the calibration checklist, and the pinned menu
order.

**Non-example:** "Nice try — the author never planned for that." Fun in a
different game; forbidden here.

## 10. Welsh references

- Weave subtle Welsh references into the world where appropriate: place and
  character names, turns of phrase and small cultural details. Sprinkle them
  across areas; one area may carry more if the premise supports it.
- Keep them accurate and unobtrusive. They enrich the setting; they are not a
  lesson, an exotic prop or the punchline of a joke (§8).
- A Welsh detail never displaces a formal technical term. The spec remains the
  authority for all course facts.

**Example:** A caretaker greets the player with a cheerful "Bore da" before
getting on with the actual business of the room.

**Non-example:** A Welsh-speaking character who exists only to be mocked for
how they talk — §8 forbids making the language or its speakers the joke target.

## 11. Pattern log (living)

The editor records themes, trends and patterns the user likes so they can be
reused deliberately. An entry is added when something recurs and the user has
reacted positively to it — never on the strength of a single hunch.

Each entry carries a status, a first-noticed location, why it works, an example,
a non-example and the briefs it should inform:

```md
### <pattern name>

- Status: provisional | confirmed
- First noticed in: <card path or batch>
- Why it works: <one or two sentences>
- Example: <accepted text or device>
- Non-example: <what went wrong when it was overdone>
- Use in: <brief IDs or areas>
```

`provisional` entries are observations only and do not drive briefs. `confirmed`
entries are cited in writer briefs alongside the relevant rule IDs. The editor
reviews the log after each approved batch and asks the user to confirm anything
worth promoting.

### Flair before the fact

- Status: confirmed
- First noticed in: `hints.yaml` and arrival and NPC prose.
- Why it works: one concrete sensory or character beat before the technical payload
  gives the reader a reason to stay; the term still carries the marks and the gloss
  still carries the meaning (§2). It also stops the "not X, but Y" frame becoming
  the world's default rhythm.
- Example: "One paper finger taps the mark beside your name." The beat closes
  the `room-arrival` description, ahead of the generated location line that
  carries the wayfinding.
- Non-example: "It offers an east route, not a door." / "The machine offers routes
  through the work, not around it." The contrast does all the work and the scene
  stays flat.
- Use in: all room, NPC and quiz-message prose.

### Presence, not labels

- Status: confirmed
- First noticed in: seven Switchyard rooms whose resident item or NPC was absent
  from the room description, including `room-switch-floor` and `room-hex-deck`.
- Why it works: `describeRoom()` emits only the room title and description, so the
  prose is the player's only in-world way to find an interactable. A registered noun
  in a physical clause, and an NPC doing something in the scene, make them
  discoverable without a menu or an out-of-character label.
- Example: "A brass gauge hangs by the belt, needle at red. The foreman checks the
  clicks." — the player has two things to try, with no "Items here" line.
- Non-example: "Items here: switch gauge, foreman. You can talk to the foreman."
  That is a labelled inventory, not a world (N3, §9).
- Use in: all room descriptions. Keep H1 telegraph strings and N6 clue strings
  byte-identical. Room length follows N8 in
  [areas.md](../developer/areas.md#write-the-room-first): at most two paragraphs,
  usually 200–300 words, with extra detail where the area warrants it.
- Formatting supplements presence
  ([N10](#markdown-affordance-formatting-n10)): a styled noun still sits in a
  physical clause, and no "Items here:" list or styled label stands in for
  prose. Screen readers flatten emphasis, so the words must work without it.

### Cross room concept links

- Status: provisional
- First noticed in: the Relay Tower reauthoring brief.
- Why it works: one decision so far, not yet through a playtest, so this is an
  observation rather than a confirmed pattern. A resident may send the player to
  another room to connect two spec topics. Teaching and retrieval are then not
  confined to that actor's own room.
- Example: a `room-mark-racks` resident sends the player back to the earlier
  `room-counting-deck` to connect a stored character code to the binary pattern
  taught there. The trip teaches a real link between
  `character-representation` and `number-conversion`. The receiving puzzle prose
  still names only its ancestors.
- Non-example: sending the player to an earlier room to fetch a token that opens
  a gate back in the current room. Nothing is taught about how the two topics
  connect. That is a fetch errand, not a concept link.
- Use in: Relay Tower room, NPC and puzzle cards. Seven concept link quests are
  authored in the accepted cards. The pattern stays provisional until W7
  playtest.

Additional constraints for a cross room task:

- Teach a real link between two spec topics from
  `docs/exam-specs/wjec-unit1.md`. A fetch errand is not a concept link. A topic
  the spec does not assess at Unit 1 is not a teaching or retrieval target.
- Send the player only to a room earlier in the pinned room chain, so the trip
  cannot softlock a gate.
- Keep the receiving puzzle prose to ancestor plot points only
  ([N7](../developer/puzzles.md#4-puzzle-dependency-graph)).
- Keep two discoverable clues on every gate
  ([N6](../developer/areas.md#write-the-room-first)).
- Fixture led actions are authored as `targetedUses` rows; their shape is owned by
  [content-toolchain.md §2](../developer/content-toolchain.md#2-authoring-format).
  Keep the item and its target as registered nouns.
