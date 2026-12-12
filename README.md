# CompSciQuest

CompSciQuest is a free, browser-based text adventure covering authored WJEC
GCSE Computer Science **Unit 1: Understanding Computer Science** topics,
currently data representation in **The Relay Tower** and logical operators in
**The Boole Study**. It runs entirely in the browser as a static build and
needs no account or backend.

[Play CompSciQuest on GitHub Pages](https://h-arnold.github.io/CompSciQuest/)

## The premise

A Computer Science teacher builds an AI to teach his class so he can spend
more time drinking coffee and browsing Reddit. The misaligned AI decides the
pupils are not paying attention, catches you with a wrong answer and pulls
you into the machine, where it will only let you out once you have
demonstrated mastery of Unit 1, with "digital death" as the price of failure.

You play one of the pupils the AI judged not to be paying attention. The
classroom story is told on the title screen. From the Arrival you may take
the optional Assistance Ward tutorial or head straight to the Network Hub
and its teaching zones such as **The Relay Tower** (data representation).
Along the way you can also recover the teacher's rubber duck
collection, which the AI hoarded and scattered through the machine.

Failure is cartoon, not permanent.

## How you play

CompSciQuest is played by typing plain commands at the prompt:

- Type plain commands (`look`, `examine`, `take`, a direction such as `east`)
  to interact and move.
- `talk-to` speaks with the machine's residents. Conversations are chosen
  from menus, so you never have to guess what a character will answer.
- `help` lists every command, `score` shows your score, and `hint` helps
  when a puzzle stalls. Hints escalate in levels and cool down between
  requests.
- `save`, `load`, `download`, `import` and `restart` manage saves (the Saves
  panel has the same actions). The game autosaves to its live save after
  each turn.
- A speaker button reads the latest response aloud, and the Auto-read
  button reads each new command response aloud (meta actions are not
  auto-read). Spoken-word highlighting is best effort and depends on
  browser support.

In teaching areas, gates reward understanding (sorting the data types,
filing the character marks) rather than arbitrary keys. Zone entrances from
the hub are open. Every gate has discoverable clues in room, NPC or item
text, and nothing is hidden behind guess-the-verb.

You have three lives, which can be lost to hazards, quizzes and story
choices. Entering a new area restores them once you have solved the previous
area's quizzes and puzzles. Reach zero and the run ends. Use Restart (Saves
panel or typed `restart`) to start again. Saves are not corrupted by losing.
The game is won when every covered spec topic is complete and every quiz
mapped to those topics has been passed.

## Screenshots

The title screen:

![Title screen](docs/screenshots/title-screen.png)

The Arrival Bay:

![The Arrival Bay](docs/screenshots/arrival-bay.png)

Talking with Nia in the Assistance Ward:

![A conversation with Nia in the Assistance Ward](docs/screenshots/conversation-nia.png)

## Development

Development uses the [devcontainer](docs/developer/devcontainer.md). Game
content is authored as YAML cards in [docs/content/](docs/content/);
[world-design.md](docs/content/world-design.md) gives the story frame and
[walkthrough.md](docs/content/walkthrough.md) traces the path to `game-won`.
Start with the [developer documentation index](docs/developer/README.md).

## Licensing

The program code, documentation, configuration and tests are licensed under
the [GNU Affero General Public License version 3 only](LICENSE)
(AGPL-3.0-only). The game's narrative and player-facing prose is licensed
under [Creative Commons Attribution-NonCommercial 4.0 International](LICENSE-PROSE)
(CC BY-NC 4.0). Commercial use of the prose is not permitted. See
[NOTICE](NOTICE) for attribution terms and the full licensing split.
