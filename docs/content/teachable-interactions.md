# Teachable interactions

**Key question:** is the information clear enough that a player with no prior
Computer Science knowledge could understand what is taught?

A teachable interaction is any reply, item text, quiz explanation or hint whose
job is to teach or clarify a topic point. An NPC lesson chain, an explanatory
item or a quiz explanation teaches the topic. A hint level or fallback clarifies
a point already taught. In both jobs the teaching comes first.

## Teaching first

- **Teaching content and clarity come first.** The interaction must be complete,
  correct and clear before anything else about it is judged. Voice, humour and
  brevity never truncate, garble or displace the teaching, and the character
  explains in their own words with the framing carrying the joke only around
  facts that survive in the order the learner needs it: voice is the wrapper,
  never the content. A reply that is charming but incomplete, or accurate but
  confusing, fails.

## Teach to the guidance depth

- **Match or exceed the Teacher guidance.** Read the topic's **Teacher guidance**
  section in `docs/exam-specs/wjec-unit1.md` directly rather than a second-hand
  summary, and teach to at least its depth. The amplification verbs set the
  ceiling ("should know" versus "should be aware of"). One reply still carries
  one takeaway (A4), so depth is a property of the topic's teaching chain: the
  replies, item text and quiz explanations that together deliver it. A hint stays
  inside H2 and never becomes the topic's only full explanation.

## Correct garbled guidance

- **Correct or clarify the guidance where it is garbled.** The Unit 1 teacher
  guidance has not been rigorously copy edited. Where its worked examples break
  mid-calculation, its arithmetic contradicts its own rules, its markup is broken
  or its terminology drifts, teach the coherent correction. Record what was
  corrected and why in the card's `authoring:` evidence note. `pck-reviewer`
  verifies corrections against the guidance's own definitions under `PCK-TEACH`.
  Never reproduce the garbled version for the sake of fidelity.

## Structure that teaches

- **Choose the clearest structure.** Use prose, bulleted or numbered lists, tables
  and ASCII diagrams wherever structure explains better than sentences alone:
  lists for ordered procedures, tables for comparisons, fenced blocks for ASCII
  diagrams such as a place-value ladder or a worked sum with carries. The
  structure stays diegetic (N3): the character presents it as something in the
  world they show, print or chalk up. Plain prose remains right for a short point.
  Structure is a tool, not an obligation.
- **Room descriptions stay under N8.** A room that cues a topic keeps its
  two-paragraph prose shape. The formats above belong to teachable interactions,
  not to room prose.

**Example:** The capacity auditor stamps a storage ladder into your notebook:

> "A computer is a set of switches, and each switch is either on or off. We write
> on as 1 and off as 0, so every whole number uses just those two digits. That is
> binary, the base-2 system: each place is worth twice the one to its right. One
> digit is a bit, and eight bits make a byte."
>
> | Unit     | Equivalent      |
> | -------- | --------------- |
> | byte     | 8 bits          |
> | kilobyte | 1,024 bytes     |
> | megabyte | 1,024 kilobytes |
> | gigabyte | 1,024 megabytes |
>
> The auditor raps the top rung. "Each rung above the byte is 1,024 times the one
> below it, because 1,024 is ten 2s multiplied together. Every time."

The table carries the comparison and the voice frames it. The guidance's own
storage table has a copy-paste slip in its Equivalent column from the gigabyte row
up, so the card teaches the corrected ladder and the evidence note says so.

**Non-example:** "The machine counts in twos, my love, in units you would
scarcely believe. Ask me again when the shelves are sealed." That is voice
displacing teaching. Equally wrong is reproducing the guidance's broken worked
example verbatim because it is the source.
