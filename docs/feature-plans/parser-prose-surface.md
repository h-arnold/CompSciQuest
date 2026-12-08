# Parser name surface: prose nouns, inflection, articles and natural verbs

Issue: #36, from the blind playtest report 2026-12-07 (finding 4 and the
tutorial dial note). Related: #14 (leading articles), #39 (Pattern Mill
difficulty).

## Context

Players copy the nouns and verbs the game's own prose uses. Too often the
parser refuses them, so the player has to guess a shorter or differently
inflected name. The playtest found this to be its single biggest source of
stuckness.

Refused examples:

- Relay Tower, Character Registrar: `examine spare tile`, `examine ascii sheet`
- Signal Vault: `examine tone wedges`
- Pattern Mill: `examine rejected bales`, `examine hanger`, `take ground card`,
  `take shade card`
- Threading Order: `examine step hanger`, `use shade cards on step hangers`
- Tutorial: `calibrate dial` and `turn dial` are refused while `use dial` works

Accepted examples: `examine tile`, `examine sound bench`, `examine ratchet`.

Scenery conversion to content entities is a separate effort in another
worktree. This plan adds no new code-owned scenery and does not wait on that
conversion. #32 (state-dependent room and item prose) is not the same change,
though it may later cover the one dynamic scenery text.

## Root causes

1. **Noun matching is duplicated.** `NameResolver` owns item and actor matching
   with its own `hasName()` and `hasShortName()`. `InteractionRules` owns scenery
   matching with a separate `hasMatchingName()` and `normalise()`. Any rule
   added to one misses the others.
2. **Only exact strings match.** `shade cards` is an alias but `shade card` is
   not accepted, and `tone wedge` does not accept `tone wedges`.
3. **Prose and names have no shared authority.** A name in a room description
   can name nothing the parser knows.
4. **The verb vocabulary is closed.** `use` has no natural synonyms.
5. **No verb correction.** `use X on Y` is refused when the implemented
   interaction is `put X on Y`.
6. **Articles are handled per verb.** Only `use` and `talk-to` strip one leading
   article, so `take the lantern` fails while `use the lantern` works (#14).

## Goals

- The nouns the prose uses for entities resolve, in singular and plural.
- Natural verbs for `use` are accepted and advertised.
- A wrong verb gets an in-voice correction that names the working verb.
- Article stripping has one owner and applies once to every content-noun phrase.
- Interactive entities in room prose are referenced with template literals.

## Non-goals

- Fuzzy or typo matching. A wrong guess is worse than a refusal.
- A disambiguation prompt. Ambiguous names stay unresolved by contract.
- Silently rewriting `use` into `put`. The verbs differ: `put` transfers and
  `use` does not.
- Fixing #39 directly. Making the Threading Order startable should ease it, but
  difficulty is judged by playtest.
- Resolving plain unbolded prose nouns automatically. There is no reliable way
  to tell an object noun from ordinary prose.

## Design principles

- Fix the layer that owns the invariant, not the playtest line.
- One source for each table, so aliases, help and matching cannot drift.
- Best-effort inflection must stay ambiguity-safe. A false positive may only
  create ambiguity, never a wrong resolution.
- Prefer a correction over a silent rewrite.

## Design

### 1. One name matcher

New pure module `src/core/commands/NameMatching.ts`. It imports only the shared
article set from `displayNames.ts` and has no other runtime dependency.

It owns:

- lowercasing and whitespace normalisation;
- full-name matching;
- head-noun matching, where the typed phrase is a single word equal to the
  final word of a name (`key` for `brass key`). A multiword phrase never matches
  by head noun, which keeps the W7F-08 `use the the mallet` pin intact;
- regular English plural equivalence on the final word only
  (`card`/`cards`, `wedge`/`wedges`, `glass`/`glasses`, `story`/`stories`).

Plural equivalence is a best-effort relation between two forms. A word
pluralises by turning a final `y` after a consonant into `ies`, otherwise by
adding `es` after `s`, `x`, `z`, `ch` or `sh`, otherwise by adding `s`. It has no dictionary, so a
pair such as `len`/`lens` can be treated as equivalent. That is accepted: an
over-match only creates ambiguity when another candidate matches, and the
resolver never guesses. Only the final word is compared this way. Every earlier
word must match exactly.

Match strengths, as a summary of the phase table, strongest first:

1. exact full name
2. exact head noun
3. plural-equivalent full name
4. plural-equivalent head noun

Cross-kind composition is explicit and phase-based. It preserves today's kind
order, with two deliberate ambiguity changes: scenery exact full now outranks
scenery exact head, and an ambiguous phase no longer falls through to a weaker
one. Phases run in this order: item/actor exact full, scenery exact full,
scenery exact head, item/actor exact head, then item/actor plural full, scenery
plural full, scenery plural head, item/actor plural head. The phase table is the
rule, not a `[strength, kind]` tuple. Two candidates in the same phase stay
ambiguous and resolve to nothing.

Each candidate matches at its strongest name only. An owner carrying both
`card` and `cards` aliases is one candidate, not two, so it cannot make itself
ambiguous.

`NameMatching` is the single owner, consumed by `NameResolver`, `contentIds.ts`
and `validateContent.ts`. `NameResolver` and `resolveScenery()` both consume the
matcher, so items, actors and scenery behave the same. `displayNames.ts` is
unchanged: it formats display names and does not resolve them.

### 2. Article policy

Option **A** is approved:

- One helper, `stripLeadingArticle()`, lives with `NameMatching`. It trims and
  lowercases its input, so it accepts both token phrases and authored names.
- The command seam applies it exactly once per noun phrase. In
  `resolveGameCommand`, `resolve` becomes
  `phrase => resolver.resolve(stripLeadingArticle(phrase), state, bundle)`.
- `NameResolver` and the scenery matcher never strip. They receive the
  normalised phrase, so a doubled article cannot strip twice through the
  scenery fallback.
- The per-seam drops in `commandResolution.ts` (`withoutLeadingArticle`,
  `addressedActorTokens`, the `look in` drop) are deleted.
- Aliases and item names are article-free by rule. The content gate enforces it
  for content aliases and item names. Code-owned scenery aliases are cleaned by
  hand now and fall under the rule when scenery converts.
- The `the record` and `the mark` scenery aliases exist only as a workaround and
  are deleted.
- W7F-09 flips: `take the lantern` now resolves. W7F-08's `use the` and
  `use the the mallet` pins stay unknown and remain valid.
- The policy is command-input policy. `NameResolver` also serves
  `TopicResolver` and `exactDeclaredTopic()`, which pass declared names and
  IDs, not typed command text.

Corrected audit of article-led names in `docs/content`: 16 item/actor aliases
plus one room alias (`the gate`). Four item/actor aliases have no bare form:
`the dot` (`npc-and-operator`), `the plus` (`npc-or-operator`), `the negation`
(`npc-not-operator`) and `the xor mark` (`npc-xor-operator`). The content pass
drops the article from each after a collision check. Room aliases are
authoring-only and never resolve, so `the gate` is not part of the parser
surface.

### 3. Verb vocabulary

`calibrate` and `turn` become aliases of `use` in `COMMAND_TABLE`. That table is
the single source for parser aliases and help text, so accepting them and
advertising them cannot drift.

The `use` syntax string becomes `use <item> [on <target>]`, which is truthful
about the documented bare form.

No context-sensitive verb branch in `Parser`: the parser is context-free by
contract and receives no bundle or state.

A particle form such as `turn on the lantern` still parses as `use` with an
empty item half and stays unknown. That is accepted and gets a pin test.

### 4. Verb correction

When `useInteraction()` returns `undefined` (not `[]`, which is a matched row
with no text) and the PUT path can succeed for the same pair, the USE handler
replies with one in-voice line naming the working verb. It changes no state and
never executes the PUT.

"The PUT path can succeed" is decided by `putInteraction()` plus
`putRefusal()` alone: a row matches and the refusal allows it. A matched
non-destructive row is not suppressed because an unsolved puzzle still requires
the put item, since `put` succeeds there. A destructive row with an uncarried
item keeps the generic refusal. The row lookup is extracted from
`putInteraction()` so there is one matcher, not two.

The nudge fires for both `use X on Y` and the bare pair form `use X Y`, and the
message names the canonical `put X on Y` form. It interpolates the resolved
display names (`put shade cards on step hangers`), never literal `X`/`Y`. The
reply-text table owns the exact wording.

The reverse direction is not added: an unmatched `put` still performs a
transfer, so telling the player to `use` would be wrong.

### 5. Scenery targets

`take shade card` resolves to scenery and currently answers
`You cannot see that here.`, which is false. `takeHandler` gains a scenery guard
for both `take` and `drop`, since neither can act on scenery and `drop` of a
scenery name currently emits a false transfer event and `Dropped.`.

`open`, `close` and `unlock` of scenery keep their current replies in this
slice. A central target-kind helper is noted for a later slice rather than
expanded here.

### 6. Prose references

Room descriptions reference interactive content entities with template
literals: `${item:<id>}` and `${npc:<id>}`. The marker gate already validates
their syntax, their IDs and their placement in `rooms[].description`.

Bold stays the scenery affordance until the separate scenery conversion, so the
help legend is unchanged. `application-and-ui.md` §6.2 keeps its scenery
exception, and guardrail 3 keeps forbidding rhetorical emphasis.

Plain nouns in hints and conversation prose are covered by the matcher: they
resolve when they are a declared name, alias, head noun or regular plural.
Anything else is reworded by the content pass.

### 7. Name identity gate

`content-ids` stays the only gate involved, and the nine-gate contract is
unchanged.

Alias equivalence is defined as symmetric full-name equivalence after
normalisation: article stripped, regular plural applied to the final word.
Head-noun matching is explicitly excluded. `card`/`cards` is a finding,
`board`/`recovery board` is not. Exact repeats stay findings beside the
symmetric rule.

The same equivalence owner and the article-free rule are imported by the
runtime mirror `aliasProblems()` in `src/content/validateContent.ts`.
`CT-HAND-02` gains a plural-equivalent pair and an article-led pair so authoring
and boot cannot drift. An article-led alias is a defect under policy A: the seam
strips the article, so the alias can never match as written. A single-word alias
may still resolve by head noun, but only by accident.

Article-led aliases and item names are findings too. Item names are included
because a name is part of the resolution surface.

## Behaviour matrix

`test-planner` allocates the IDs. Rows needed:

- exact alias match, no regression
- head-noun match, no regression
- a multiword phrase does not match by head noun
- singular typed against a plural alias
- plural typed against a singular alias
- a trailing `s` that is not a plural (`glass`/`glasses`) matches
- `story`/`stories` matches
- a best-effort over-match such as `len`/`lens` is documented as accepted
- plural-equivalent ambiguity resolves to nothing
- exact match beats plural equivalence
- item/actor exact full beats scenery exact full
- scenery exact full beats scenery exact head
- scenery exact head beats item/actor exact head
- item/actor exact head beats item/actor plural full
- item/actor plural full beats scenery plural full
- scenery plural full beats scenery plural head
- scenery plural head beats item/actor plural head
- ambiguous scenery does not fall through to a head-noun item
- an owner with both `card` and `cards` aliases is one candidate, not ambiguous
- one leading article is stripped for every content-noun verb
- a doubled article stays unknown, including through the scenery fallback
- `turn` and `calibrate` map to `use`
- `turn on the lantern` stays unknown
- help advertises the new `use` aliases and syntax
- `use X on Y` with a workable PUT row nudges towards `put` and changes no state
- `use X Y` pair form nudges too
- `use X on Y` without a PUT row keeps the existing refusal
- `use X on Y` where the PUT would refuse keeps the existing refusal
- `take` and `drop` of scenery answer the fixed line and change no state
- an article-led alias or item name is a gate finding
- an article-led alias is also a boot-mirror finding
- symmetric plural-equivalent duplicate aliases across owners are findings
- head-noun-only overlap across owners is not a finding

## Slice plan

| #   | Slice                                              | Owner                                                                                                | Main files                                                                                                                                                                                                                                                           | Verification                                                                                                                                                                                                  |
| --- | -------------------------------------------------- | ---------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0   | Branch matrix rows                                 | `test-planner`                                                                                       | `branch-matrix.md`                                                                                                                                                                                                                                                   | Rows cite `application-and-ui.md` §5.1/§5.2 and `content-toolchain.md` §4. The W7F-09 row's evidence is reconciled or re-recorded when its pin flips                                                          |
| 1   | Matcher, article owner, resolver integration       | `test-writer`, `code-implementer`, `code-reviewer`, plus `content-editor` for the four-alias cleanup | `src/core/commands/NameMatching.ts` (new), `NameResolver.ts`, `InteractionRules.ts`, `src/application/commandResolution.ts`, `tests/parser/` (`NameResolver`, `Parser`, `UseArticleResolution`, `UseWholePhraseResolution`), `tests/turn/`, `docs/content/**/*.yaml` | Two red groups and two commits inside the slice: matcher first, articles second. Then `npm run content:generate`, `npm test`, typecheck, lint                                                                 |
| 2   | Verb synonyms and help truth                       | same                                                                                                 | `CommandTable.ts`, `tests/parser/Parser.test.ts`, `tests/parser/CommandTable.test.ts`, `tests/parser/GroupedHelp.test.ts`, `tests/parser/HelpOutput.test.ts`                                                                                                         | Parser maps `turn`/`calibrate` to `use`, help pins the new line                                                                                                                                               |
| 3   | Verb nudge and scenery guard                       | same                                                                                                 | `InteractionRules.ts`, `verbs/itemHandlers.ts`, `tests/turn/InteractionRules.test.ts`, `tests/parser/VerbHandlers.test.ts` (P-TAKE-01), `tests/turn/Inventory.test.ts`                                                                                               | Nudge names `put`, leaves state unchanged, refusal cases keep the old line. If `InteractionRules.ts` reaches the 600-line cap, split the correction helper by responsibility rather than suppressing the rule |
| 4   | Article-led alias cleanup                          | `content-editor` to `writer`                                                                         | `docs/content/**/*.yaml`                                                                                                                                                                                                                                             | `npm run content:validate`, then `npm run content:generate`                                                                                                                                                   |
| 5   | Alias equivalence, article rule and runtime mirror | `test-writer`, `code-implementer`, `code-reviewer`                                                   | `tools/content/gates/contentIds.ts`, `src/content/validateContent.ts`, `tests/content/ContentHandoff.test.ts`, `tests/content/ContentGates.test.ts`                                                                                                                  | Plural-equivalent and article-led pairs are findings in authoring and boot, head-noun overlap is not                                                                                                          |
| 6   | Content triage                                     | `content-editor` to `writer` (`area-writing`, `hint-writing`)                                        | `docs/content/**/*.yaml`                                                                                                                                                                                                                                             | `npm run content:validate`, then `npm run content:generate`, then `content:verify` before W7                                                                                                                  |
| 7   | Documentation                                      | `docs`                                                                                               | `application-and-ui.md` §5.1/§5.2/§6.2, `content-toolchain.md` §4, reply-text tables                                                                                                                                                                                 | Same slice as each code change                                                                                                                                                                                |
| 8   | W7 playtest                                        | `play-tester` via `content-editor`                                                                   | report and screenshots                                                                                                                                                                                                                                               | The hint's nouns resolve, dial accepts `use`, `turn`, `calibrate`                                                                                                                                             |

Additional pins the slices must update: `ArrivalScenery.test.ts` (six arrival
aliases, two deleted) and the `the dot` fixture in
`UseWholePhraseResolution.test.ts`.

Slice 1's four-alias cleanup is content work owned by `content-editor`, and it
gets the same collision check as slice 4. It adds bare forms (or drops the
article) before the seam strips, so `the xor mark` keeps resolving. The full
alias cleanup stays in slice 4.

Every content edit is followed by `npm run content:generate`. `content-editor`
runs it under the W6 exception, and `code-implementer` owns any generated-file
diff.

## Content triage rule

For each refused phrase:

- If it names an existing content entity in room prose, reference it with a
  template literal.
- If it names an existing entity in a hint or conversation line, add the prose
  noun as an alias in the form the prose uses. Do not add both numbers, the
  matcher covers that.
- If it is decoration, reword so it does not read as a handleable object.
- If it is code-owned scenery, it waits for the separate scenery conversion.

Known cases: `tone wedges`, `shade cards`, `step hangers` and `hanger` are fixed
by slice 1. `rejected bales` is decoration and is reworded. `spare tile`,
`ASCII sheet` and `ground card` need the content decision. The level-3 hint is
reworded to a copyable command, since `put each shade card on its step hanger`
does not survive `each` and `its`.

## Dependencies

- Scenery becomes content in a separate worktree. This plan adds no code-owned
  scenery and does not depend on that conversion for the article or alias
  fixes. The bold scenery affordance and the section-lights text stay as they
  are until it lands.
- #32 is state-dependent room and item prose. It may later carry the
  section-lights text but does not convert scenery.

## Verification

Per slice: `npm test`, `npm run typecheck`, `npm run lint` and
`npx prettier --check` on changed files.

Content: `npm run content:validate`, then `npm run content:verify` when the area
is accepted.

Final: W7 playtest of the affected areas.

## Open decisions

None. Article policy A is approved, the tenth gate is dropped, bold stays the
scenery affordance until the separate conversion, and interactive content
entities use template literals.

## Definition of done

- Every refused example from the playtest either resolves or the prose no
  longer presents it as an object.
- The nouns in the Threading Order hint resolve when typed.
- The tutorial dial accepts `use`, `turn` and `calibrate`.
- One leading article is accepted by every content-noun verb, exactly once.
- Alias equivalence is shared by authoring and boot, and the nine-gate contract
  is unchanged.
- Ambiguity is never resolved by guessing. The two documented precedence
  changes are pinned by matrix rows.
- W7 playtest passes.

## Graph trace

Tokens: `MULTIWORD_ALIASES`, `SINGLE_ALIASES`, `displayNames.ts`,
`InteractionRules.ts`, `sceneryDisplayName()`, `aliasFindings()`,
`contentIds.ts`, `Parser.ts`, `putHandler()`, `normalise()`, then `NameResolver`,
`withoutLeadingArticle()`, `addressedActorTokens()`, `hasShortName()`,
`hasName()`, `aliasProblems()`, `validateContent()`, `GATE_IDS`,
`LEADING_ARTICLES`, `takeHandler()`.

Graph: `graphify-out/graph.json` (codebase).

Cited nodes: `MULTIWORD_ALIASES` and `SINGLE_ALIASES`
(`src/core/commands/Parser.ts` L31, L73), `sceneryDisplayName()`
(`src/core/commands/InteractionRules.ts`), `putHandler()`
(`src/core/commands/verbs/itemHandlers.ts` L60), `aliasFindings()`
(`tools/content/gates/contentIds.ts` L76), `aliasProblems()`
(`src/content/validateContent.ts` L283), `LEADING_ARTICLES`
(`src/core/displayNames.ts` L6). Edges were treated as leads and confirmed in
source.
