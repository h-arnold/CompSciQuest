# Playtest DM D: conversation menu and bare number topic selection

- Purpose: functional verification only
- Focus: the numbered conversation menu, bare number topic selection, out of range refusal, and free text working alongside the menu
- Branch: dialogue-menu at commit 2397405
- Server: <http://localhost:5173/CompSciQuest/>
- Date: 1 December 2026
- Browser: Playwright MCP only, through the Code Mode tools `browser_navigate`, `browser_snapshot`, `browser_type`, `browser_click`, `browser_evaluate` and `browser_take_screenshot`

No content guidance was read and no content quality, difficulty or fairness assessment was made.

## Method

A New Game was started from the title screen. Every command was typed into the Command textbox exactly as a player would type it and submitted with Enter. No walkthrough or script was followed beyond the room's own visible suggestions. No complete playthrough was attempted.

## Exact command sequence and observed transcript

### Step 1. New Game, then movement to the ward

Click: New Game. Observed heading and text:

> The Arrival Bay
> Exits: east

There was no region labelled Conversation and no numbered list on screen. Evidence: `playtest-dm-d-01-no-menu.png`.

Command: `east`. Observed:

> > east
> The Network Hub
> South opens into the Assistance Ward.
> Exits: west, east, north, south

Still no conversation region.

Command: `south`. Observed:

> > south
> Intake Bay
> ... Nia holds the pencil. She keeps its point above the chip and watches the AI. ...
> '... Begin with look. Then examine the observation card, and ask Nia about the observation card. She will do the rest, and I will try not to.'
> Exits: north, east

Still no conversation region.

### Step 2. Free text before a conversation is open

Command: `ask Nia about the observation card`. Observed:

> > ask Nia about the observation card
> Nia keeps the pencil point above the chip and turns to the AI. 'Look at the card and tell me what is on it. You are quicker.' The AI does not lean in. 'No. Looking is the thing I cannot do for you.' The AI turns to you, the card open on the counter. Nia lowers the point and names the chipped corner in her own words. The AI writes on the clipboard. 'Well done, Nia. You looked at the card and said what you saw. I have written it in the space provided, which is not large.' She looks at the small space and writes the word chip in it anyway. 'I stopped describing what I saw. It described it first, and better.'
> (You could ask Nia about the observation card.)

The topic response appeared in the game log. No conversation panel and no numbered menu appeared. This confirms the baseline for focus item 1 and shows the free text path resolves before any conversation is opened.

### Step 3. Opening the conversation and seeing the numbered menu

Command: `talk Nia`. Observed in the game log:

> > talk Nia
> Nia points to the card's chipped corner without waiting to be told. 'That edge is chipped. I saw it myself.'
> (You could ask Nia what she noticed.)

A new region appeared below the log with this visible text:

> Talking with Nia.
>
> 1. You could ask Nia what she noticed.

Evidence: `playtest-dm-d-02-conversation-menu.png` and the full page view `playtest-dm-d-02b-menu-fullpage.png`.

DOM inspection returned:

> `<div class="conversation-panel" role="region" aria-label="Conversation"><div><p>Talking with Nia.</p></div><ol class="conversation-options"><li>You could ask Nia what she noticed.</li></ol></div>`

Computed list style is `decimal`. The number is a rendered ordered list marker. It is visible on screen but is not part of the accessibility text of the list item. An E2E assertion should locate the region by role `region` and name `Conversation`, then assert the list items, rather than asserting the literal string `1.`.

### Step 4. Bare number matching a menu entry

Command: `1`. Observed in the game log:

> > 1
> Nia points to the card's chipped corner without waiting to be told. 'That edge is chipped. I saw it myself.'
> (You could ask Nia what she noticed.)

The corresponding topic response appeared. The conversation region stayed open and showed the same single entry. The panel's DOM nodes were rendered again after the command, but the visible content did not change because that topic was still the only available topic for Nia at this point. No second topic was available in this state, so a visible change of entries could not be demonstrated here.

### Step 5. Number outside the valid range

Command: `2`. Observed in the game log:

> > 2
> Choose a number from 1 to 1.

No NPC topic response followed the refusal. The conversation region stayed open with:

> Talking with Nia.
>
> 1. You could ask Nia what she noticed.

Evidence: `playtest-dm-d-03-out-of-range.png`.

### Step 6. Free text while the menu is open

Command: `examine observation card`. Observed:

> > examine observation card
> INTAKE OBSERVATIONItem on the counter: one card.Note the feature that would identify it in a drawer of otherwise identical cards.Feature: ______________
> The card is clipped flat, one corner is chipped, and a pencil question mark sits beside the chip. The feature line is still blank.

The conversation panel stayed open and unchanged.

Command: `ask Nia about the tally token`. Observed:

> > ask Nia about the tally token
> 'I do not need the AI to name the detail first. I can look, then say what I noticed.'
> (You could ask Nia what she noticed.)

This is a different response from the menu entry response, so the free text command resolved to its own topic normally while the numbered menu remained on screen and the conversation stayed open.

## Verification results

### 1. No menu with no active conversation

- Scope: in focus
- Command or click: New Game, then `east`, then `south`, then `ask Nia about the observation card`
- Observed: no Conversation region and no numbered list on screen
- Why it is a problem: it is not a problem, this is the expected baseline
- Evidence: step 1 and step 2, `playtest-dm-d-01-no-menu.png`
- Verdict: passed

### 2. Opening a conversation shows the header and numbered menu

- Scope: in focus
- Command or click: `talk Nia`
- Observed: `Talking with Nia.` followed by `1. You could ask Nia what she noticed.`
- Why it is a problem: it is not a problem, the expected header and numbered list are present
- Evidence: step 3, `playtest-dm-d-02b-menu-fullpage.png`
- Verdict: passed

### 3. Bare number selects a topic

- Scope: in focus
- Command or click: `1`
- Observed: `Nia points to the card's chipped corner without waiting to be told. 'That edge is chipped. I saw it myself.'` followed by `(You could ask Nia what she noticed.)`. The menu stayed open and showed the same sole entry.
- Why it is a problem: it is not a functional failure. The number resolved to the matching topic response. The brief's phrase that the menu updates could not be shown as a content change because the only topic remained available.
- Evidence: step 4
- Verdict: passed for topic selection, menu content change not demonstrated in this state

### 4. Number outside the valid range is refused

- Scope: in focus
- Command or click: `2`
- Observed: `Choose a number from 1 to 1.` No topic response was spoken. The conversation region stayed open with the same numbered entry.
- Why it is a problem: it is not a problem. The refusal names the valid range, does not speak a topic, and keeps the conversation open.
- Evidence: step 5, `playtest-dm-d-03-out-of-range.png`
- Verdict: passed. The wording `from 1 to 1` reads awkwardly when the menu has one entry, but it does name the valid range.

### 5. Free text works alongside the menu

- Scope: in focus
- Command or click: `ask Nia about the tally token`
- Observed: `'I do not need the AI to name the detail first. I can look, then say what I noticed.'` followed by `(You could ask Nia what she noticed.)`. The numbered menu stayed on screen.
- Why it is a problem: it is not a problem. Free text still resolves to its own response while the menu is present.
- Evidence: step 6
- Verdict: passed

No functional defect was found inside the focus.

## Incidental findings (out of scope)

These were observed while trying to find a state with more than one menu entry. They were not investigated further.

### I1. Tutorial attempt is closed

- Scope: incidental, out of scope
- Command or click: `answer chip`
- Observed: `That attempt is closed. Ask the AI about the orientation to begin again.`
- Why it is a problem: no functional claim was being tested. This is a quiz or tutorial state outside the assigned focus and was not followed up.
- Evidence: step 6 follow up command

### I2. Two spellings of the AI as a conversation target

- Scope: incidental, out of scope
- Command or click: `talk the AI`, then `talk AI`, then `ask the AI about the orientation`
- Observed: `Nothing here answers to that. Have a look around, or type help for the controls.` for the first and third commands. `talk AI` produced `The AI's pointer sinks onto the clipboard. 'There you are. I had hoped you would find us, and you have, which is rather more than the chairs managed.' When you show or give a carried item to someone here, it leaves your hand for good, even if the answer is a general one. A short line tells you the moment it goes.` The conversation region still read `Talking with Nia.` with Nia's entry after that response.
- Why it is a problem: not assessed. It concerns NPC naming and conversation ownership rather than the numbered menu or bare number selection, so it was not probed further.
- Evidence: step 6 follow up commands

## Minimal E2E recipe for the browser tester

1. Click New Game.
2. Assert there is no region named Conversation and no numbered list.
3. Type `east` and Enter.
4. Type `south` and Enter.
5. Type `talk Nia` and Enter.
6. Assert a region named Conversation contains the text `Talking with Nia.` and an ordered list with one item whose text is `You could ask Nia what she noticed.`
7. Type `1` and Enter. Assert the log contains `Nia points to the card's chipped corner without waiting to be told.`
8. Type `2` and Enter. Assert the log contains `Choose a number from 1 to 1.`, assert no new NPC topic response was appended, and assert the Conversation region is still present with the same list item.
9. Type `ask Nia about the tally token` and Enter. Assert the log contains `'I do not need the AI to name the detail first. I can look, then say what I noticed.'` and that the Conversation region is still present.

## Priority list from the player point of view

1. No blocker. All five named behaviours worked in the browser.
2. Nice to have: when the menu has one entry, the refusal reads `Choose a number from 1 to 1.` Consider wording that reads naturally with a single entry. This is a polish point only and was not raised as a defect.
3. Nice to have: an E2E assertion must not expect the literal marker `1.` in accessible text, because the number is a CSS generated list marker.
