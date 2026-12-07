# Coverage rules

This document owns the coverage rules: how a spec topic is registered (P1), the
three beats a covered topic needs (P2), and the evidence a topic needs before it
counts as covered. It lists no topics and records no coverage facts —
`docs/content/spec-topics.yaml` is the authority for those.

Rule map: [topic registration](#p1-topic-registration),
[three beats](#p2-three-beats), [evidence](#evidence-before-covered) and
[authority](#authority-and-evidence).

## P1: topic registration

Every room declares `topicIds`, every quiz declares `topicId`, every puzzle
that maps to a spec topic declares `topicId` (a puzzle mapped to none omits
it), and every hint sequence declares `targets`; a room with no teaching
purpose is marked `navigation-only`. Room `topicIds` are authoring references
for the gates
and coverage mapping, not a runtime field of `RoomDefinition`.

A spec topic ID is a bare kebab-case ID declared in
`docs/content/spec-topics.yaml`. It is distinct from a conversation-topic ID,
which carries the `topic-` prefix. Writers use only declared IDs and never
invent one.

## P2: three beats

Where the spec calls for it, a topic carries a teaching beat (NPC explanation),
a retrieval beat (quiz) and an application beat (puzzle or in-world action); a
quiz alone is incomplete. The kind contracts apply P2 to their own artefact:
[puzzles.md](puzzles.md) for the application beat and [combat.md](combat.md) for
the retrieval beat. P3–P5 are owned by [combat.md](combat.md) and P6 by
[application-and-ui.md §10](application-and-ui.md#10-scoring-with-many-puzzles-per-topic).

## Evidence before covered

A topic is marked `covered` only when its `spec-topics.yaml` entry records
teaching and assessment evidence (V3). A non-assessed onboarding topic may be
registered while `in progress` so its practice systems have a valid P1
reference; that registration is not a coverage claim and does not weaken V3.

Only `covered` topics with evidence are scoreable
([application-and-ui.md §10](application-and-ui.md#10-scoring-with-many-puzzles-per-topic)),
and the win check covers exactly those topics
([application-and-ui.md §11](application-and-ui.md#11-win-check-owner)).

## Authority and evidence

`spec-topics.yaml` is the authority for coverage facts — status, evidence, room
IDs and score budgets. Each entry follows the `SpecTopic` contract in
[application-and-ui.md §8](application-and-ui.md#8-behavioural-signatures) and
is validated by the `score-content` gate
([content-toolchain.md §4](content-toolchain.md#4-validation)).

The coverage graph, built from `docs/`
([content-toolchain.md §7](content-toolchain.md#7-coverage-graph-extraction)), is
derived evidence, not proof: check its confidence-tagged edges and the cited
spec sections before treating a topic as covered, and an absent path is not
proof of a gap. Room shapes are owned by
[application-and-ui.md §3.2](application-and-ui.md#32-world-area-room-and-item-definitions);
puzzle, quiz and hint shapes by [puzzles.md §2](puzzles.md#2-model),
[combat.md §2](combat.md#2-model) and [hints.md §2](hints.md#2-model).
