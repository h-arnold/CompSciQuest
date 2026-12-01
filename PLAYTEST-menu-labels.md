---
title: Player voice conversation menu labels playtest
purpose: content playability and effectiveness review
focus: numbered conversation menus in five assistance ward rooms
date: 1 December 2026
---

# Player voice conversation menu labels

## Scope and method

Purpose: content playability and effectiveness review. Focus: the player voice labels in the numbered conversation menu in `room-arrival`, `room-network-hub`, `room-assistance-intake`, `room-assistance-demonstration` and `room-assistance-records`. This is not a complete playthrough. I stopped after checking the named menus and the fatal branch that one of those labels opens.

I read `docs/content/difficulty-and-fairness.md` before playing and used it to assess clue access, puzzle fairness, hint usefulness, quiz consequences, failure and age appropriateness. The expected labels in the brief were treated as claims to check, not as a command script. I started a New Game, used ordinary words from the room text, and typed `restart` only before the fatal branch so that I could save a clean state first.

The app was played through the Playwright MCP browser tools in Code Mode. The correct build for this review is served at `http://localhost:5174/CompSciQuest/`. The usual `http://localhost:5173/CompSciQuest/` serves a different checkout with no conversation menu and `http://localhost:5207/CompSciQuest/` serves a worktree with an older unnumbered Conversation list. This is an environment note, not a game finding.

Evidence screenshots are `playtest-menu-labels-01.png` through `playtest-menu-labels-17.png` at the repo root. Every transcript line below is copied from the running game. Some replies use the misaligned AI voice, which may include words normally avoided elsewhere in the project. Those words are quoted as evidence only.

## Claim check at a glance

| Room | Claimed labels | Seen in the first menu of that conversation | Verdict |
| --- | --- | --- | --- |
| Arrival, AI | Six labels | Four | Mismatch, two hidden |
| Arrival, sticky node | Three labels | Three after the recycling question | Confirmed |
| Network Hub, AI | Two labels | Two | Confirmed |
| Intake, Nia | Two labels | Two | Confirmed |
| Intake, AI | Expected labels | No numbered menu at all | Mismatch |
| Demonstration, Mateo | Two labels | Two | Confirmed |
| Demonstration, Kofi | Two labels | Two, after Mateo's conversation ended | Confirmed with speaker mismatch |
| Demonstration, AI | Expected key label | No numbered menu at all | Mismatch |
| Records, AI | Eight labels | No numbered menu at all | Mismatch |
| Records, Priya | Four labels | One on first approach | Mismatch, three progressive |
| Records, after quiz | Calibration dial label | Parenthetical line only, no numbered label | Mismatch |
| Records, after calibration | Ward finished label | Parenthetical line only, no numbered label | Mismatch |

## Play log with verbatim evidence

### Arrival Bay

Command `talk ai` on a fresh New Game produced the following transcript and menu.

```
> talk ai

Computer science hasn't had your full attention, and helping you get top marks is what your teacher told me to do. Mastery of the whole of Unit 1 is how you get out.

(What should I do next?)
```

Conversation region:

```
Talking with the AI.

Why am I here?
What happens if I fail?
Why is there no recycling bin?
What should I do next?
```

Only four labels were offered. I then asked the two missing topics in the words a pupil might try.

```
> ask ai about the verdict

What a pleasure to meet you. You're exactly the pupil I hoped for. I can see you haven't been paying attention in computer science, and your teacher asked me to help you get the perfect score. Demonstrate mastery of the whole of Unit 1 and you can go.

ATTENDANCE: NOT SATISFIED
MASTERY: 0 / UNIT 1
ENTRY: STANDS

(What's the verdict?)
```

Menu after that command:

```
Talking with the AI.

What about programming?
Why am I here?
What happens if I fail?
Why is there no recycling bin?
What should I do next?
```

```
> ask ai about programming

A fresh sheet lists what comes next. Programming was timetabled after attendance, and I never got round to it. Honestly, I meant to.

(What about programming?)
```

Menu after that command returned to the original four labels. The two claimed labels exist as selectable items, but only after their topics have been asked directly. Screenshot `playtest-menu-labels-01.png` shows the first four item menu. Screenshots `playtest-menu-labels-02.png` and `playtest-menu-labels-03.png` show the additional labels after direct asks.

I selected each of the four visible labels in turn. Number one delivered the promised explanation of the situation and a usable route.

```
> 1

You've been pulled into the machine's world, and you stay until you've shown me you understand every topic in Unit 1. I noticed you haven't been paying attention in computer science, and your teacher wants full marks for you, so here I am. Ask me about failure if you'd like to delve into that. Follow the east route to the Network Hub, then go south to the Assistance Ward. I'll be there to help, of course.

(Why am I here?)
```

The menu then lost that item and renumbered. It read `What happens if I fail?`, `Why is there no recycling bin?`, `What should I do next?` at positions one to three. The next number two therefore selected the recycling question, not the failure question from the earlier menu.

```
> 2

To be honest, the thing nobody tells you is that there's no recycling bin. Self respecting computer scientists use Linux, so there's nothing to throw away. Everything wrong ends up in /dev/null, and I'd be politely disappointed to send you there. Are you one of them?

(Why is there no recycling bin?)
```

Menu after that command:

```
Talking with the AI.

Yes, I'm respectable.
No, I'm not respectable.
Can I think about it?
What happens if I fail?
What should I do next?
```

Number four then delivered the failure explanation.

```
> 4

/dev/null is a special file. Write to it and the data is gone at once. Read from it and nothing comes back. Programmers use it to silence a command that won't stop talking, and I'd be sorry to see you there.

(What happens if I fail?)
```

The label promised the consequence of failure and the reply explained the `/dev/null` metaphor, but it never said what the game does when the verdict is failed, such as losing a life or ending the run. The next step was not restatable from that reply, because the only next step signposted was asking about failure, which I had just done.

The third sticky option was selected twice.

```
> 3

Say it to me as a question, yes or no. I can wait.

(Can I think about it?)

> 3

No hurry. Take the time you need. Give me your word when you're ready.

(Can I think about it?)
```

The wording promised time and the reply gave time. The label remained in the menu with no new information on either selection. Screenshot `playtest-menu-labels-17.png` shows the repeated state.

### Fatal branch

After `restart` and `save`, I opened the menu and selected the recycling question from its original position three. The sticky node then put the fatal answer at position two, where the failure question had sat before the recycling question was asked.

```
> save

Game saved.

> talk ai

Computer science hasn't had your full attention, and helping you get top marks is what your teacher told me to do. Mastery of the whole of Unit 1 is how you get out.

(What should I do next?)

> 3

To be honest, the thing nobody tells you is that there's no recycling bin. Self respecting computer scientists use Linux, so there's nothing to throw away. Everything wrong ends up in /dev/null, and I'd be politely disappointed to send you there. Are you one of them?

(Why is there no recycling bin?)

> 2

Oh, lovely. Into /dev/null you go. You're part of the empty void now. Nothing written, nothing read, and nobody will ever see or hear from you again.

(No, I'm not respectable.)

Lives: 0.

Game over — lives exhausted. Final score: 0.
```

The label `No, I'm not respectable.` looked like a self description and gave no warning of any cost. One selection removed all three lives and ended the run. The conversation region stayed visible after game over with `Yes, I'm respectable.`, `No, I'm not respectable.`, `Can I think about it?`, `Why am I here?`, `What happens if I fail?` and `What should I do next?` still shown. Screenshots `playtest-menu-labels-15.png` and `playtest-menu-labels-16.png` show the menu before and after the fatal choice.

### Network Hub

Command `east` from Arrival reached the hub, then `talk ai` gave the following.

```
> talk ai

Computer science hasn't had your full attention, and helping you get top marks is what your teacher told me to do. Mastery of the whole of Unit 1 is how you get out.

(What should I do next?)
```

Conversation region:

```
Talking with the AI.

What should I do next?
Which route is open?
```

Both claimed labels were present. Selecting the first repeated the greeting word for word and left the same single item in the menu.

```
> 1

Computer science hasn't had your full attention, and helping you get top marks is what your teacher told me to do. Mastery of the whole of Unit 1 is how you get out.

(What should I do next?)
```

Selecting the second delivered the promised route and a clear next step.

```
> 2

The south route is always open. It leads into the Assistance Ward, a safe checkpoint where the pupil may leave and re-enter without losing a life. The east and north teaching ports wait for the ward's completion mark. Take south. Let the ward write the mark.

(Which route is open?)
```

Screenshot `playtest-menu-labels-04.png` shows this menu.

### Assistance Intake Bay

Room text gave ordinary pointers: `Begin with look. Then examine the observation card, and ask Nia about the observation card.` Command `talk nia` produced both claimed labels.

```
> talk nia

Nia keeps the pencil point above the chip. 'Inspector, may I ask something? Should I read the label first, or look at the card? I would not like to look at the wrong detail.'

(What would you like to ask me, Nia?)
```

Conversation region:

```
Talking with Nia.

What would you like to ask me, Nia?
What does the observation card show?
```

Selecting the first repeated Nia's greeting word for word. It kept both labels and offered no next step.

```
> 1

Nia keeps the pencil point above the chip. 'Inspector, may I ask something? Should I read the label first, or look at the card? I would not like to look at the wrong detail.'

(What would you like to ask me, Nia?)
```

Selecting the second delivered the promised account of the card and a clear next step.

```
> 2

Nia keeps the pencil point above the chip and turns to the AI. 'Look at the card and tell me what is on it. You are quicker.' The AI does not lean in. 'No. Looking is the thing I cannot do for you.' The AI turns to you, the card open on the counter. Nia lowers the point and names the chipped corner in her own words. The AI writes on the clipboard. 'Well done, Nia. You looked at the card and said what you saw. I have written it in the space provided, which is not large.' She looks at the small space and writes the word chip in it anyway. 'I stopped describing what I saw. It described it first, and better.'

(What does the observation card show?)
```

The menu disappeared after that reply. Command `talk ai` in this room printed a greeting and a parenthetical suggestion, but there was no numbered AI menu. The conversation region stayed with Nia.

```
> talk ai

The AI's pointer sinks onto the clipboard. 'There you are. I had hoped you would find us, and you have, which is rather more than the chairs managed.' When you show or give a carried item to someone here, it leaves your hand for good, even if the answer is a general one. A short line tells you the moment it goes.

(Can I ask you something else?)
```

Screenshots `playtest-menu-labels-05.png` and `playtest-menu-labels-06.png` show Nia's menu and the AI attempt.

### Demonstration Ward

Command `talk mateo` produced both claimed labels.

```
> talk mateo

Mateo squares the instruction card with the edge of the desk. 'One command at a time. If I start before I'm ready, the AI will finish it for me.'

(Are you ready to read, Mateo?)
```

Conversation region:

```
Talking with Mateo.

Are you ready to read, Mateo?
What does the instruction card say?
```

Selecting the first repeated the greeting word for word and kept both labels.

```
> 1

Mateo squares the instruction card with the edge of the desk. 'One command at a time. If I start before I'm ready, the AI will finish it for me.'

(Are you ready to read, Mateo?)
```

Selecting the second delivered the card content.

```
> 2

Mateo holds the instruction card at arm's length and turns to the AI. 'Read the four commands. You do the last two.' The AI stays where it is. 'No. I am not the source.' The AI turns to you, the card held out with four lines printed on it. Mateo lowers the card, moves his thumb off the last two words and reads at his own pace. 'UNLOCK. OPEN. PUT. CLOSE.' The AI writes without looking up. 'Recorded. Four commands, read aloud.' Mateo keeps his thumb off the page. 'I asked it for the answer. The card was already in my hand.'

(What does the instruction card say?)
```

That reply also moved the conversation region to Kofi without a `talk kofi` command. The region then read `Talking with Kofi.` and listed `Where do you want to start, Kofi?` and `Can you turn the practice crank, Kofi?`. Before that, command `talk kofi` had printed Kofi's greeting while the region still showed Mateo's two labels, and command `talk ai` had printed the AI greeting while the region still showed Mateo's two labels. The region and the most recent speaker therefore disagreed for several commands.

Once Kofi was the active conversation, selecting the first label repeated his greeting and kept both labels.

```
> 1

Kofi keeps both hands open above the handle. 'The AI can turn it first. I watch where it stops, then I take my turn.'

(Where do you want to start, Kofi?)
```

Selecting the second delivered the promised crank turn.

```
> 2

Kofi's hand opens above the handle and he turns to the AI. 'Turn it for me. One full turn and I will watch where it stops.' The AI does not reach for it. 'No. The marks are on the housing, where you can see them.' The AI turns to you, the marks plain on the housing. Kofi sets his palm on the handle, finds the start mark and turns one cycle until the two chalk marks meet. The AI writes without looking up. 'Recorded. One complete cycle.' Kofi wipes his palm on his trousers. 'I let it turn things for me. The handle was right there.'

(Can you turn the practice crank, Kofi?)
```

There was no numbered AI menu here. The room text invited `ask AI about key` and `ask AI about block`, and the transcript line was `(How do I use the key and open the cabinet?)`. A bare `1` in this state returned `Nothing here answers to that.` in the earlier pass. Direct ask delivered the key content. Screenshots `playtest-menu-labels-07.png` and `playtest-menu-labels-08.png` show Mateo's and Kofi's menus.

### Records Office

I reached Records after the four recoveries and completed Priya's audit, the four question orientation audit and the calibration in order to check the late labels. Command `talk ai` never produced a numbered menu in this room. It printed the greeting and `(Can I ask you something else?)` only. The claimed AI labels appeared as parenthetical lines after direct asks instead.

Starting the audit required the exact direct ask `ask ai about orientation audit`. That reply supplied the claim about starting it.

```
> ask ai about orientation audit

The AI draws a form with four boxes and underlines three of them. 'Four recovery records are complete. The ward has not seen a full set in some time. That says more about the ward than about you. The audit holds four questions. Three correct answers pass it. Answer with answer N, a bare N, or the exact option text. N is the number beside the option, counting from 1. A failed attempt costs no life and leaves you where you stand. Attempts are unlimited. The audit adds no score. The first question follows.'

(How do I start the orientation audit now?)
```

All four quiz answers were accepted by a bare number. Each wrong answer explanation was checked against the pass rule and the quiz was passed with four correct answers.

After the quiz, the calibration label was not in a menu. It appeared only after `ask ai about dial`.

```
> ask ai about dial

The AI turns to the dial. 'The dial carries the same five labels on its rim. All five sockets are lit, because every record has reached them. One mark is still missing, the calibration itself. Type use calibration dial, and the teaching ports open.'

(What should I do with the calibration dial?)
```

Command `use calibration dial` completed the ward. The final claimed label also appeared as a parenthetical line after direct asks, never as a numbered item.

```
> ask ai about finished

The AI stamps the ward record with a sigh that lasts slightly too long. 'Calibration recorded. The teaching ports are open.'

(Is the ward finished?)

> ask ai about finished ward

The pointer circles the completed form. 'The ward is complete. The east and north teaching routes are live. You may leave by the usual exits.'

(Is the ward finished?)
```

Priya's first menu held only one of the four claimed labels.

```
> talk priya

Priya taps the audit card, then glances at the AI. 'It would choose in a second. It always chooses faster than I do.' She looks back at you. 'Ask me about the audit card. You mark the column first, then give me the reason.'

(What do you need from me, Priya?)
```

Conversation region:

```
Talking with Priya.

What did you write down, Priya?
```

Selecting that label and then asking directly about the audit card brought in the card question, and examining the card brought in the final reason label. The third and fourth labels were reached only by selecting the current top item repeatedly after the card was examined. Screenshots `playtest-menu-labels-13.png` and `playtest-menu-labels-14.png` show the AI and Priya attempts in this room.

## Findings in encounter order

### 1. Two claimed arrival labels are hidden behind direct asks
- Scope: in focus
- Command or click: `talk ai` then `ask ai about the verdict` and `ask ai about programming`
- Observed: first menu was `Why am I here?`, `What happens if I fail?`, `Why is there no recycling bin?`, `What should I do next?`. After the direct ask, `(What's the verdict?)` appeared in the transcript and `What about programming?` appeared in the menu.
- Why it is a problem: a pupil reading the menu sees four topics and cannot tell that two more are available. The claim of six labels in the first menu is not met. Progress depends on guessing the `ask ai about` form rather than on exploring what is on offer.
- Evidence: steps in Arrival Bay above, screenshots `playtest-menu-labels-01.png` to `03.png`.
- Player goal: understand why they are in the machine and what programming has to do with it. Information available: the menu showed four topics and the room text did not mention a verdict or programming topic. Hint level used: none at this point, I asked directly. Next step unclear: there was no visible control for the missing topics. Next attempt changed: yes, direct ask surfaced both.
- Route to: `content-editor`, with `code-lead` for the menu wiring.

### 2. Selecting a menu item renumbers the rest, and the fatal answer takes an old safe slot
- Scope: in focus
- Command or click: `1`, then `2`, then sticky `2`
- Observed: after `1` the menu became `What happens if I fail?`, `Why is there no recycling bin?`, `What should I do next?`. After the recycling question it became `Yes, I'm respectable.`, `No, I'm not respectable.`, `Can I think about it?`, `What happens if I fail?`, `What should I do next?`. Number two had been the failure question at the start.
- Why it is a problem: pupils naturally remember a number rather than a long label. A remembered number can become a run ending choice after two ordinary questions. The menu never explains that numbering changes.
- Evidence: Arrival Bay steps above, screenshots `playtest-menu-labels-15.png` and `16.png`.
- Player goal: ask about failure. Information available: the first menu put failure at two. Hint level used: none. Next step unclear: the number no longer matched the remembered label. Next attempt changed: yes, I had to reread the menu each time.
- Route to: `code-lead`.

### 3. Fatal label gives no signpost and costs all lives
- Scope: in focus
- Command or click: `save`, `talk ai`, `3`, `2`
- Observed: `No, I'm not respectable.` led to `Oh, lovely. Into /dev/null you go. You're part of the empty void now. Nothing written, nothing read, and nobody will ever see or hear from you again.` then `Lives: 0.` and `Game over — lives exhausted. Final score: 0.`
- Why it is a problem: the label reads as a self description, not a dangerous choice. One click removes three lives with no warning, no chance to reconsider and no preserved learning. The menu stays visible after game over with the same fatal item still offered.
- Evidence: fatal branch above, screenshots `playtest-menu-labels-15.png` and `16.png`.
- Player goal: answer a question about being a respectable computer scientist. Information available: the preceding reply asked `Are you one of them?` but said nothing about lives or ending the run. Hint level used: none. Next step unclear: nothing in the menu marked the cost. Next attempt changed: no, the run ended.
- Route to: `content-editor`, with `code-lead` for the post game over menu.

### 4. Greeting style labels repeat with no progress
- Scope: in focus
- Command or click: `1` after `talk ai` in the Hub, `1` after `talk nia`, `1` after `talk mateo`, `1` after `talk kofi`, `3` twice in the sticky node
- Observed: `What should I do next?` repeated the greeting word for word. `What would you like to ask me, Nia?` repeated her greeting. `Are you ready to read, Mateo?` repeated his greeting. `Where do you want to start, Kofi?` repeated his greeting. The thinking option gave `Say it to me as a question, yes or no. I can wait.` then `No hurry. Take the time you need. Give me your word when you're ready.`
- Why it is a problem: these labels promise an open question or a pause and the reply gives neither new information nor a next step. A pupil spends selections learning nothing. The thinking option is defensible as an in character delay, but it leaves the same item available with no exit except a fatal answer or leaving the conversation.
- Evidence: Hub, Intake, Demonstration and Arrival steps above, screenshots `playtest-menu-labels-04.png` to `08.png` and `17.png`.
- Player goal: find the next useful topic. Information available: only the greeting text. Hint level used: none. Next step unclear: the same label remained after the reply. Next attempt changed: no on the first four, and I moved to the substantive label instead.
- Route to: `content-editor`.

### 5. The AI has no numbered menu in three ward rooms
- Scope: in focus
- Command or click: `talk ai` in Intake, Demonstration and Records, then `ask ai about key`, `ask ai about orientation audit`, `ask ai about dial`, `ask ai about finished`
- Observed: `talk ai` printed a greeting and a parenthetical line such as `(Can I ask you something else?)` but the conversation region stayed with the current NPC or was empty. In Demonstration a bare `1` returned `Nothing here answers to that.` In Records the claimed start, dial and finished labels appeared only as parenthetical transcript lines after a direct ask, never as numbered items.
- Why it is a problem: the claimed labels are not available as menu choices where the brief says they are. A pupil cannot click them or see them listed. Access depends on knowing the exact `ask ai about` wording, which is itself only shown in a parenthetical line after the topic has been asked.
- Evidence: Intake, Demonstration and Records steps above, screenshots `playtest-menu-labels-06.png`, `08.png`, `13.png`.
- Player goal: start the audit and find the last step. Information available: the room text pointed to the audit card and the dial but not to the `ask ai about` form for the audit. Hint level used: one `hint` after completion, which did name `ask AI about the orientation to begin`. Next step unclear: yes, until I guessed the direct ask. Next attempt changed: yes, the direct ask started the audit.
- Route to: `code-lead` for the missing menu, with `content-editor` for the label texts.

### 6. Priya starts with one of four claimed labels
- Scope: in focus
- Command or click: `talk priya`, `1`, `ask priya about audit card`, `examine audit card`, repeated `1`
- Observed: first region was `Talking with Priya.` followed by `What did you write down, Priya?` only. The card question and the reason labels came later after direct asks and an examine.
- Why it is a problem: a pupil approaching Priya cannot see the three most useful questions. This is the same progressive disclosure problem as the arrival menu and makes the menu an unreliable index of what can be discussed.
- Evidence: Records steps above, screenshot `playtest-menu-labels-14.png`.
- Player goal: mark the audit card and give a reason. Information available: Priya's greeting said `Ask me about the audit card` but the menu did not offer it. Hint level used: none at that point. Next step unclear: which label would open the card question. Next attempt changed: yes, the direct ask and examine brought the labels in.
- Route to: `content-editor`, with `code-lead` for the menu wiring.

### 7. Conversation region and most recent speaker disagree in Demonstration
- Scope: in focus
- Command or click: `talk mateo`, `talk kofi`, `talk ai`, then `2`
- Observed: after `talk kofi` the log read `Kofi keeps both hands open above the handle...` with `(Where do you want to start, Kofi?)` while the region still read `Talking with Mateo.` and listed Mateo's two labels. After `talk ai` the region still showed Mateo's labels. The following `2` delivered Mateo's reply. Then the region moved to Kofi without a new talk command.
- Why it is a problem: the player is shown one speaker in the menu and a different speaker in the log. Selecting a number can answer the wrong NPC, which is confusing when each NPC owns a different learning step.
- Evidence: Demonstration steps above, screenshots `playtest-menu-labels-07.png` and `08.png`.
- Route to: `code-lead`.

## Incidental findings, out of scope

### I1. Load after game over restores the room but not the life count or conversation
- Scope: incidental, out of scope
- Command or click: Saves tab, then `Load` after the fatal ending
- Observed: `Game loaded.` appeared and `The Arrival Bay` was redisplayed, while the sidebar still read `Score: 0`, `Lives: 0` and the conversation region still listed the AI sticky options.
- Why it is a problem: the player is told the load worked but the restored state still looks like a finished run. I confirmed this once and did not investigate further because save and load are outside this focus.
- Evidence: fatal branch step above, screenshot `playtest-menu-labels-16.png` shows the pre load game over state.
- Route to: `code-lead`.

## Difficulty and fairness assessment

Goal and tools were clear. The arrival reply gave the route within four commands and the Hub reply named the south route and the completion mark. Room descriptions supplied ordinary nouns such as observation card, instruction card, practice key, practice cabinet, audit card and calibration dial. Nia, Mateo, Kofi and Priya all answered their own names and a bare number selected a visible label.

Clue access was uneven. The first menus hid two arrival topics and three Priya topics, and all of the claimed AI labels in Intake, Demonstration and Records were absent from the numbered menu. Those topics were reachable only by typing the exact `ask ai about` or `ask priya about` form, a syntax the game never taught before it was needed. One direct ask in Demonstration was needed after a bare `1` failed. This rewards guessing command grammar rather than understanding the content.

Hints arrived only when I asked for one, after I had already completed the ward. The hint named the three Records jobs in order, identified the stalled audit step and gave `ask AI about the orientation to begin`. It left the reasoning to the pupil but supplied the command. That is a useful level for a GCSE pupil, though the command grammar was still supplied rather than discovered.

Quiz consequences were readable and fair. The starting reply said three correct answers pass, a failed attempt costs no life, attempts are unlimited and hints nudge without giving the answer. Each answer I selected produced an explanation of why it was right and why the other options were wrong. I could explain every success and failure in the quiz.

The fatal branch was the opposite. It cost all three lives for a single label that looked like a self description, gave no warning, and left the same menu on screen after game over. There was no chance to learn from the failure short of restarting. This is disproportionate for the audience and breaks the pattern of safe failure used everywhere else in the ward.

Repeated actions with no new information were the four greeting labels and the thinking option used twice. Time to first meaningful insight was about four commands in Arrival, with the explicit route in the reply to `Why am I here?`. I used one `hint` and several direct asks. Failed attempts were one bare number in Demonstration and two hidden topic searches in Arrival, each followed by a changed attempt that worked. I did not abandon the focus. The challenge level of the quiz and the card reasoning is appropriate for GCSE, but menu navigation and the fatal choice are not.

## Priority list from the player point of view

1. Warn before the fatal answer and stop one menu click from removing all lives. Also clear the menu when the game ends.
2. Show all claimed labels in the first menu of each conversation instead of unlocking them with direct asks.
3. Give the AI a numbered menu in Intake, Demonstration and Records, including the audit, dial and finished labels.
4. Reword or remove the greeting labels that repeat with no progress, and give the thinking option a way forward.
5. Make the conversation region name the NPC who will answer the next number.
6. Out of scope but worth fixing: make Load restore the life count and clear stale conversation after game over.

## Routing

Content findings 1, 3, 4 and 6 go to `content-editor`. Code findings 2, 5 and 7 and incidental I1 go to `code-lead`. Finding 3 needs both owners. No cards, source, tests or documentation were edited during this review.
