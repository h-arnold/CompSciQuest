# Narrative principles

These principles govern readability, register, humour and consequences in all
game text. The [prime directive](#prime-directive) outranks every rule except the
[harm floor](#7-harm-floor).

## Prime directive

**A 12 year old reader with basic inference skills understands every passage
after one reading.** They never work out what a sentence must mean, fill in a
missing step or guess at an unusual word. All prose must be easy and enjoyable to
read. Students will not revise if the writing, storyline or narrative fails to
engage them. This goal outranks every rule below except the harm floor, which
always comes first.

**Clarity wins over brevity.** When the two compete, take the longer version:
three plain sentences beat one compressed sentence with odd word choices. This is
about understanding the text, not the difficulty of the task, so it never
justifies padding, a repeated clue or an easier puzzle.

In player facing prose only, do not use semicolons, dashes or em dashes.
Hyphenated compounds such as "9th-century" and "eight-pointed" are allowed.
Prefer full stops, and rewrite rather than joining clauses with a comma splice or
a chain of "and".

## 1. Authority and rule IDs

[wjec-unit1.md](../exam-specs/wjec-unit1.md) is the authority for every course
fact. A joke never changes a definition, an example, a number or a spec depth
("should know" versus "should be aware of"). A joke that teaches a wrong fact is
a `PCK-ACC` blocker.

Cross-cutting rules live with the document that owns their subject:

| IDs        | Subject                                     | Owner                                                                                                                                                                                            |
| ---------- | ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| N1–N3, N11 | Premise, key-node spine, pillars, area arcs | [world-design.md](world-design.md)                                                                                                                                                               |
| N4, N5     | Register, command feedback                  | This document and [areas.md](../developer/areas.md)                                                                                                                                              |
| N9         | Clarity                                     | This document                                                                                                                                                                                    |
| N6, N8     | Fair gates, prose length                    | [areas.md](../developer/areas.md) (N6 also [puzzles.md](../developer/puzzles.md))                                                                                                                |
| N7         | Puzzle design                               | [puzzles.md](../developer/puzzles.md)                                                                                                                                                            |
| N10        | Player-facing Markdown                      | [application-and-ui.md §6.2](../developer/application-and-ui.md#62-authored-markdown-affordances-n10)                                                                                            |
| A, T       | NPC conversation                            | [npcs.md](../developer/npcs.md)                                                                                                                                                                  |
| H          | Hazards and hints                           | [hazards.md](../developer/hazards.md), [hints.md](../developer/hints.md)                                                                                                                         |
| P          | Coverage and quizzes                        | [coverage-rules.md](../developer/coverage-rules.md), [combat.md](../developer/combat.md), [application-and-ui.md §10](../developer/application-and-ui.md#10-scoring-with-many-puzzles-per-topic) |
| D          | YAML authoring                              | [content-toolchain.md](../developer/content-toolchain.md)                                                                                                                                        |
| V          | Editor and play-tester checks               | The `content-editor` and `play-tester` instructions                                                                                                                                              |

If a principle and a rule disagree, the rule wins and the editor escalates rather
than choosing silently. The prime directive is the exception: its readability rule
outranks any length or brevity rule, while the harm floor still comes first.

Rule IDs are glossed where they first matter below. Follow the owner above for the
full rule.

## 2. Register and voice

- Use the full, precise technical term from the Unit 1 teacher guidance. On
  **first use**, pair it with a short plain-English gloss in apposition; after that
  the term stands alone. The term carries the marks, the gloss carries the
  meaning, and neither is padded.
- Write in second person, present tense and one consistent deadpan register (N4).
  Failed commands, unknown topics and hint text stay in voice; a card that drifts
  is a major finding.
- Each conditional text variant stands alone in that voice. A variant may be
  the first text the player reads for the field, so it carries its full sense
  without the base prose and avoids wording that only makes sense against the
  base, such as "still" or "no longer" measured against text never read.
  [areas.md §7](../developer/areas.md#7-card-format) owns when a variant is
  allowed at all.
- Every submitted command produces text. Failure text gives new information (a
  clue, a sensory detail, a character reaction), never a bare "you can't" or
  "nothing happens", including `use` on the wrong target and `answer` outside a
  quiz (N5). A response may use a setup sentence and a landing sentence; not every
  sentence needs its own clue.
- A 12 year old reader can identify the point of the reply or passage and its
  bearing on the situation without authoring vocabulary or engine knowledge. A
  sentence may be setup, texture or a character beat, but the passage as a whole
  must be clear. Merely restating an instruction, listing global mechanics or
  exposing design constraints is a major finding (N9).
- Avoid repeated sentence structures and writing effects, especially clichés such
  as "It's not X, it's Y". Use a statement of what something is not at most once
  per area, and never twice in one passage.
- **A world term rides with the formal term.** On first use, pair the world's name
  with the technical term: "the rogue thread, the mill's name for the **rogue
  value**, reads −1". After the pairing either may lead, but quizzes, hint targets
  and coverage evidence always use the formal term, so the world is never the only
  route to the marks.
- **Explain craft and cultural vocabulary in passing.** Where a pupil may not know
  a word (warp, weft, shed, selvedge, heddle, carthen, paned), the area, items or
  NPC conversation gives a one-clause, deadpan explanation on first use, never a
  lesson (N8 discipline applies). It never displaces a technical term or becomes
  the joke. The Zone A glossary in
  [rooms.yaml](1-4-programming-constructs/rooms.yaml)
  (`definition.authoring.glossary`) is the mill's working list.

**Example:** "The fetch-decode-execute cycle, which fetches an instruction, decodes
it and then carries it out, has stalled mid-step. The control unit is still
pointing at the same empty slot."

**Non-example:** "The FDE cycle is sort of like a tiny assembly line in the brain
of the computer, if you think about it." The shorthand is imprecise, the gloss
never names the formal term and the sentence eats space without teaching.

World richness belongs to room authoring:
[areas.md §World richness and examinables](../developer/areas.md#world-richness-and-examinables)
owns examinable props, `portable`, in-world refusals and the "Presence, not labels"
pattern. Room prose length follows
[areas.md N8](../developer/areas.md#write-the-room-first).

### Readability check (N9)

This is the practical test of the [prime directive](#prime-directive). Read each
passage back and rewrite or remove anything that fails it:

- a final clause that is a cryptic flourish with no information, such as "The rate
  is the point." when the reader cannot tell what the rate is for, or a noun phrase
  used as a verdict without saying what it means;
- a pronoun the reader must resolve where two nouns compete;
- a compressed clause, stacked metaphor or joke that hides the instruction;
- dialogue that neither answers the question nor changes the situation, or that
  restates the prompt or repeats a visible clue (A3);
- an epithet or catchphrase beyond the one recurring phrase A1 allows, or a
  sentence rhythm repeated until it tires;
- a teaching line with too many clauses between the formal term and its gloss or
  example;
- a hint or puzzle line that is clear about the verb but vague about the goal, or
  the reverse;
- a flat line where a concrete detail would cost the same words.

Voice, dialect, dry humour and period pastiche are not awkwardness; setup,
texture and landing sentences still earn their place. Never remove a clue or
teaching fact to shorten a sentence. A finding names the exact text, what the
reader stumbles on, and a replacement that keeps the voice and any clue content.

### Tonal modes

All text is second person, present tense, British English, in one deadpan
register: the delivery is flat and the joke is played straight. The register has
two tonal modes, chosen by context rather than mixed at random:

| Mode                          | Where it applies                                 | Example shape                                                   |
| ----------------------------- | ------------------------------------------------ | --------------------------------------------------------------- |
| Comic and whimsical (default) | Rooms, traversal text, most NPCs, absurd options | Daft machinery delivered straight; Looney-Tunes-level peril     |
| Ominous                       | Key nodes and digital-death threats              | "A bright 'well done' lands a beat before the deletion notice." |

Every mode stays in voice and is read with the readability check, the
[harm floor](#7-harm-floor) and the [fourth wall](#8-fourth-wall) rule.
Character voice is the exception: what a character says and how they say it is
recorded in the owning card's `authoring:` block, and
[npcs.md §Profile depth](../developer/npcs.md#profile-depth) owns how an approved
voice becomes a profile.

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

## 4. Consequences

- `change-lives` is the only mechanical harm. The comic trimmings below are
  flavour unless a joke item is explicitly lost.
- **Save games:** a save game may be threatened, shattered or "deleted" only as an
  in-fiction prop. `compsciquest:save:v1` is fixed by `storage-schema.md` §2 and is
  never touched. A "save crystal" can break; the real save cannot.
- **Comic Sans MS:** a valid and welcome casualty, described in prose only. There
  is no HTML or CSS, so the font can be a cursed cartridge, poster or villain, but
  it is never actually rendered.
- **Joke items:** a dedicated expendable item may genuinely be removed with
  `remove-item`, provided it is registered as expendable in the owning item card's
  `authoring:` block, is required by no puzzle, and its loss cannot strand the
  player.
- **Cute animals:** peril is cartoonish and reversible. H1 forbids lasting harm, so
  a duck can explode into glitter and be perfectly fine in the next room.

**Example:** "The Comic Sans cartridge cracks. A small puff of pink smoke escapes
and the caretaker mutters something unrepeatable. You are back at the lab door,
one life lighter, with every puzzle exactly as you left it."

**Non-example:** "Your save has been permanently deleted. Start again." That is
not a cartoon consequence; it is a broken promise and a direct breach of the harm
floor.

## 5. Absurd options

- Absurd options are comic detours, never mandatory gates. The editor decides
  when and how often they appear and coordinates them across areas; there is no
  fixed quota.
- **Do not flag them.** The choice uses ordinary in-world language, with verbs and
  nouns from the brief and approved cards, and no warning label or "are you
  sure?". The absurdity must be obvious from the option itself. If a reader cannot
  tell it is ridiculous, rewrite the option rather than annotating it.
- Choosing one costs a life and triggers a severe, hilarious but bounded
  comeuppance. "Severe" means maximum comic indignity, not maximum mechanical
  loss. H1 and P5 still apply: no progress loss, no real save damage, no puzzle
  phase reset.
- The punishment is delivered entirely in-world, by a character or the
  situation ([fourth wall](#8-fourth-wall)).

**Example:** Among three ordinary exits is a biscuit tin with a handle labelled
ABSOLUTE UNIT. Taking it leads to a spectacular, entirely deserved humiliation
involving a mop and a very unimpressed caretaker, and a life lost.

**Non-example:** "Warning: the following option is a joke. Do not choose it." That
removes the joke. Equally bad is an absurd option built from an unregistered noun,
which turns it into the guess-the-noun trap N6 forbids.

## 6. NPCs and voice

A character's voice is a creative decision: role, motivation, register, recurring
phrases and area-specific variations are recorded in the owning actor card's
`authoring:` block ([npcs.md §Profile depth](../developer/npcs.md#profile-depth)),
and the tonal modes above colour every mode of speech.
[npcs.md §Authoring conversation rules](../developer/npcs.md#authoring-conversation-rules-a)
owns how an approved voice becomes a profile and authored lines, including its
[Voice and temperament](../developer/npcs.md#voice-and-temperament) section. Every
conversational input resolves in character (T1) and teaching beats stay diegetic
(N3).

### Menu labels in the pupil's voice

A numbered conversation option is the short line the pupil says to the actor,
written inside parentheses in the authored `prompt`. It follows the plain English,
readability and harm floor rules of other player facing text and carries no
Markdown styling. It is not a place for NPC voice or fourth wall commentary. The
parenthesised line is the transcript suggestion; the menu shows the same words
without parentheses. The authoring rule is
[npcs.md T6](../developer/npcs.md#technical-conversation-rules-t).

## 7. Harm floor

- No sexual content, no slurs, no gore or realistic cruelty, no real-world
  atrocity gags, and no use of Welsh language or culture as the target of a joke.
- Peril falls on fictional creatures, objects and the player's cartoon avatar,
  never on the reader.
- This floor overrides every other principle in this document, including the full
  range of NPC targets recorded in
  [npcs.md §Voice and temperament](../developer/npcs.md#voice-and-temperament).

## 8. Fourth wall

- The world is fully self-contained. Characters never comment on the parser, the
  save file, the engine, the score panel or the fact that this is a revision game.
- Even absurd-option punishments stay in-world. A character may be humiliated by
  the situation; the reader is never addressed.
- This sits alongside T1 and A5: no "parser error" phrasing and no
  out-of-character defaults.

**Scoped tutorial exception.** The arrival interface and the Assistance Ward
are the game's controls tutorial, and their lesson topics may name the controls
they teach, including the save, load, download, import and restart commands and
the lives and score terms tied to them. Those controls are the subject of the
lesson, so this section is read with that exception in those two areas. The ward
default, the arrival default and every other area keep this section unchanged.
One static arrival block sits above the two-step guidance cap and shows the
`talk-to ai` step, `south` and `east` together at the first screen. The scoped
exception also covers the ward's six recovery handover replies and the item
success, unlock and use texts that name only the next command. The authorised
topics and scope are pinned in the two cards' `authoring.conventions`
([entry-interface/npcs.yaml](entry-interface/npcs.yaml),
[assistance-ward/npcs.yaml](assistance-ward/npcs.yaml)), including the ward's
quiz handoff, calibration checklist and menu order.

**Non-example:** "Nice try, the author never planned for that." Fun in a different
game; forbidden here.

## 9. Welsh references

- Weave subtle Welsh references into the world where appropriate: place and
  character names, turns of phrase and small cultural details. Sprinkle them
  across areas; one area may carry more if the premise supports it.
- Keep them accurate and unobtrusive. They enrich the setting; they are not a
  lesson, an exotic prop or the punchline of a joke (the harm floor still applies).
- A Welsh detail never displaces a formal technical term. The spec remains the
  authority for all course facts.

**Example:** A caretaker greets the player with a cheerful "Bore da" before
getting on with the actual business of the room.

**Non-example:** A Welsh-speaking character who exists only to be mocked for how
they talk. The harm floor forbids making the language or its speakers the joke
target.

## Related contracts and records

- [Pattern log](pattern-log.md) records prose patterns and their status, with the
  constraints that follow from them.
- [Teachable interactions](teachable-interactions.md) owns how a reply, item text,
  quiz explanation or hint teaches a topic point.
- [application-and-ui.md §6.2](../developer/application-and-ui.md#62-authored-markdown-affordances-n10)
  owns player-facing Markdown (N10).
