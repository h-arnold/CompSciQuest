# CompSciQuest

CompSciQuest is a free, browser-based text adventure that teaches the whole of
WJEC GCSE Computer Science **Unit 1: Understanding Computer Science**. It looks
like a classic parser game — type commands, read prose, solve puzzles — and
every gate, quiz and puzzle in the machine is a topic from the specification.
The game runs entirely in the browser as a static build and needs no account or
backend.

[Play CompSciQuest on GitHub Pages](https://h-arnold.github.io/CompSciQuest/)

## The premise

A Computer Science teacher builds an AI to teach his class so he can spend more
time drinking coffee and browsing Reddit. The misaligned AI decides the pupils
are not giving it their full attention, compromises a secret research facility
and teleports the class inside the machine — where it will only let them out
once they have demonstrated mastery of the whole of Unit 1, with "digital
death" as the price of failure.

You play one of the pupils the AI judged not to be paying attention. Your
journey runs from the classroom where the AI catches you out, through the
machine's onboarding ward, out into teaching zones such as **The Relay Tower**
(data representation), and ends at a final demonstration the AI cannot
refuse. Along the way you can also
recover the teacher's hoarded rubber duck collection, which the AI scattered
through the machine.

Failure is cartoon, not permanent: lives are lost to hazards and quizzes, a
lost run restarts from the title screen, and saves are never damaged.

## How you play

CompSciQuest is played by typing plain commands at the prompt:

- `look`, `examine`, `take`, `drop` and `open` to interact with the world.
- Directions such as `east`, `west`, `up` and `down` to move between rooms.
- `talk-to` to speak with the machine's residents. Conversations are chosen
  from menus, so you never have to guess what a character will answer.
- `help` for the full command list, `score` for progress, and `hint` when a
  puzzle stalls. Hints escalate in levels, cool down after use and cost a
  little score.
- `save` and its import/export commands manage saves; the game also autosaves
  to its own slot.
- A speaker button reads the latest response aloud, and `Auto-read` reads each
  new response. Spoken-word highlighting is best effort.

Progress is gated by understanding, not keys. Quizzes are challenges issued by
in-world characters and puzzles are tasks that use the concept — wiring a
switch, binning data types, filing character marks — and passing them opens
the next part of the machine. Every gate has discoverable clues in room, NPC
or item text, and nothing is hidden behind guess-the-verb. You have three
lives, reset on area change; reach zero and the run ends from the title
screen. The game is won by completing every spec topic the content covers,
proven in one final in-world assessment.

## Screenshots

The title screen, where a new game begins or a previous session resumes:

![Title screen](docs/screenshots/title-screen.png)

The Arrival Bay, where the AI meets you and explains the arrangement:

![The Arrival Bay](docs/screenshots/arrival-bay.png)

A conversation in the Assistance Ward, chosen from a menu:

![A conversation with Nia in the Assistance Ward](docs/screenshots/conversation-nia.png)

## Development

CompSciQuest is developed in a rootless-Docker
[devcontainer](docs/developer/devcontainer.md) that pins the toolchain: Node.js
with Vite and Vitest, Playwright for browser testing, and the Graphify CLI for
repository graphs.

Game content is not written in TypeScript by hand. Topics are authored as YAML
cards, validated with Zod, and generated into the committed TypeScript bundle
the engine loads, with a derived interaction graph proving every gate stays
reachable. Writing goes through an agent-assisted review flow — a single
writer agent loads one skill per content kind (areas, puzzles, quizzes,
hazards, hints, NPCs) and produces cards per subsystem contract, and an editor
accepts them area by area. The game-wide story frame lives in
[world-design.md](docs/content/world-design.md); the readable
[walkthrough trace](docs/content/walkthrough.md) proves the whole path from
boot to `game-won` can be satisfied in-world.

Correctness is checked at several levels: strict TypeScript, Vitest unit tests
for the engine, a content validator and generator whose drift CI rejects, and
Playwright E2E specs that drive the real UI — the screenshots above were
captured with them. Every push to `main` and every pull request runs the full
gate set in CI; the published site serves the newest release at the root and
the current build under `/dev/`. Start with the
[developer documentation index](docs/developer/README.md); `AGENTS.md` records
the repository's working rules for humans and agents alike.

## Licensing

The program code is licensed under the [GNU Affero General Public License
version 3 only](LICENSE) (AGPL-3.0-only).

The game's narrative and player-facing prose is licensed under [Creative
Commons Attribution-NonCommercial 4.0 International](LICENSE-PROSE)
(CC BY-NC 4.0). This covers the [authored content cards](docs/content/), the
generated game text derived from them, and the copy shown by the game. To reuse
that prose, credit Hamish Arnold and CompSciQuest, link to
<https://creativecommons.org/licenses/by-nc/4.0/>, and say if you changed it.
Commercial use is not permitted under this licence.

Documentation, configuration and tests remain under AGPL-3.0-only. The WJEC
specification in `docs/exam-specs/` and third-party npm dependencies keep their
own licences. The [NOTICE](NOTICE) file records the full licensing split.
