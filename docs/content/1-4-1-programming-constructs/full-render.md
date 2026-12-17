# The Market Lane (quest-market-lane)

Premise: The market lane is stuck in a Duck Song loop. A duck waddles from stall to stall all
morning asking each seller for the wrong stock: 'Hey! Got any grapes?' at the bread and lemonade
stalls, and 'Hey! Got any lemonade?' at the grape stall. He refuses what each stall actually sells,
holding up each morning queue in turn; at the grape stall he digs in and stays, so that queue stays
stopped. The lemonade seller already walked him to the grape stall once to get grapes, and he
refused them and asked for lemonade there. The three sellers want an ordinary trading morning back,
and Rogue Value waits in the office for the vine bunch once the formal names and final questions
stand done.
Goal: The bread ticket order, the lemonade variation and the grape sample count stand done. The
stall counts stand confirmed one, two and three in lane order, the final questions stand passed and
the vine bunch handover stands complete.
Outline: Follow the duck's loop up the lane and work the three stalls in sequence, selection and
counted iteration, confirm the lane counts in order, pass the final questions and complete the
handover in the office.
Starting point: You enter the Market Square from the House of Wisdom concourse at the lane mouth.
The three stalls stand along the lane ahead, their queues held up by the duck, who has worked the
row since dawn. No stall task stands done and Rogue Value waits unseen in the office behind the vine
curtain.
Midpoint: The crossed routine is not one refusal but the same Duck Song demand repeated at every
stall. At the grape stall the duck stops and digs in, refusing the grapes and asking for lemonade.
Sequence, selection and a counted repetition must each stand done before the lane counts can advance
in order and the formal names can be learned in the office.
Payoff: The handover stands complete in the office and the east door latch is released. The cabinet
room beyond the office can be entered. The duck's loop is over and trade moves again on the return
through the stalls, where each seller speaks a relief line.
Room: Market Square (room-vine-archway)
Spec topic: Programming constructs (programming-constructs)
Spec reference: 1.4.1 — the construct strand: sequence, selection and iteration, counts and rogue values (`wjec-unit1.md` L1169–1180; amplification L1247–1308).
Status: covered
Teaching: `programming-constructs` (1.4.1), strand only: sequence, selection, iteration, counts and
rogue values are taught, applied and retrieved here. AO1 is taught through the seller accounts in
Pass 1 and the Rogue Value formal topics in the hide. AO2 is assessed in the early and final quizzes
and applied in the five stall and handover puzzles. This quest does not teach identifiers,
subroutines, input/output as a wider strand, string handling, mathematical and logical operations,
local and global variables or arrays.
Completes with: puzzle-rogue-handover

## Enter the Market Square north from the House of Wisdom concourse through the vine archway. (step-enter-vine-archway)

Room: Market Square (room-vine-archway) · Narrative point: startingPoint · Outline: Enter the Market Square north from the House of Wisdom concourse through the vine archway.

**Rooms**

**Market Square (room-vine-archway)**
A small cobbled market square sits just inside the vine archway. Three canvas stalls stand along the
lane ahead: bread first, then lemonade, then grapes under a heavy vine. Each stall has a queue. At
the bread stall, a duck stands at the front, webbed feet planted, bill lifted to the baker. The
baker's face darkens. The same duck has worked the row since dawn, waddling from stall to stall and
holding up each queue in turn, and every seller has turned him away. South, the archway leads back
to the House of Wisdom. North, the lane runs past the bread stall.

Covered here: 1.4.1 Programming constructs (sequence, selection, iteration, counts and rogue
values).

Exit south: The House of Wisdom (room-1-4-concourse)
Exit north: Bread Stall (room-bread-stall)
**The House of Wisdom (room-1-4-concourse)**
Warm air moves through the lattice as you step in, and the light falls in stars of eight points
across the floor of blue tile. Glazed panels of turquoise and white line the walls, and the hall
smells of cedar, brass and paper, with the machine's one low hum under the floor that never quite
stops. the AI (npc-the-ai) has rebuilt this front hall as a madrassa, a place of study in the style
of Abbasid Baghdad. It has named the room for the House of Wisdom, the royal library where
al-Khwarizmi worked. It stands at a plain lectern in front of you with an open treatise
(item-1-4-treatise) before it, a written work of method. Everything in the room has been set exactly
so. A numeral board (item-1-4-numeral-board) waits beside the lectern, its columns ruled in chalk,
with a small circle in one column holding the empty place so the other marks keep theirs.

On the north wall ahead of you a tile panel (item-1-4-tile-panel) repeats its geometry without a
seam. A brass astrolabe (item-1-4-astrolabe), an instrument for reading the sky, hangs beside a
cipher wheel (item-1-4-cipher-wheel). In the corner a water clock (item-1-4-water-clock) marks the
hour, its float rising through a glass jar. A plain mihrab (item-1-4-mihrab), a niche for the
direction of prayer, sits in the eastern wall, left bare. The tile pattern stops at its stone. Three
sealed archways (item-1-4-sealed-archways) break the north wall, labelled SEARCHING AND SORTING,
MAINTAINABLE PROGRAMS and VALIDATION AND VERIFICATION. Their handles are gone, and brown paper
across each one is marked RETURNED TO SENDER. A fourth archway stands open under its vine, and the
lane beyond it smells of warm bread. Covered here: 1.4.1 Programming constructs (sequence,
selection, iteration, counts and rogue values).

Exit south: The Network Hub (room-network-hub)
Exit north: Market Square (room-vine-archway)

## See the duck ask for grapes, refuse the bread and waddle on, hear the baker and examine the bread duck prints. (step-bread-duck-observation)

Room: Bread Stall (room-bread-stall) · Narrative point: startingPoint · Outline: See the duck ask for grapes, refuse the bread and waddle on, hear the baker and examine the bread duck prints.

**Entry state**

- in room Bread Stall (room-bread-stall) (no effectively earlier producer)
- bread seller (npc-bread-seller) in state actorstate-bread-seller-ready (no effectively earlier producer)

**Rooms**

**Bread Stall (room-bread-stall)**
You reach the bread stall behind a queue of morning customers. At the front, the market duck
(npc-market-duck) plants his webbed feet and asks the bread seller (npc-bread-seller):

'Hey! Got any grapes?'

The baker's face darkens. It is clearly not the first time.

'No! I don't sell grapes, as you well know. Buy some bread or be off with you.'

The baker holds out a loaf. The duck refuses it with a wing flick and stamps one webbed foot. Then
he waddles away, waddle-waddle, up the lane to harass the next stall owner. The queue shuffles
forward.

The ticket post (scenery-bread-ticket-post) at the front holds the dough ticket (item-dough-peg),
oven ticket (item-oven-peg) and cart ticket (item-cart-peg), lettered risen dough, hot oven and
delivery cart. The chalk stick (item-loaf-paddle) hangs beside them, and the recipe card
(item-sequence-recipe-card) is pinned where the baker can see it. The bread oven (item-bread-oven),
dough trough (item-dough-trough), loaf shelf (item-loaf-shelf) and delivery cart
(item-delivery-cart) fill the stall. The flour sacks (item-flour-sacks) stand by the side gate, and
the bread duck prints (item-bread-duck-prints) cross the flour dust. The lane north to the lemonade
stall and the way back south to the market square stay shut until the baker has told you why the
duck refused his bread.

Exit south: Market Square (room-vine-archway)
Preconditions: flag `duck-observed-bread` set
Blocked: The baker holds up a floury hand. 'Hold on, mind. You heard that duck ask me for grapes. You'll hear why he would not touch my bread before you wander back.'
State shut: Shut until the baker has explained the refusal
Exit north: Lemonade Stall (room-lemonade-stall)
Preconditions: flag `duck-observed-bread` set
Blocked: The baker taps the counter. 'Hear why that duck turned from my bread first, then follow him up the lane.'
State shut: Shut until the baker has explained the refusal

**Items**

**bread duck prints (item-bread-duck-prints)**
Aliases: bread duck prints, duck prints, prints

**Description**

The webbed prints cross the flour dust by the delivery cart, coming in from the lane and stopping at
the counter. Each one is small and sharp.

**Refusal**

Prints stay in the dust.

**Actors**

**bread seller (npc-bread-seller)**
Aliases: bread seller, baker
Initial state: actorstate-bread-seller-ready

**ActorStates**

**Bread seller at the bread stall, flour to the elbows and one eye on the oven. (actorstate-bread-seller-ready)**
Bread seller at the bread stall, flour to the elbows and one eye on the oven.

**Topics**

**(Why did the duck refuse your bread?) (topic-bread-seller-sequence-pass)**

**Action** (Why did the duck refuse your bread?)

Active when: all(in room Bread Stall (room-bread-stall), not(flag `duck-observed-bread` set))

**Room description after this action: Bread Stall**

The duck has waddled on up the lane, and the queue at the bread stall shuffles forward. The bread
seller (npc-bread-seller) works the counter with flour to his elbows, sliding loaves into a row and
calling the next order.

The ticket post (scenery-bread-ticket-post) at the front holds the dough ticket (item-dough-peg),
oven ticket (item-oven-peg) and cart ticket (item-cart-peg), lettered risen dough, hot oven and
delivery cart. The chalk stick (item-loaf-paddle) hangs beside them, and the recipe card
(item-sequence-recipe-card) is pinned where the baker can see it. The bread oven (item-bread-oven),
dough trough (item-dough-trough), loaf shelf (item-loaf-shelf) and delivery cart
(item-delivery-cart) fill the stall. The flour sacks (item-flour-sacks) stand by the side gate, and
the bread duck prints (item-bread-duck-prints) cross the flour dust. North lies the lemonade stall.
South, the market square leads back toward the House of Wisdom.

**Reply**

'He came asking for grapes, and my loaf did not please him. He has been working the lane since dawn,
and my queue pays for it.'

**(What does sequence mean?) (topic-bread-seller-sequence-rule)**

**Action** (What does sequence mean?)

Active when: all(in room Bread Stall (room-bread-stall), flag `duck-observed-bread` set, not(bread seller (npc-bread-seller) knows topic (What does sequence mean?) (topic-bread-seller-sequence-rule)))

**Reply**

'Sequence is instructions done one after another, each step finished before the next starts. Asking
for two pieces of data works the same way: the first answer comes back before the second.'

**(Will you test me on sequence and selection?) (topic-bread-seller-quiz-waiting)**

**Action** (Will you test me on sequence and selection?)

Active when: all(in room Bread Stall (room-bread-stall), not(all(flag `duck-observed-bread` set, flag `duck-observed-lemonade` set, flag `duck-observed-grape` set)), not(passed quiz-bread-early))

**Reply**

**Variant**
When:

- flag `duck-observed-bread` set
- not(flag `duck-observed-lemonade` set)

'Bread's watched, so follow the duck. He asks for grapes at the lemonade stall, and that's the next
watch before my questions.'

**Variant**
When:

- flag `duck-observed-bread` set
- flag `duck-observed-lemonade` set
- not(flag `duck-observed-grape` set)

'Two stalls watched and one to go. The duck asks for lemonade at the grape stall, so finish the
round and come back for my questions.'

**Default**

'Not yet, mind. You saw the duck ask me for grapes. Hear why he left my bread untouched first, then
follow him north and watch him at the next two stalls before I test you on sequence and selection.'

**(Take what I am carrying.) (topic-bread-seller-give-bunch)**

**Action** (Take what I am carrying.)

Active when: all(in room Bread Stall (room-bread-stall), not(flag `handover-complete` set))

**Reply variant 1 of 2 · rotating**

'I take no bunch at the bread counter. Keep those grapes for the hunter after her test.'

**Reply variant 2 of 2 · rotating**

'No trade in bunches here. The hunter's test comes before the grapes.'

**(Look at what I am carrying.) (topic-bread-seller-show-bunch)**

**Action** (Look at what I am carrying.)

Active when: all(in room Bread Stall (room-bread-stall), not(flag `handover-complete` set))

**Reply variant 1 of 2 · rotating**

'I sell bread, and neither a bunch nor a mint is bread. Keep the bunch for the hunter after her test
and the mint for the lemonade counter.'

**Reply variant 2 of 2 · rotating**

'That's not bread, and I've loaves to sell. The mint goes to the lemonade counter, and the grapes to
the hunter after her test.'

**(What is baking at this stall?) (topic-bread-seller-default)**

**Action** (What is baking at this stall?)

Active when: in room Bread Stall (room-bread-stall)

**Reply variant 1 of 2 · rotating**

'Dough first, always. It proves under the cloth, the oven takes it next, and the cart last. One
after another, and the tickets on the post carry that order.'

**Reply variant 2 of 2 · rotating**

'Dough is proving under the cloth, and the oven is hot for the next batch. That duck turns from
bread to grapes while my loaves cool and the queue waits.'

## See the duck ask the lemonade seller for grapes, refuse the jug and waddle on, hear her account and examine the prints. (step-lemonade-duck-observation)

Room: Lemonade Stall (room-lemonade-stall) · Narrative point: startingPoint · Outline: See the duck ask the lemonade seller for grapes, refuse the jug and waddle on, hear her account and examine the prints.

**Entry state**

- in room Lemonade Stall (room-lemonade-stall) (no effectively earlier producer)
- lemonade seller (npc-lemonade-seller) in state actorstate-lemonade-seller-ready (no effectively earlier producer)

**Rooms**

**Lemonade Stall (room-lemonade-stall)**
You reach the lemonade stall behind another queue. At the front, the market duck (npc-market-duck)
plants his webbed feet and asks the lemonade seller (npc-lemonade-seller):

'Hey! Got any grapes?'

The seller's jaw sets. She has heard this before.

'No! I sell lemonade, as you well know. I have walked you to the grape stall once already. Buy a jug
or be off with you.'

The seller lifts a jug from behind the counter. The duck refuses the lemonade with a wing flick and
stamps one webbed foot. Then he waddles away, waddle-waddle, up the lane to harass the next stall
owner. The queue shuffles forward.

The mint bunch (item-mint-bunch) hangs wilted by its twine, and the plain jug (item-plain-jug) and
mint jug (item-mint-jug) stand ready behind the lemonade counter (item-lemonade-counter), one pale
and clear, one clouded green. The jug note (item-selection-note) is pinned to the shelf edge. The
lemon crate (item-lemon-crate) holds mostly empty straw, and the vinegar crates
(item-vinegar-crates) stand behind you. The lemonade duck prints (item-lemonade-duck-prints) freckle
the dust by the counter. The way back south to the bread stall and the lane north up to the grape
stall's hanging vine stay shut until the lemonade seller has told you why the duck refused her
lemonade.

Exit south: Bread Stall (room-bread-stall)
Preconditions: flag `duck-observed-lemonade` set
Blocked: The lemonade seller plants a hand flat on the counter. 'Not so fast. That duck asked me for grapes right in front of you. Before you step back down the lane, hear why my lemonade did not please him.'
State shut: Shut until the lemonade seller has explained the refusal
Exit north: Grape Stall (room-grape-stall)
Preconditions: flag `duck-observed-lemonade` set
Blocked: The lemonade seller does not move from her counter. 'That duck turned away from my jugs, and I've the reason why. Hear it before you climb to the grape stall.'
State shut: Shut until the lemonade seller has explained the refusal

**Items**

**lemonade duck prints (item-lemonade-duck-prints)**
Aliases: lemonade duck prints, duck prints, prints

**Description**

Webbed duck prints cross the dust by the counter, small and sharp. They come in from the lane, turn
a tight circle and stop at the shelf.

**Refusal**

Prints stay in the dust.

**Actors**

**lemonade seller (npc-lemonade-seller)**
Aliases: lemonade seller
Initial state: actorstate-lemonade-seller-ready

**ActorStates**

**Lemonade seller behind the counter, sleeves rolled and jaw set, wiping the same glass ring twice between glances at the lane. (actorstate-lemonade-seller-ready)**
Lemonade seller behind the counter, sleeves rolled and jaw set, wiping the same glass ring twice
between glances at the lane.

**Topics**

**(Why did the duck refuse your lemonade?) (topic-lemonade-seller-selection-pass)**

**Action** (Why did the duck refuse your lemonade?)

Active when: all(in room Lemonade Stall (room-lemonade-stall), not(flag `duck-observed-lemonade` set))

**Room description after this action: Lemonade Stall**

The duck has waddled on up the lane, and the queue at the lemonade stall shuffles forward. The
lemonade seller (npc-lemonade-seller) keeps the stall, sleeves rolled, wiping the same glass ring
twice.

The mint bunch (item-mint-bunch) hangs wilted by its twine, and the plain jug (item-plain-jug) and
mint jug (item-mint-jug) stand ready behind the lemonade counter (item-lemonade-counter), one pale
and clear, one clouded green. The jug note (item-selection-note) is pinned to the shelf edge. The
lemon crate (item-lemon-crate) holds mostly empty straw, and the vinegar crates
(item-vinegar-crates) stand behind you. The lemonade duck prints (item-lemonade-duck-prints) freckle
the dust by the counter. South, the bread stall's oven glow warms the boards. North, the lane climbs
to the grape stall's hanging vine.

**Reply**

'Grapes he wants, and a jug of my lemonade going to waste. I poured it before dawn and he turned his
bill away. I have walked him to the grape stall once already.'

**(What is selection?) (topic-lemonade-seller-selection-meaning)**

**Action** (What is selection?)

Active when: all(in room Lemonade Stall (room-lemonade-stall), flag `duck-observed-lemonade` set, not(lemonade seller (npc-lemonade-seller) knows topic (What is selection?) (topic-lemonade-seller-selection-meaning)))

**Reply**

'From the stock in front of me, selection is decision making. The next instruction depends on a
condition, and a condition is a test that comes out true or false.'

**(How does the mint decide which jug?) (topic-lemonade-seller-selection-mint)**

**Action** (How does the mint decide which jug?)

Active when: all(in room Lemonade Stall (room-lemonade-stall), lemonade seller (npc-lemonade-seller) knows topic (What is selection?) (topic-lemonade-seller-selection-meaning), not(lemonade seller (npc-lemonade-seller) knows topic (How does the mint decide which jug?) (topic-lemonade-seller-selection-mint)))

**Reply**

'If the mint is fresh, I serve mint lemonade. If it is wilted, I serve plain lemonade. Check the
mint first, then choose.'

**(Are there other ways to write a choice?) (topic-lemonade-seller-selection-forms)**

**Action** (Are there other ways to write a choice?)

Active when: all(in room Lemonade Stall (room-lemonade-stall), lemonade seller (npc-lemonade-seller) knows topic (How does the mint decide which jug?) (topic-lemonade-seller-selection-mint), not(lemonade seller (npc-lemonade-seller) knows topic (Are there other ways to write a choice?) (topic-lemonade-seller-selection-forms)))

**Reply**

'An if statement runs its instructions when its condition is true. A switch statement compares a
value with several cases and runs only the matching case.'

**(Take what I carry for the duck.) (topic-lemonade-seller-give-bunch)**

**Action** (Take what I carry for the duck.)

Active when: all(in room Lemonade Stall (room-lemonade-stall), not(flag `handover-complete` set))

**Reply variant 1 of 2 · rotating**

'Keep your bunch. I sell lemonade, and grapes don't pour. The hunter takes them after her test, and
the duck takes nothing at all.'

**Reply variant 2 of 2 · rotating**

'No bunch trade at my counter. Carry it north and let the hunter finish her test first. I sell
lemonade, and I'd like to sell some before the ice goes.'

**(Look at what I carry here.) (topic-lemonade-seller-show-bunch)**

**Action** (Look at what I carry here.)

Active when: all(in room Lemonade Stall (room-lemonade-stall), not(flag `handover-complete` set))

**Reply variant 1 of 2 · rotating**

'That's not lemonade, and I sell only what's in my jugs. The duck asks me for grapes, and I've none
to sell him. Put that away before you wear it out showing it to people who sell drinks.'

**Reply variant 2 of 2 · rotating**

'I've a counter to run, not a show to watch. The bunch belongs to the hunter after her test, and the
wilted mint is fit for nothing. Neither fills a jug of lemonade.'

**(What should I make of your stock?) (topic-lemonade-seller-default)**

**Action** (What should I make of your stock?)

Active when: in room Lemonade Stall (room-lemonade-stall)

**Reply variant 1 of 2 · rotating**

'Mint's wilted this morning, so read the note and check the leaves before you choose a jug. The
counter is waiting on the right one.'

**Reply variant 2 of 2 · rotating**

'Few lemons left, and the two jugs wait on a decision. My counter's ready the moment the right one
stands on it. Until then I'll be here, wiping the same ring off the wood.'

## See the duck ask for lemonade and refuse the grapes, hear the grape seller account and take the duck warning. (step-grape-duck-observation)

Room: Grape Stall (room-grape-stall) · Narrative point: startingPoint · Outline: See the duck ask for lemonade and refuse the grapes, hear the grape seller account and take the duck warning.

**Entry state**

- in room Grape Stall (room-grape-stall) (no effectively earlier producer)
- grape seller (npc-grape-seller) in state actorstate-grape-seller-ready (no effectively earlier producer)
- market duck (npc-market-duck) in state actorstate-market-duck-ready (no effectively earlier producer)

**Rooms**

**Grape Stall (room-grape-stall)**
You reach the grape stall behind a third queue. At the front, the market duck (npc-market-duck)
plants his webbed feet and asks the grape seller (npc-grape-seller):

'Hey! Got any lemonade?'

The seller's smile tightens. He has heard this before too.

'Behold! A grape stall, not a lemonade stand, as you well know. Buy a bunch or be off with you.'

The seller holds out a bunch. The duck refuses the grapes with a wing flick and stamps one webbed
foot. He does not waddle away. The queue waits.

The sample grapes (item-sample-grapes) sit on the front counter with the tasting card
(item-iteration-card) beside them. The grape vine (item-grape-vine) hangs overhead, and the vine
bunch (item-vine-bunch) swings from it on a tied stem. The boot prints (item-boot-prints) cross the
mud east toward the vine curtain (item-vine-curtain). The grape duck prints (item-grape-duck-prints)
dent the dust by the south lane. South, the lane runs back down to the lemonade stall.

Exit south: Lemonade Stall (room-lemonade-stall)
Exit east: Shady Office (room-back-street-hide)
Preconditions: flag `back-street-open` set
Blocked: The vine curtain stays shut across the back street mouth. The lane past the stalls is not cleared yet.
State shut: Shut until the lane past the stalls is cleared

**Items**

**grape duck prints (item-grape-duck-prints)**
Aliases: grape duck prints, duck prints, prints

**Description**

Webbed duck prints cross the dust by the stall edge, small and sharp. They come in from the lane and
circle once before fading under the counter.

**Refusal**

Prints stay in the dust.

**Actors**

**grape seller (npc-grape-seller)**
Aliases: grape seller
Initial state: actorstate-grape-seller-ready
**market duck (npc-market-duck)**
Aliases: market duck, duck, duck, duck
Initial state: actorstate-market-duck-ready

**ActorStates**

**Grape seller at the grape stall, a dark bunch balanced in one hand and a grape leaf fanning his brow with the other. (actorstate-grape-seller-ready)**
Grape seller at the grape stall, a dark bunch balanced in one hand and a grape leaf fanning his brow
with the other.
**Market duck at the stall front, webbed feet planted, asking for the wrong stock in a flat, cheerful voice. (actorstate-market-duck-ready)**
Market duck at the stall front, webbed feet planted, asking for the wrong stock in a flat, cheerful
voice.

**Topics**

**(Why does the duck refuse your grapes?) (topic-grape-seller-duck-pass)**

**Action** (Why does the duck refuse your grapes?)

Active when: all(in room Grape Stall (room-grape-stall), not(flag `duck-observed-grape` set))

**Reply**

Behold a duck who demands lemonade under a vine of grapes. I offered him my finest bunch and he
turned his bill from it.

**(Why does he keep asking?) (topic-grape-seller-duck-repeat)**

**Action** (Why does he keep asking?)

Active when: all(in room Grape Stall (room-grape-stall), flag `duck-observed-grape` set, not(grape seller (npc-grape-seller) knows topic (Why does he keep asking?) (topic-grape-seller-duck-repeat)))

**Reply**

Behold a demand that will not change. He asks for lemonade, I hold grapes, and he asks again. The
same ask goes round while the stock stays the same.

**(Should I try to reason with the duck?) (topic-grape-seller-duck-warning)**

**Action** (Should I try to reason with the duck?)

Active when: all(in room Grape Stall (room-grape-stall), flag `duck-observed-grape` set, grape seller (npc-grape-seller) knows topic (Why does he keep asking?) (topic-grape-seller-duck-repeat), not(flag `duck-warning-heard` set))

**Reply**

Behold a creature who will not hear reason. He has all morning to outlast your argument, and a
webbed foot made for stamping on your toes. Walk away south and leave him to it.

**(Take what I am carrying back.) (topic-grape-seller-give-bunch)**

**Action** (Take what I am carrying back.)

Active when: all(in room Grape Stall (room-grape-stall), not(flag `handover-complete` set))

**Reply variant 1 of 2 · rotating**

Keep my bunch in your hands, for I give nothing at this stall. The duck refuses grapes and asks for
lemonade, and the hunter in the office east has the only claim on that stem once her test is done.

**Reply variant 2 of 2 · rotating**

The bunch stays on its errand east until the hunter's test is done, so carry it where it is wanted.

**(Look at what I am carrying here.) (topic-grape-seller-show-bunch)**

**Action** (Look at what I am carrying here.)

Active when: all(in room Grape Stall (room-grape-stall), not(flag `handover-complete` set))

**Reply variant 1 of 2 · rotating**

Behold goods for other counters. My bunch is bound east for the hunter's office once her test is
answered, and the wilted mint is bound south for the lemonade counter. Neither is for display at my
stall.

**Reply variant 2 of 2 · rotating**

My stall trades in grapes alone. Whatever you are showing, the bunch belongs east with the hunter
once her test is done, and the mint belongs south at the lemonade counter. Put it away.

**(What grows over your stall?) (topic-grape-seller-default)**

**Action** (What grows over your stall?)

Active when: in room Grape Stall (room-grape-stall)

**Reply variant 1 of 2 · rotating**

Grapes grow over this stall, picked and tied by these hands. Read the card beside the bowl, and it
will tell you what to do with the samples.

**Reply variant 2 of 2 · rotating**

Loose grapes wait in the bowl, dusty and dark, and the tasting card spells the count I am pleased to
speak aloud. When the tally reaches its number, the vine yields its bunch.

## Face the duck repeated demand, then walk away before the final step. (step-duck-demand-loop)

Room: Grape Stall (room-grape-stall) · Narrative point: startingPoint · Outline: Face the duck repeated demand, then walk away before the final step.

**Entry state**

- produced by step-grape-duck-observation (topic-grape-seller-duck-warning): flag `duck-warning-heard` set
- in room Grape Stall (room-grape-stall) (no effectively earlier producer)
- market duck (npc-market-duck) in state actorstate-market-duck-ready (no effectively earlier producer)

**Rooms**

**Grape Stall (room-grape-stall)**
_Full text under [step-grape-duck-observation](#see-the-duck-ask-for-lemonade-and-refuse-the-grapes-hear-the-grape-seller-account-and-take-the-duck-warning-step-grape-duck-observation)._

You reach the grape stall behind a third queue. At the front, the market duck (npc-market-duck)
plants his webbed feet and asks the grape seller (npc-grape-seller):

'Hey! Got any lemonade?'

The seller's smile tightens. He has heard this before too.

'Behold! A grape stall, not a lemonade stand, as you well know. Buy a bunch or be off with you.'

The seller holds out a bunch. The duck refuses the grapes with a wing flick and stamps one webbed
foot. He does not waddle away. The queue waits.

The sample grapes (item-sample-grapes) sit on the front counter with the tasting card
(item-iteration-card) beside them. The grape vine (item-grape-vine) hangs overhead, and the vine
bunch (item-vine-bunch) swings from it on a tied stem. The boot prints (item-boot-prints) cross the
mud east toward the vine curtain (item-vine-curtain). The grape duck prints (item-grape-duck-prints)
dent the dust by the south lane. South, the lane runs back down to the lemonade stall.

**Actors**

**market duck (npc-market-duck)**
Aliases: market duck, duck, duck, duck
Initial state: actorstate-market-duck-ready

**ActorStates**

**Market duck at the stall front, webbed feet planted, asking for the wrong stock in a flat, cheerful voice. (actorstate-market-duck-ready)**
_Full text under [step-grape-duck-observation](#see-the-duck-ask-for-lemonade-and-refuse-the-grapes-hear-the-grape-seller-account-and-take-the-duck-warning-step-grape-duck-observation)._

**Topics**

**(What do you want?) (topic-duck-demand-one)**

**Action** (What do you want?)

Active when: all(in room Grape Stall (room-grape-stall), flag `duck-warning-heard` set, not(flag `duck-loop-1` set), not(flag `handover-complete` set))

**Reply**

'Hey! Got any lemonade?' The duck stamps one webbed foot beside the bowl and turns his head toward
the lemonade side of the lane. Dust lifts off the boards.

**(You still want the wrong thing.) (topic-duck-demand-two)**

**Action** (You still want the wrong thing.)

Active when: all(in room Grape Stall (room-grape-stall), flag `duck-warning-heard` set, flag `duck-loop-1` set, not(flag `duck-loop-2` set), not(flag `handover-complete` set))

**Reply**

'Hey! Got any lemonade?' The duck stamps both webbed feet and the sample bowl rattles on its board.
His bill stays turned toward the lemonade side of the lane.

**(Stop blocking the bowl.) (topic-duck-demand-three)**

**Action** (Stop blocking the bowl.)

Active when: all(in room Grape Stall (room-grape-stall), flag `duck-warning-heard` set, flag `duck-loop-2` set, not(flag `duck-loop-3` set), not(flag `handover-complete` set))

**Reply**

'Hey! Got any lemonade?' The duck spreads his wings across the stall edge and drums until the board
jumps, with the bowl hidden behind him. His head swings from the grapes to the lemonade side and
back.

**(That is enough.) (topic-duck-frustration-final)**

**Action** (That is enough.)

Active when: all(in room Grape Stall (room-grape-stall), flag `duck-loop-3` set, not(flag `duck-hazard-fired` set), not(flag `handover-complete` set))

**Reply**

'Hey! Got any lemonade?' The duck whirls in place, feathers puffing wide, and drums his webbed feet
in a blur. The sample bowl rattles to the edge of the board and stops. His bill points toward the
lemonade side of the lane and does not move.

**(Walk away from the duck.) (topic-duck-walk-away)**

**Action** (Walk away from the duck.)

Active when: all(in room Grape Stall (room-grape-stall), flag `duck-warning-heard` set, not(flag `duck-loop-3` set), not(flag `handover-complete` set))

**Reply variant 1 of 2 · rotating**

You step back from the duck, and his demand goes unanswered. He turns to the bowl and stamps once.

**Reply variant 2 of 2 · rotating**

You step back from the duck, and he does not follow. His head turns toward the lemonade side, then
settles on the bowl.

**(Take this from the grape stall.) (topic-duck-give-refusal)**

**Action** (Take this from the grape stall.)

Active when: all(in room Grape Stall (room-grape-stall), not(flag `handover-complete` set))

**Reply variant 1 of 2 · rotating**

'Hey! Got any lemonade?' The duck turns his back on the offer and points his bill toward the
lemonade side. He takes nothing.

**Reply variant 2 of 2 · rotating**

'Hey! Got any lemonade?' The duck steps back and stamps once, bill toward the south lane. He takes
nothing.

**(Look at what I am carrying.) (topic-duck-show-refusal)**

**Action** (Look at what I am carrying.)

Active when: all(in room Grape Stall (room-grape-stall), not(flag `handover-complete` set))

**Reply variant 1 of 2 · rotating**

'Hey! Got any lemonade?' The duck looks past your hands toward the lemonade side and turns his bill
from the offer. His webbed foot taps once.

**Reply variant 2 of 2 · rotating**

'Hey! Got any lemonade?' The duck lowers his head, stamps once and keeps his eyes on the lane south.
The offer goes unseen.

**(Duck?) (topic-duck-default)**

**Action** (Duck?)

Active when: all(in room Grape Stall (room-grape-stall), not(flag `handover-complete` set))

**Reply variant 1 of 2 · rotating**

'Hey! Got any lemonade?' The duck stamps at the stall front and flicks a wing at the grapes. His
bill points south, toward the lemonade.

**Reply variant 2 of 2 · rotating**

'Hey! Got any lemonade?' The duck blocks the stall front and stamps, and the grapes sit untouched
behind him. He turns his head from every offer.

**Nodes**

**node-duck-demand**
**(You still want the wrong thing.) (topic-duck-demand-two)**
_Full text under [step-duck-demand-loop](#face-the-duck-repeated-demand-then-walk-away-before-the-final-step-step-duck-demand-loop)._

**(Stop blocking the bowl.) (topic-duck-demand-three)**
_Full text under [step-duck-demand-loop](#face-the-duck-repeated-demand-then-walk-away-before-the-final-step-step-duck-demand-loop)._

**(That is enough.) (topic-duck-frustration-final)**
_Full text under [step-duck-demand-loop](#face-the-duck-repeated-demand-then-walk-away-before-the-final-step-step-duck-demand-loop)._

**(Walk away from the duck.) (topic-duck-walk-away)**
_Full text under [step-duck-demand-loop](#face-the-duck-repeated-demand-then-walk-away-before-the-final-step-step-duck-demand-loop)._

**(Duck?) (topic-duck-default) (default)**
_Full text under [step-duck-demand-loop](#face-the-duck-repeated-demand-then-walk-away-before-the-final-step-step-duck-demand-loop)._

**Hazards**

**hazard-duck-demand-loop**
Trigger: on event `flag-changed`
When: all(flag `duck-warning-heard` set, flag `duck-hazard-fired` set, in room Grape Stall (room-grape-stall))
Effects: message:
The duck's webbed feet drum the boards in a blur, and 'Hey! Got any lemonade?' rings out over the stall. One life lost. The stall spins, the drumming fades, and you are back in the market square with every earlier step still done. Leave the duck to his argument, and walk back north up the lane only when you are ready to face him.; changes lives by -1: the duck demand loop ran to its final step at the grape stall; moves the player to Market Square (room-vine-archway): returned to the market square after the duck demand loop
Once: yes

## Return to the bread stall and pass the early questions with the bread seller. (step-bread-early-quiz)

Room: Bread Stall (room-bread-stall) · Narrative point: startingPoint · Outline: Return to the bread stall and pass the early questions with the bread seller.

**Entry state**

- produced by step-bread-duck-observation (topic-bread-seller-sequence-pass): flag `duck-observed-bread` set
- produced by step-lemonade-duck-observation (topic-lemonade-seller-selection-pass): flag `duck-observed-lemonade` set
- produced by step-grape-duck-observation (topic-grape-seller-duck-pass): flag `duck-observed-grape` set
- in room Bread Stall (room-bread-stall) (no effectively earlier producer)
- bread seller (npc-bread-seller) in state actorstate-bread-seller-ready (no effectively earlier producer)

**Rooms**

**Bread Stall (room-bread-stall)**
_Full text under [step-bread-duck-observation](#see-the-duck-ask-for-grapes-refuse-the-bread-and-waddle-on-hear-the-baker-and-examine-the-bread-duck-prints-step-bread-duck-observation)._

The duck has waddled on up the lane, and the queue at the bread stall shuffles forward. The bread
seller (npc-bread-seller) works the counter with flour to his elbows, sliding loaves into a row and
calling the next order.

The ticket post (scenery-bread-ticket-post) at the front holds the dough ticket (item-dough-peg),
oven ticket (item-oven-peg) and cart ticket (item-cart-peg), lettered risen dough, hot oven and
delivery cart. The chalk stick (item-loaf-paddle) hangs beside them, and the recipe card
(item-sequence-recipe-card) is pinned where the baker can see it. The bread oven (item-bread-oven),
dough trough (item-dough-trough), loaf shelf (item-loaf-shelf) and delivery cart
(item-delivery-cart) fill the stall. The flour sacks (item-flour-sacks) stand by the side gate, and
the bread duck prints (item-bread-duck-prints) cross the flour dust. North lies the lemonade stall.
South, the market square leads back toward the House of Wisdom.

**Actors**

**bread seller (npc-bread-seller)**
Aliases: bread seller, baker
Initial state: actorstate-bread-seller-ready

**ActorStates**

**Bread seller at the bread stall, flour to the elbows and one eye on the oven. (actorstate-bread-seller-ready)**
_Full text under [step-bread-duck-observation](#see-the-duck-ask-for-grapes-refuse-the-bread-and-waddle-on-hear-the-baker-and-examine-the-bread-duck-prints-step-bread-duck-observation)._

**Topics**

**(I watched the duck at every stall. Test me.) (topic-bread-seller-quiz-early)**

**Action** (I watched the duck at every stall. Test me.)

Active when: all(in room Bread Stall (room-bread-stall), flag `duck-observed-bread` set, flag `duck-observed-lemonade` set, flag `duck-observed-grape` set, not(passed quiz-bread-early))

**Reply variant 1 of 2 · rotating**

'Right, you've seen the duck ask for the wrong stock at all three stalls. My early questions cover
sequence and selection. Read each question to the end, then trace the order or test the condition
before you answer. Ready when you are.'

**Reply variant 2 of 2 · rotating**

'Back for another go, then. Trace the order from the top and check the condition before you take a
branch. My early questions can run again.'

**Quizzes**

**quiz-bread-early**
Actor: bread seller (npc-bread-seller)
Topic: Programming constructs (programming-constructs)
Pass mark: 3
Score: 1
**The seller works down his counter card: wrap the loaf, count the change, wish the customer well. You watch him finish each line before he starts the next. What does sequence mean in an algorithm? (q-bread-early-1)**

- Instructions repeat until a condition is met
- Instructions are chosen based on a condition
- correct: Instructions are processed one after another
- Instructions all run at the same time
  Explanation: Sequence is a set of instructions processed one after another, so each line finishes
  before the next begins. Asking for two pieces of data works the same way, and so does the card, with
  the change counted after the loaf is wrapped. Nothing there repeats or tests a condition, so it is
  neither iteration nor selection, and the lines cannot all run at once.
  **The seller checks one thing before he acts: if the customer wants the loaf sliced, slice it, otherwise bag it whole. You hear both choices before he moves. What does selection mean in an algorithm? (q-bread-early-2)**
- correct: The next instruction is chosen based on a condition
- Instructions are processed one after another with no choice
- Instructions repeat based on a condition or a set count
- Instructions are processed in reverse order
  Explanation: Selection is decision making, so the next instruction depends on a condition, here
  whether the customer wants the loaf sliced. Sequence runs every line in turn with no choice,
  iteration repeats lines, and reverse order is only an order with no condition in it. Selection is
  normally written with an if statement, or a switch statement with cases where one matching case
  runs.
  **The seller hands you a training card, not his real morning card. It reads: first lift the shutter, second slide the tray out, third ring the small bell, fourth close the shutter. Follow it from the top. Which move runs second? (q-bread-early-3)**
- Lift the shutter
- correct: Slide the tray out
- Ring the small bell
- Close the shutter
  Explanation: Sequence runs down the list in order, so the second line is the second move. Lift the
  shutter is first, slide the tray out is second, the bell is third and closing the shutter is fourth.
  The bell sounds like the important move, but its position on the card decides, not how it sounds.
  **The seller checks a side shelf that holds two rolls, and you read the rule above it: if the shelf holds fewer than four rolls, bring more rolls, otherwise leave the shelf as it is. He follows the rule. What does he do next? (q-bread-early-4)**
- Leave the shelf as it is
- correct: Bring more rolls to the shelf
- Bring more rolls and leave the shelf as it is
- Wait until the shelf is empty
  Explanation: Selection is decision making, so the next instruction runs based on the condition. Two
  rolls is fewer than four, so the condition is met and the bring more rolls line runs instead of the
  otherwise line. The two lines never run together, and an empty shelf is not the condition the rule
  states.
  On pass: completes topic programming-constructs; sets flag `quiz-passed:quiz-bread-early`; message:
  Sequence and selection stand answered. Both plain, both right.
  On fail: changes lives by -1: Sequence and selection answers went wrong at the bread stall.; moves the player to Market Square (room-vine-archway): A failed attempt sends you back to the market square at the lane mouth.; message:
  Sequence and selection, and something slipped somewhere. One life lighter, and the lane puts you back in the market square. Read each question to the end before you answer, then come back to my counter and we'll run the early questions from the top.

**Hints**

**hint-bread-early-quiz**
Targets: Programming constructs (programming-constructs), quiz-bread-early
Level 1: Two ideas share this quiz: sequence, which runs instructions one after another, and
selection, which chooses the next instruction from a condition. Read each prompt and decide which
idea it asks about before you look at the options. Then check the scenario's order or its condition
against the prompt.
Unlock: counter `failed-attempts:quiz-bread-early` at least 2
Level 2: For an order prompt, number the listed steps and follow them from the top, one at a time,
noting where each step falls. For a condition prompt, write the stated state beside the condition
and decide true or false before you pick. Then cross out every option that contradicts your trace.
Unlock: counter `hints-shown:hint-bread-early-quiz` at least 1
Cooldown: 2 turns

**Exit state**

- On pass: completes topic programming-constructs
- On pass: sets flag `quiz-passed:quiz-bread-early`
- On pass: message:
  Sequence and selection stand answered. Both plain, both right.
- On fail: changes lives by -1: Sequence and selection answers went wrong at the bread stall.
- On fail: moves the player to Market Square (room-vine-archway): A failed attempt sends you back to the market square at the lane mouth.
- On fail: message:
  Sequence and selection, and something slipped somewhere. One life lighter, and the lane puts you back in the market square. Read each question to the end before you answer, then come back to my counter and we'll run the early questions from the top.

## Hear the bread seller describe the three order tickets at the post. (step-bread-peg-guidance)

Room: Bread Stall (room-bread-stall) · Narrative point: startingPoint · Outline: Hear the bread seller describe the three order tickets at the post.

**Entry state**

- produced by step-bread-duck-observation (topic-bread-seller-sequence-pass): flag `duck-observed-bread` set
- produced by step-bread-duck-observation (topic-bread-seller-sequence-rule): bread seller (npc-bread-seller) knows topic (What does sequence mean?) (topic-bread-seller-sequence-rule)
- in room Bread Stall (room-bread-stall) (no effectively earlier producer)
- bread seller (npc-bread-seller) in state actorstate-bread-seller-ready (no effectively earlier producer)

**Actions**

- USE chalk stick (item-loaf-paddle) ON dough ticket (item-dough-peg) in Bread Stall (room-bread-stall): message; sets flag `peg-dough-set`

**Rooms**

**Bread Stall (room-bread-stall)**
_Full text under [step-bread-duck-observation](#see-the-duck-ask-for-grapes-refuse-the-bread-and-waddle-on-hear-the-baker-and-examine-the-bread-duck-prints-step-bread-duck-observation)._

The duck has waddled on up the lane, and the queue at the bread stall shuffles forward. The bread
seller (npc-bread-seller) works the counter with flour to his elbows, sliding loaves into a row and
calling the next order.

The ticket post (scenery-bread-ticket-post) at the front holds the dough ticket (item-dough-peg),
oven ticket (item-oven-peg) and cart ticket (item-cart-peg), lettered risen dough, hot oven and
delivery cart. The chalk stick (item-loaf-paddle) hangs beside them, and the recipe card
(item-sequence-recipe-card) is pinned where the baker can see it. The bread oven (item-bread-oven),
dough trough (item-dough-trough), loaf shelf (item-loaf-shelf) and delivery cart
(item-delivery-cart) fill the stall. The flour sacks (item-flour-sacks) stand by the side gate, and
the bread duck prints (item-bread-duck-prints) cross the flour dust. North lies the lemonade stall.
South, the market square leads back toward the House of Wisdom.

**Items**

**dough ticket (item-dough-peg)**
Aliases: dough ticket, dough tag

**Description**

The dough ticket is pinned to the post, its tag lettered in a careful hand: risen dough. The top
corner curls with the damp.

**Refusal**

Dough ticket pinned here.

**Use text (success)**

Dough ticket stays pinned on the post.
**oven ticket (item-oven-peg)**
Aliases: oven ticket, oven tag

**Description**

The oven ticket hangs beside the dough ticket, its tag lettered hot oven. The card is smoke-stained
at one edge and the pin is bent.

**Refusal**

Oven ticket pinned here.

**Use text (success)**

Oven ticket stays pinned on the post.
**cart ticket (item-cart-peg)**
Aliases: cart ticket, cart tag

**Description**

The cart ticket is the last on the post, its tag lettered delivery cart. The card is creased where a
thumb has checked it.

**Refusal**

Cart ticket pinned here.

**Use text (success)**

Cart ticket stays pinned on the post.
**chalk stick (item-loaf-paddle)**
Aliases: chalk stick, chalk

**Description**

A stub of chalk on a twine loop, kept for the ticket post. Its tip is flat from use, and its dust
whitens the post below.

**Refusal**

Chalk stick fixed here.

**Use text (success)**

Chalk ready.

**Use text (blocked)**

**Variant**
When:

- flag `peg-dough-set` set
- flag `peg-oven-set` set

Wrong ticket. Cart comes last.

**Variant**
When:

- flag `peg-dough-set` set
- not(flag `peg-oven-set` set)

Wrong ticket. Oven comes next.

**Default**

Wrong ticket. Dough comes first.

**Targeted uses**

- Use on dough ticket (item-dough-peg) in Bread Stall (room-bread-stall): message:
  Dough ticket ticked. Dough first.; sets flag `peg-dough-set`
- Use on oven ticket (item-oven-peg) in Bread Stall (room-bread-stall) requires peg-dough-set: message:
  Oven ticket ticked. Oven next.; sets flag `peg-oven-set`
- Use on cart ticket (item-cart-peg) in Bread Stall (room-bread-stall) requires peg-dough-set, peg-oven-set: message:
  Cart ticket ticked. Cart last.; sets flag `peg-cart-set`
  **recipe card (item-sequence-recipe-card)**
  Aliases: recipe card, recipe, sequence card

**Description**

Baker's recipe card. Recipe: 1 knead the dough, 2 heat the oven, 3 load the cart. Each step finishes
before the next begins.

**Refusal**

Recipe card pinned to the post.
**bread oven (item-bread-oven)**
Aliases: bread oven, oven

**Description**

**Variant**
When:

- flag `peg-oven-set` set

The oven's mouth glows orange and its brick face is warm to the hand. The oven ticket is ticked, and
the heat rolls out in slow waves, smelling of crust and wood ash.

**Default**

The bread oven squats at the back of the stall, its brick face warm to the hand and its mouth
glowing orange. Heat rolls out in slow waves, smelling of crust and wood ash.

**Refusal**

Oven fixed here.
**dough trough (item-dough-trough)**
Aliases: dough trough, trough

**Description**

**Variant**
When:

- flag `peg-dough-set` set

The cloth is folded back, and risen dough swells over the rim of the wooden trough, soft and pale.
Flour dusts the boards around it.

**Default**

A deep wooden trough stands under the oven's warmth, a folded cloth over the dough inside. Flour
dusts the rim, and the cloth is tucked in at one corner.

**Refusal**

Dough trough fixed here.
**loaf shelf (item-loaf-shelf)**
Aliases: loaf shelf, shelf

**Description**

The cooling loaves lie in a row on the shelf, each one golden and split along the top. The board is
dusted with flour, and the warm smell is strongest here.

**Refusal**

Loaf shelf fixed here.
**delivery cart (item-delivery-cart)**
Aliases: delivery cart, cart

**Description**

**Variant**
When:

- flag `peg-cart-set` set

The delivery cart's bed is loaded with stacked loaves wrapped in cloth, and the back board is shut
on them. The handles rest on the cobbles, ready to lift.

**Default**

The delivery cart waits by the stall, handles resting on the cobbles and bed empty. A folded sack
covers one wheel, and the back board hangs open.

**Refusal**

Delivery cart fixed here.

**Scenery**

**ticket post (scenery-bread-ticket-post)**
Room: Bread Stall (room-bread-stall)
Aliases: ticket post, order post, post, tickets, order tickets
A wooden post at the front of the stall holds the three order tickets pinned in a row: dough, oven
and cart. Their corners curl with the damp, and each ticket is lettered in a careful hand.

**Actors**

**bread seller (npc-bread-seller)**
Aliases: bread seller, baker
Initial state: actorstate-bread-seller-ready

**ActorStates**

**Bread seller at the bread stall, flour to the elbows and one eye on the oven. (actorstate-bread-seller-ready)**
_Full text under [step-bread-duck-observation](#see-the-duck-ask-for-grapes-refuse-the-bread-and-waddle-on-hear-the-baker-and-examine-the-bread-duck-prints-step-bread-duck-observation)._

**Topics**

**(What do the order tickets at your post show?) (topic-bread-seller-pegs)**

**Action** (What do the order tickets at your post show?)

Active when: all(in room Bread Stall (room-bread-stall), flag `duck-observed-bread` set, bread seller (npc-bread-seller) knows topic (What does sequence mean?) (topic-bread-seller-sequence-rule))

**Reply**

**Variant**
When:

- flag `peg-dough-set` set
- flag `peg-oven-set` set
- flag `peg-cart-set` set

'All three tickets ticked, dough then oven then cart. Morning order's done and the cart stands
loaded. Tell me so and I'll shift the sacks from the side gate.'

**Default**

'Ticket corners curl with the damp, so mind the tags. Dough ticket, risen dough. Oven ticket, hot
oven. Cart ticket, delivery cart. Tick them in order with the chalk, and each ticket waits for the
one before it.'

**Exit state**

- message:
  Dough ticket ticked. Dough first.
- sets flag `peg-dough-set`

## Tick the dough ticket with the chalk stick. (step-bread-peg-dough)

Room: Bread Stall (room-bread-stall) · Narrative point: startingPoint · Outline: Tick the dough ticket with the chalk stick.

**Entry state**

- produced by step-bread-duck-observation (topic-bread-seller-sequence-pass): flag `duck-observed-bread` set
- produced by step-bread-peg-guidance (item-loaf-paddle): flag `peg-dough-set` set

**Actions**

- USE chalk stick (item-loaf-paddle) ON oven ticket (item-oven-peg) in Bread Stall (room-bread-stall) requires flag `peg-dough-set` set: message; sets flag `peg-oven-set`

**Rooms**

**Bread Stall (room-bread-stall)**
_Full text under [step-bread-duck-observation](#see-the-duck-ask-for-grapes-refuse-the-bread-and-waddle-on-hear-the-baker-and-examine-the-bread-duck-prints-step-bread-duck-observation)._

The duck has waddled on up the lane, and the queue at the bread stall shuffles forward. The bread
seller (npc-bread-seller) works the counter with flour to his elbows, sliding loaves into a row and
calling the next order.

The ticket post (scenery-bread-ticket-post) at the front holds the dough ticket (item-dough-peg),
oven ticket (item-oven-peg) and cart ticket (item-cart-peg), lettered risen dough, hot oven and
delivery cart. The chalk stick (item-loaf-paddle) hangs beside them, and the recipe card
(item-sequence-recipe-card) is pinned where the baker can see it. The bread oven (item-bread-oven),
dough trough (item-dough-trough), loaf shelf (item-loaf-shelf) and delivery cart
(item-delivery-cart) fill the stall. The flour sacks (item-flour-sacks) stand by the side gate, and
the bread duck prints (item-bread-duck-prints) cross the flour dust. North lies the lemonade stall.
South, the market square leads back toward the House of Wisdom.

**Items**

**chalk stick (item-loaf-paddle)**
_Full text under [step-bread-peg-guidance](#hear-the-bread-seller-describe-the-three-order-tickets-at-the-post-step-bread-peg-guidance)._

**Use text (blocked)**

**Default**

Wrong ticket. Dough comes first.

Other variants at first appearance: all(flag `peg-dough-set` set, flag `peg-oven-set` set); all(flag `peg-dough-set` set, not(flag `peg-oven-set` set))

**dough ticket (item-dough-peg)**
_Full text under [step-bread-peg-guidance](#hear-the-bread-seller-describe-the-three-order-tickets-at-the-post-step-bread-peg-guidance)._

**Exit state**

- message:
  Oven ticket ticked. Oven next.
- sets flag `peg-oven-set`

## Tick the oven ticket with the chalk stick. (step-bread-peg-oven)

Room: Bread Stall (room-bread-stall) · Narrative point: startingPoint · Outline: Tick the oven ticket with the chalk stick.

**Entry state**

- produced by step-bread-duck-observation (topic-bread-seller-sequence-pass): flag `duck-observed-bread` set
- produced by step-bread-peg-guidance (item-loaf-paddle): flag `peg-dough-set` set
- produced by step-bread-peg-dough (item-loaf-paddle): flag `peg-oven-set` set

**Actions**

- USE chalk stick (item-loaf-paddle) ON cart ticket (item-cart-peg) in Bread Stall (room-bread-stall) requires flag `peg-dough-set` set, flag `peg-oven-set` set: message; sets flag `peg-cart-set`

**Rooms**

**Bread Stall (room-bread-stall)**
_Full text under [step-bread-duck-observation](#see-the-duck-ask-for-grapes-refuse-the-bread-and-waddle-on-hear-the-baker-and-examine-the-bread-duck-prints-step-bread-duck-observation)._

The duck has waddled on up the lane, and the queue at the bread stall shuffles forward. The bread
seller (npc-bread-seller) works the counter with flour to his elbows, sliding loaves into a row and
calling the next order.

The ticket post (scenery-bread-ticket-post) at the front holds the dough ticket (item-dough-peg),
oven ticket (item-oven-peg) and cart ticket (item-cart-peg), lettered risen dough, hot oven and
delivery cart. The chalk stick (item-loaf-paddle) hangs beside them, and the recipe card
(item-sequence-recipe-card) is pinned where the baker can see it. The bread oven (item-bread-oven),
dough trough (item-dough-trough), loaf shelf (item-loaf-shelf) and delivery cart
(item-delivery-cart) fill the stall. The flour sacks (item-flour-sacks) stand by the side gate, and
the bread duck prints (item-bread-duck-prints) cross the flour dust. North lies the lemonade stall.
South, the market square leads back toward the House of Wisdom.

**Items**

**chalk stick (item-loaf-paddle)**
_Full text under [step-bread-peg-guidance](#hear-the-bread-seller-describe-the-three-order-tickets-at-the-post-step-bread-peg-guidance)._

**Use text (blocked)**

**Variant — selected at this step**
When:

- flag `peg-dough-set` set
- flag `peg-oven-set` set

Wrong ticket. Cart comes last.

**oven ticket (item-oven-peg)**
_Full text under [step-bread-peg-guidance](#hear-the-bread-seller-describe-the-three-order-tickets-at-the-post-step-bread-peg-guidance)._

**Exit state**

- message:
  Cart ticket ticked. Cart last.
- sets flag `peg-cart-set`

## Tick the cart ticket with the chalk stick. (step-bread-peg-cart)

Room: Bread Stall (room-bread-stall) · Narrative point: startingPoint · Outline: Tick the cart ticket with the chalk stick.

**Entry state**

- produced by step-bread-duck-observation (topic-bread-seller-sequence-pass): flag `duck-observed-bread` set
- produced by step-bread-peg-guidance (item-loaf-paddle): flag `peg-dough-set` set
- produced by step-bread-peg-dough (item-loaf-paddle): flag `peg-oven-set` set

**Rooms**

**Bread Stall (room-bread-stall)**
_Full text under [step-bread-duck-observation](#see-the-duck-ask-for-grapes-refuse-the-bread-and-waddle-on-hear-the-baker-and-examine-the-bread-duck-prints-step-bread-duck-observation)._

The duck has waddled on up the lane, and the queue at the bread stall shuffles forward. The bread
seller (npc-bread-seller) works the counter with flour to his elbows, sliding loaves into a row and
calling the next order.

The ticket post (scenery-bread-ticket-post) at the front holds the dough ticket (item-dough-peg),
oven ticket (item-oven-peg) and cart ticket (item-cart-peg), lettered risen dough, hot oven and
delivery cart. The chalk stick (item-loaf-paddle) hangs beside them, and the recipe card
(item-sequence-recipe-card) is pinned where the baker can see it. The bread oven (item-bread-oven),
dough trough (item-dough-trough), loaf shelf (item-loaf-shelf) and delivery cart
(item-delivery-cart) fill the stall. The flour sacks (item-flour-sacks) stand by the side gate, and
the bread duck prints (item-bread-duck-prints) cross the flour dust. North lies the lemonade stall.
South, the market square leads back toward the House of Wisdom.

**Items**

**chalk stick (item-loaf-paddle)**
_Full text under [step-bread-peg-guidance](#hear-the-bread-seller-describe-the-three-order-tickets-at-the-post-step-bread-peg-guidance)._

**Use text (blocked)**

**Variant — selected at this step**
When:

- flag `peg-dough-set` set
- flag `peg-oven-set` set

Wrong ticket. Cart comes last.

**cart ticket (item-cart-peg)**
_Full text under [step-bread-peg-guidance](#hear-the-bread-seller-describe-the-three-order-tickets-at-the-post-step-bread-peg-guidance)._

## Complete the bread ticket order at the ticket post. (step-bread-peg-order)

Room: Bread Stall (room-bread-stall) · Narrative point: startingPoint · Outline: Complete the bread ticket order at the ticket post.

**Entry state**

- produced by step-bread-peg-guidance (topic-bread-seller-pegs): flag `bread-pegs-introduced` set
- produced by step-bread-peg-guidance (item-loaf-paddle): flag `peg-dough-set` set
- produced by step-bread-peg-dough (item-loaf-paddle): flag `peg-oven-set` set
- produced by step-bread-peg-oven (item-loaf-paddle): flag `peg-cart-set` set
- produced by step-bread-duck-observation (topic-bread-seller-sequence-pass): flag `duck-observed-bread` set

**Rooms**

**Bread Stall (room-bread-stall)**
_Full text under [step-bread-duck-observation](#see-the-duck-ask-for-grapes-refuse-the-bread-and-waddle-on-hear-the-baker-and-examine-the-bread-duck-prints-step-bread-duck-observation)._

The duck has waddled on up the lane, and the queue at the bread stall shuffles forward. The bread
seller (npc-bread-seller) works the counter with flour to his elbows, sliding loaves into a row and
calling the next order.

The ticket post (scenery-bread-ticket-post) at the front holds the dough ticket (item-dough-peg),
oven ticket (item-oven-peg) and cart ticket (item-cart-peg), lettered risen dough, hot oven and
delivery cart. The chalk stick (item-loaf-paddle) hangs beside them, and the recipe card
(item-sequence-recipe-card) is pinned where the baker can see it. The bread oven (item-bread-oven),
dough trough (item-dough-trough), loaf shelf (item-loaf-shelf) and delivery cart
(item-delivery-cart) fill the stall. The flour sacks (item-flour-sacks) stand by the side gate, and
the bread duck prints (item-bread-duck-prints) cross the flour dust. North lies the lemonade stall.
South, the market square leads back toward the House of Wisdom.

**Items**

**chalk stick (item-loaf-paddle)**
_Full text under [step-bread-peg-guidance](#hear-the-bread-seller-describe-the-three-order-tickets-at-the-post-step-bread-peg-guidance)._

**Use text (blocked)**

**Variant — selected at this step**
When:

- flag `peg-dough-set` set
- flag `peg-oven-set` set

Wrong ticket. Cart comes last.

**dough ticket (item-dough-peg)**
_Full text under [step-bread-peg-guidance](#hear-the-bread-seller-describe-the-three-order-tickets-at-the-post-step-bread-peg-guidance)._
**oven ticket (item-oven-peg)**
_Full text under [step-bread-peg-guidance](#hear-the-bread-seller-describe-the-three-order-tickets-at-the-post-step-bread-peg-guidance)._
**cart ticket (item-cart-peg)**
_Full text under [step-bread-peg-guidance](#hear-the-bread-seller-describe-the-three-order-tickets-at-the-post-step-bread-peg-guidance)._

**Puzzles**

**puzzle-bread-peg-order**
Requirements: flag `bread-pegs-introduced` set; flag `peg-dough-set` set; flag `peg-oven-set` set; flag `peg-cart-set` set
On solve: completes topic programming-constructs; message:
Chalk dust whitens the post. Three tickets hang ticked in morning order: dough, then oven, then cart. The delivery cart waits loaded with cloth-wrapped loaves. The loaves can leave the stall in sequence now.
Topic: Programming constructs (programming-constructs)
Score: 1

**Hints**

**hint-bread-peg-order**
Targets: Programming constructs (programming-constructs), puzzle-bread-peg-order, Bread Stall (room-bread-stall)
Level 1: The bread stall post carries three order tickets, waiting for the chalk. The goal is to
tick them in the morning order. Read all three tags before you tick anything.
Unlock: counter `turns-since:puzzle-bread-peg-order` at least 8
Level 2: Sequence means instructions handled one at a time, in order, each one finished before the
next begins. Each ticket tag names one stage in plain words, and the seller's account and the recipe
card recite those stages in a running order. Set the tag words beside that running order before you
tick.
Unlock: counter `hints-shown:hint-bread-peg-order` at least 1
Level 3: Take one ticket at a time and read its tag first. Find that stage in the running order, and
tick the ticket only when the order has reached it. Then set the ticket aside and check the next one
the same way.
Unlock: counter `hints-shown:hint-bread-peg-order` at least 2
Cooldown: 2 turns

**Exit state**

- completes topic programming-constructs
- message:
  Chalk dust whitens the post. Three tickets hang ticked in morning order: dough, then oven, then cart. The delivery cart waits loaded with cloth-wrapped loaves. The loaves can leave the stall in sequence now.

## Hear the lemonade seller guidance and inspect the mint bunch and both jugs. (step-lemonade-variation-guidance)

Room: Lemonade Stall (room-lemonade-stall) · Narrative point: startingPoint · Outline: Hear the lemonade seller guidance and inspect the mint bunch and both jugs.

**Entry state**

- produced by step-lemonade-duck-observation (topic-lemonade-seller-selection-pass): flag `duck-observed-lemonade` set
- produced by step-lemonade-duck-observation (topic-lemonade-seller-selection-forms): lemonade seller (npc-lemonade-seller) knows topic (Are there other ways to write a choice?) (topic-lemonade-seller-selection-forms)
- in room Lemonade Stall (room-lemonade-stall) (no effectively earlier producer)
- lemonade seller (npc-lemonade-seller) in state actorstate-lemonade-seller-ready (no effectively earlier producer)

**Actions**

- USE plain jug (item-plain-jug) ON lemonade counter (item-lemonade-counter) in Lemonade Stall (room-lemonade-stall): message; sets flag `lemonade-variation-confirmed`
- USE plain jug (item-plain-jug) in Lemonade Stall (room-lemonade-stall): message; sets flag `lemonade-sampled`; changes lives by 1: lemonade sample
- USE mint jug (item-mint-jug) ON lemonade counter (item-lemonade-counter) in Lemonade Stall (room-lemonade-stall): message

**Rooms**

**Lemonade Stall (room-lemonade-stall)**
_Full text under [step-lemonade-duck-observation](#see-the-duck-ask-the-lemonade-seller-for-grapes-refuse-the-jug-and-waddle-on-hear-her-account-and-examine-the-prints-step-lemonade-duck-observation)._

The duck has waddled on up the lane, and the queue at the lemonade stall shuffles forward. The
lemonade seller (npc-lemonade-seller) keeps the stall, sleeves rolled, wiping the same glass ring
twice.

The mint bunch (item-mint-bunch) hangs wilted by its twine, and the plain jug (item-plain-jug) and
mint jug (item-mint-jug) stand ready behind the lemonade counter (item-lemonade-counter), one pale
and clear, one clouded green. The jug note (item-selection-note) is pinned to the shelf edge. The
lemon crate (item-lemon-crate) holds mostly empty straw, and the vinegar crates
(item-vinegar-crates) stand behind you. The lemonade duck prints (item-lemonade-duck-prints) freckle
the dust by the counter. South, the bread stall's oven glow warms the boards. North, the lane climbs
to the grape stall's hanging vine.

**Items**

**mint bunch (item-mint-bunch)**
Aliases: mint bunch, mint
Item: portable

**Description**

A bunch of mint tied with garden twine. Leaves wilted and dark at the edges, and the stems smell
sharp and stale.
**plain jug (item-plain-jug)**
Aliases: plain jug, plain lemonade jug

**Description**

A plain glass jug of lemonade, pale and clear. No mint leaves cloud it, and the cold glass is beaded
with condensation.

**Refusal**

Plain jug fixed here.

**Use text (success)**

Plain jug ready.

**Use text (blocked)**

**Variant**
When:

- flag `lemonade-sampled` set

Plain jug already tasted once.

**Default**

Set plain jug on counter first.

**Targeted uses**

- Use on lemonade counter (item-lemonade-counter) in Lemonade Stall (room-lemonade-stall): message:
  Plain jug on counter. Today's mint condition matched.; sets flag `lemonade-variation-confirmed`
- Use in Lemonade Stall (room-lemonade-stall): message:
  Fiercely sour. Head cleared.; sets flag `lemonade-sampled`; changes lives by 1: lemonade sample
  **mint jug (item-mint-jug)**
  Aliases: mint jug, mint lemonade jug

**Description**

A jug of mint lemonade, clouded green. Mint wilted and dark at the rim, and the drink smells stale.

**Refusal**

Mint jug fixed here.

**Use text (success)**

Mint jug not ready.

**Targeted uses**

- Use on lemonade counter (item-lemonade-counter) in Lemonade Stall (room-lemonade-stall): message:
  Mint wilted. Plain jug is ready today.
  **lemonade counter (item-lemonade-counter)**
  Aliases: lemonade counter, counter

**Description**

**Variant**
When:

- flag `lemonade-variation-confirmed` set

A scrubbed wooden counter. The plain jug stands on it, pale lemonade catching the morning light, and
a stub of chalk sits in the corner.

**Default**

A scrubbed wooden counter, damp in old rings and marked where jugs have stood. A stub of chalk sits
in the corner.

**Refusal**

Counter fixed here.
**jug note (item-selection-note)**
Aliases: jug note, selection note

**Description**

Seller's note, in a sharp hand. If the mint is fresh, serve mint lemonade. If the mint is wilted,
serve plain lemonade. Check the mint first, then choose the jug.

**Refusal**

Jug note pinned to the shelf.
**lemon crate (item-lemon-crate)**
Aliases: lemon crate

**Description**

A slatted lemon crate, its straw mostly empty. Three lemons roll loose at the bottom, and the peel
smell is sharp on the morning air.

**Refusal**

Lemon crate fixed here.

**Actors**

**lemonade seller (npc-lemonade-seller)**
Aliases: lemonade seller
Initial state: actorstate-lemonade-seller-ready

**ActorStates**

**Lemonade seller behind the counter, sleeves rolled and jaw set, wiping the same glass ring twice between glances at the lane. (actorstate-lemonade-seller-ready)**
_Full text under [step-lemonade-duck-observation](#see-the-duck-ask-the-lemonade-seller-for-grapes-refuse-the-jug-and-waddle-on-hear-her-account-and-examine-the-prints-step-lemonade-duck-observation)._

**Topics**

**(Which jug should stand on the counter today?) (topic-lemonade-seller-variation-guidance)**

**Action** (Which jug should stand on the counter today?)

Active when: all(in room Lemonade Stall (room-lemonade-stall), flag `duck-observed-lemonade` set, lemonade seller (npc-lemonade-seller) knows topic (Are there other ways to write a choice?) (topic-lemonade-seller-selection-forms))

**Reply**

'The mint hangs by its twine, and the note is pinned to my shelf. Read the mint first, compare it
with the note, and choose the jug that suits today's mint.'

**Exit state**

- message:
  Plain jug on counter. Today's mint condition matched.
- sets flag `lemonade-variation-confirmed`
- message:
  Fiercely sour. Head cleared.
- sets flag `lemonade-sampled`
- changes lives by 1: lemonade sample
- message:
  Mint wilted. Plain jug is ready today.

## Set the plain jug on the lemonade counter. (step-lemonade-variation)

Room: Lemonade Stall (room-lemonade-stall) · Narrative point: startingPoint · Outline: Set the plain jug on the lemonade counter.

**Entry state**

- produced by step-lemonade-variation-guidance (topic-lemonade-seller-variation-guidance): flag `lemonade-condition-introduced` set
- produced by step-lemonade-variation-guidance (item-plain-jug): flag `lemonade-variation-confirmed` set
- produced by step-lemonade-duck-observation (topic-lemonade-seller-selection-pass): flag `duck-observed-lemonade` set
- produced by step-lemonade-variation-guidance (item-plain-jug): flag `lemonade-sampled` set

**Rooms**

**Lemonade Stall (room-lemonade-stall)**
_Full text under [step-lemonade-duck-observation](#see-the-duck-ask-the-lemonade-seller-for-grapes-refuse-the-jug-and-waddle-on-hear-her-account-and-examine-the-prints-step-lemonade-duck-observation)._

The duck has waddled on up the lane, and the queue at the lemonade stall shuffles forward. The
lemonade seller (npc-lemonade-seller) keeps the stall, sleeves rolled, wiping the same glass ring
twice.

The mint bunch (item-mint-bunch) hangs wilted by its twine, and the plain jug (item-plain-jug) and
mint jug (item-mint-jug) stand ready behind the lemonade counter (item-lemonade-counter), one pale
and clear, one clouded green. The jug note (item-selection-note) is pinned to the shelf edge. The
lemon crate (item-lemon-crate) holds mostly empty straw, and the vinegar crates
(item-vinegar-crates) stand behind you. The lemonade duck prints (item-lemonade-duck-prints) freckle
the dust by the counter. South, the bread stall's oven glow warms the boards. North, the lane climbs
to the grape stall's hanging vine.

**Items**

**plain jug (item-plain-jug)**
_Full text under [step-lemonade-variation-guidance](#hear-the-lemonade-seller-guidance-and-inspect-the-mint-bunch-and-both-jugs-step-lemonade-variation-guidance)._

**Use text (blocked)**

**Variant — selected at this step**
When:

- flag `lemonade-sampled` set

Plain jug already tasted once.

**lemonade counter (item-lemonade-counter)**
_Full text under [step-lemonade-variation-guidance](#hear-the-lemonade-seller-guidance-and-inspect-the-mint-bunch-and-both-jugs-step-lemonade-variation-guidance)._

**Description**

**Variant — selected at this step**
When:

- flag `lemonade-variation-confirmed` set

A scrubbed wooden counter. The plain jug stands on it, pale lemonade catching the morning light, and
a stub of chalk sits in the corner.

**Puzzles**

**puzzle-lemonade-variation**
Requirements: flag `lemonade-condition-introduced` set; flag `lemonade-variation-confirmed` set
Depends on: puzzle-bread-peg-order
On solve: completes topic programming-constructs; message:
The plain jug stands pale and clear on the counter, in its old jug ring. The mint jug keeps to the back of the stall, clouded, its leaves dark at the rim. The seller pours the first glass and sets it down. 'No mint today,' she says, 'and I made both before dawn.'
Topic: Programming constructs (programming-constructs)
Score: 1

**Hints**

**hint-lemonade-variation**
Targets: Programming constructs (programming-constructs), puzzle-lemonade-variation, Lemonade Stall (room-lemonade-stall)
Level 1: The mint has seen better mornings, and the two jugs wait at the back of the stall.
Selection means the next step is chosen by a condition, a test that comes out true or false. The
goal is to set the jug that suits the mint today on the counter, so check the mint first.
Unlock: counter `turns-since:puzzle-lemonade-variation` at least 8
Level 2: Both jugs stand ready, one clear and one clouded. A condition is a test with two outcomes,
true or false, and the next instruction follows the outcome it gets. An if statement chooses from
that outcome and a switch with cases matches a case, so only the matching case fits today.
Unlock: counter `hints-shown:hint-lemonade-variation` at least 1
Level 3: Study the mint bunch and put its present state into your own words, then decide which jug
that state rules out. Compare each stocked jug against the condition, one at a time, using its look
and its smell. Stand the jug that matches on the counter and leave the other where it stands.
Unlock: counter `hints-shown:hint-lemonade-variation` at least 2
Cooldown: 2 turns

**Exit state**

- completes topic programming-constructs
- message:
  The plain jug stands pale and clear on the counter, in its old jug ring. The mint jug keeps to the back of the stall, clouded, its leaves dark at the rim. The seller pours the first glass and sets it down. 'No mint today,' she says, 'and I made both before dawn.'

## Taste the plain lemonade from the counter jug once. (step-lemonade-sample)

Room: Lemonade Stall (room-lemonade-stall) · Narrative point: startingPoint · Outline: Taste the plain lemonade from the counter jug once.

**Entry state**

- produced by step-lemonade-duck-observation (topic-lemonade-seller-selection-pass): flag `duck-observed-lemonade` set
- produced by step-lemonade-variation-guidance (item-plain-jug): flag `lemonade-sampled` set
- produced by step-lemonade-variation-guidance (item-plain-jug): flag `lemonade-variation-confirmed` set

**Rooms**

**Lemonade Stall (room-lemonade-stall)**
_Full text under [step-lemonade-duck-observation](#see-the-duck-ask-the-lemonade-seller-for-grapes-refuse-the-jug-and-waddle-on-hear-her-account-and-examine-the-prints-step-lemonade-duck-observation)._

The duck has waddled on up the lane, and the queue at the lemonade stall shuffles forward. The
lemonade seller (npc-lemonade-seller) keeps the stall, sleeves rolled, wiping the same glass ring
twice.

The mint bunch (item-mint-bunch) hangs wilted by its twine, and the plain jug (item-plain-jug) and
mint jug (item-mint-jug) stand ready behind the lemonade counter (item-lemonade-counter), one pale
and clear, one clouded green. The jug note (item-selection-note) is pinned to the shelf edge. The
lemon crate (item-lemon-crate) holds mostly empty straw, and the vinegar crates
(item-vinegar-crates) stand behind you. The lemonade duck prints (item-lemonade-duck-prints) freckle
the dust by the counter. South, the bread stall's oven glow warms the boards. North, the lane climbs
to the grape stall's hanging vine.

**Items**

**plain jug (item-plain-jug)**
_Full text under [step-lemonade-variation-guidance](#hear-the-lemonade-seller-guidance-and-inspect-the-mint-bunch-and-both-jugs-step-lemonade-variation-guidance)._

**Use text (blocked)**

**Variant — selected at this step**
When:

- flag `lemonade-sampled` set

Plain jug already tasted once.

**lemonade counter (item-lemonade-counter)**
_Full text under [step-lemonade-variation-guidance](#hear-the-lemonade-seller-guidance-and-inspect-the-mint-bunch-and-both-jugs-step-lemonade-variation-guidance)._

**Description**

**Variant — selected at this step**
When:

- flag `lemonade-variation-confirmed` set

A scrubbed wooden counter. The plain jug stands on it, pale lemonade catching the morning light, and
a stub of chalk sits in the corner.

## Hear the lemonade seller react to the plain sample. (step-lemonade-sample-reaction)

Room: Lemonade Stall (room-lemonade-stall) · Narrative point: startingPoint · Outline: Hear the lemonade seller react to the plain sample.

**Entry state**

- produced by step-lemonade-variation-guidance (item-plain-jug): flag `lemonade-sampled` set
- produced by step-lemonade-duck-observation (topic-lemonade-seller-selection-pass): flag `duck-observed-lemonade` set
- in room Lemonade Stall (room-lemonade-stall) (no effectively earlier producer)
- lemonade seller (npc-lemonade-seller) in state actorstate-lemonade-seller-ready (no effectively earlier producer)

**Rooms**

**Lemonade Stall (room-lemonade-stall)**
_Full text under [step-lemonade-duck-observation](#see-the-duck-ask-the-lemonade-seller-for-grapes-refuse-the-jug-and-waddle-on-hear-her-account-and-examine-the-prints-step-lemonade-duck-observation)._

The duck has waddled on up the lane, and the queue at the lemonade stall shuffles forward. The
lemonade seller (npc-lemonade-seller) keeps the stall, sleeves rolled, wiping the same glass ring
twice.

The mint bunch (item-mint-bunch) hangs wilted by its twine, and the plain jug (item-plain-jug) and
mint jug (item-mint-jug) stand ready behind the lemonade counter (item-lemonade-counter), one pale
and clear, one clouded green. The jug note (item-selection-note) is pinned to the shelf edge. The
lemon crate (item-lemon-crate) holds mostly empty straw, and the vinegar crates
(item-vinegar-crates) stand behind you. The lemonade duck prints (item-lemonade-duck-prints) freckle
the dust by the counter. South, the bread stall's oven glow warms the boards. North, the lane climbs
to the grape stall's hanging vine.

**Actors**

**lemonade seller (npc-lemonade-seller)**
Aliases: lemonade seller
Initial state: actorstate-lemonade-seller-ready

**ActorStates**

**Lemonade seller behind the counter, sleeves rolled and jaw set, wiping the same glass ring twice between glances at the lane. (actorstate-lemonade-seller-ready)**
_Full text under [step-lemonade-duck-observation](#see-the-duck-ask-the-lemonade-seller-for-grapes-refuse-the-jug-and-waddle-on-hear-her-account-and-examine-the-prints-step-lemonade-duck-observation)._

**Topics**

**(That plain lemonade cleared my head.) (topic-lemonade-seller-sample-reaction)**

**Action** (That plain lemonade cleared my head.)

Active when: all(in room Lemonade Stall (room-lemonade-stall), flag `lemonade-sampled` set, not(flag `count-two-confirmed` set))

**Reply**

'No sugar needed. I am sweet enough. That plain stock is fiercely sour, and it has done its work.
Your head is clear and your feet are ready for the lane. One glass does all of it, and a second is
just sour for sour's sake.'

## Taste the counted samples with the grape seller in order to completion, then say bye. (step-grape-samples)

Room: Grape Stall (room-grape-stall) · Narrative point: startingPoint · Outline: Taste the counted samples with the grape seller in order to completion, then say bye.

**Entry state**

- produced by step-grape-duck-observation (topic-grape-seller-duck-pass): flag `duck-observed-grape` set
- produced by step-lemonade-variation-guidance (item-plain-jug): flag `lemonade-variation-confirmed` set
- produced by step-grape-duck-observation (topic-grape-seller-duck-repeat): grape seller (npc-grape-seller) knows topic (Why does he keep asking?) (topic-grape-seller-duck-repeat)
- in room Grape Stall (room-grape-stall) (no effectively earlier producer)
- grape seller (npc-grape-seller) in state actorstate-grape-seller-ready (no effectively earlier producer)

**Rooms**

**Grape Stall (room-grape-stall)**
_Full text under [step-grape-duck-observation](#see-the-duck-ask-for-lemonade-and-refuse-the-grapes-hear-the-grape-seller-account-and-take-the-duck-warning-step-grape-duck-observation)._

You reach the grape stall behind a third queue. At the front, the market duck (npc-market-duck)
plants his webbed feet and asks the grape seller (npc-grape-seller):

'Hey! Got any lemonade?'

The seller's smile tightens. He has heard this before too.

'Behold! A grape stall, not a lemonade stand, as you well know. Buy a bunch or be off with you.'

The seller holds out a bunch. The duck refuses the grapes with a wing flick and stamps one webbed
foot. He does not waddle away. The queue waits.

The sample grapes (item-sample-grapes) sit on the front counter with the tasting card
(item-iteration-card) beside them. The grape vine (item-grape-vine) hangs overhead, and the vine
bunch (item-vine-bunch) swings from it on a tied stem. The boot prints (item-boot-prints) cross the
mud east toward the vine curtain (item-vine-curtain). The grape duck prints (item-grape-duck-prints)
dent the dust by the south lane. South, the lane runs back down to the lemonade stall.

**Items**

**sample grapes (item-sample-grapes)**
Aliases: sample grapes, loose grapes

**Description**

A shallow bowl of loose sample grapes, dark and dusty, piled in a small hill. The rim is sticky, and
one grape has rolled onto the counter.

**Refusal**

Sample bowl fixed here.
**tasting card (item-iteration-card)**
Aliases: tasting card, count card

**Description**

Seller's card. Taste one sample grape, add one to the count, then repeat. Stop when the count
reaches three.

**Refusal**

Tasting card pinned to the front board.

**Actors**

**grape seller (npc-grape-seller)**
Aliases: grape seller
Initial state: actorstate-grape-seller-ready

**ActorStates**

**Grape seller at the grape stall, a dark bunch balanced in one hand and a grape leaf fanning his brow with the other. (actorstate-grape-seller-ready)**
_Full text under [step-grape-duck-observation](#see-the-duck-ask-for-lemonade-and-refuse-the-grapes-hear-the-grape-seller-account-and-take-the-duck-warning-step-grape-duck-observation)._

**Topics**

**(Taste one sample grape.) (topic-grape-seller-sample-one)**

**Action** (Taste one sample grape.)

Active when: all(in room Grape Stall (room-grape-stall), flag `duck-observed-grape` set, flag `lemonade-variation-confirmed` set, grape seller (npc-grape-seller) knows topic (Why does he keep asking?) (topic-grape-seller-duck-repeat), not(flag `grape-sample-1` set))

**Reply**

One. The first sample is tasted, and the count moves to one. Each taste adds one, so take another
and let the tally climb.

**(Taste a second sample grape.) (topic-grape-seller-sample-two)**

**Action** (Taste a second sample grape.)

Active when: all(in room Grape Stall (room-grape-stall), flag `grape-sample-1` set, not(flag `grape-sample-2` set))

**Reply**

Two. The tally climbs by one again, and the number three is not yet reached. Take another sample,
and let us hear the count go higher.

**(Taste a third sample grape.) (topic-grape-seller-sample-three)**

**Action** (Taste a third sample grape.)

Active when: all(in room Grape Stall (room-grape-stall), flag `grape-sample-2` set, not(flag `grape-sample-3` set))

**Reply**

Three. The count stands at three, the number on the tasting card. The tasting stops there.

**(You counted every sample grape.) (topic-grape-seller-sample-complete)**

**Action** (You counted every sample grape.)

Active when: all(in room Grape Stall (room-grape-stall), flag `grape-sample-3` set, not(flag `grape-sample-complete` set))

**Reply**

One. Two. Three. You repeated the same tasting step three times and stopped when the count reached
the set number. That is a loop.

**(Is the vine bunch ready to take?) (topic-grape-seller-bunch-ready)**

**Action** (Is the vine bunch ready to take?)

Active when: all(in room Grape Stall (room-grape-stall), flag `grape-sample-complete` set, not(flag `bunch-taken` set))

**Reply**

The counted samples stand done, and the vine bunch hangs heavy under its leaves. Take it from the
vine yourself, for I trust no idle hand with a stem this fine. The tally is proved, and the bunch is
ready.

## Take the vine bunch from the vine at the grape stall. (step-grape-bunch-take)

Room: Grape Stall (room-grape-stall) · Narrative point: startingPoint · Outline: Take the vine bunch from the vine at the grape stall.

**Entry state**

- grape seller (npc-grape-seller) in state actorstate-grape-seller-ready (no effectively earlier producer)

**Actions**

- TAKE vine bunch (item-vine-bunch) in Grape Stall (room-grape-stall): sets flag `bunch-taken`

**Rooms**

**Grape Stall (room-grape-stall)**
_Full text under [step-grape-duck-observation](#see-the-duck-ask-for-lemonade-and-refuse-the-grapes-hear-the-grape-seller-account-and-take-the-duck-warning-step-grape-duck-observation)._

You reach the grape stall behind a third queue. At the front, the market duck (npc-market-duck)
plants his webbed feet and asks the grape seller (npc-grape-seller):

'Hey! Got any lemonade?'

The seller's smile tightens. He has heard this before too.

'Behold! A grape stall, not a lemonade stand, as you well know. Buy a bunch or be off with you.'

The seller holds out a bunch. The duck refuses the grapes with a wing flick and stamps one webbed
foot. He does not waddle away. The queue waits.

The sample grapes (item-sample-grapes) sit on the front counter with the tasting card
(item-iteration-card) beside them. The grape vine (item-grape-vine) hangs overhead, and the vine
bunch (item-vine-bunch) swings from it on a tied stem. The boot prints (item-boot-prints) cross the
mud east toward the vine curtain (item-vine-curtain). The grape duck prints (item-grape-duck-prints)
dent the dust by the south lane. South, the lane runs back down to the lemonade stall.

**Room description after TAKE vine bunch: Grape Stall**

You reach the grape stall behind a third queue. At the front, the market duck (npc-market-duck)
plants his webbed feet and asks the grape seller (npc-grape-seller):

'Hey! Got any lemonade?'

The seller's smile tightens. He has heard this before too.

'Behold! A grape stall, not a lemonade stand, as you well know. Buy a bunch or be off with you.'

The seller holds out a bunch. The duck refuses the grapes with a wing flick and stamps one webbed
foot. He does not waddle away. The queue waits.

The sample grapes (item-sample-grapes) sit on the front counter with the tasting card
(item-iteration-card) beside them. The grape vine (item-grape-vine) hangs overhead in a warm tangle,
its cut twine loop empty. The boot prints (item-boot-prints) cross the mud east toward the vine
curtain (item-vine-curtain). The grape duck prints (item-grape-duck-prints) dent the dust by the
south lane. South, the lane runs back down to the lemonade stall.

**Items**

**vine bunch (item-vine-bunch)**
Aliases: vine bunch, bunch of grapes, bunch
Item: portable

**Description**

Tied vine bunch. Dark grapes crowd the stem, dusted pale, and the twine bites into the stalk where
the seller knotted it.

**Use text (success)**

Vine bunch taken.

**Use text (blocked)**

**Variant**
When:

- flag `bunch-taken` set

Vine bunch already claimed.

**Default**

Tied bunch under the vine leaves.

**grape vine (item-grape-vine)**
Aliases: grape vine, vine

**Description**

**Variant**
When:

- flag `bunch-taken` set

The grape vine runs over the stall in a heavy tangle of warm leaves. The cut twine loop hangs empty,
and a bare stem turns in the lane air.

**Default**

The grape vine runs over the stall in a heavy tangle of warm leaves, its tendrils wrapped round the
crossbeam. A short tied stem hangs beneath it, dark with grapes.

**Refusal**

Vine fixed here.

**Actors**

**grape seller (npc-grape-seller)**
Aliases: grape seller
Initial state: actorstate-grape-seller-ready

**ActorStates**

**Grape seller at the grape stall, a dark bunch balanced in one hand and a grape leaf fanning his brow with the other. (actorstate-grape-seller-ready)**
_Full text under [step-grape-duck-observation](#see-the-duck-ask-for-lemonade-and-refuse-the-grapes-hear-the-grape-seller-account-and-take-the-duck-warning-step-grape-duck-observation)._

**Exit state**

- sets flag `bunch-taken`

## Complete the grape sample count with the vine bunch claimed. (step-grape-sample-count)

Room: Grape Stall (room-grape-stall) · Narrative point: startingPoint · Outline: Complete the grape sample count with the vine bunch claimed.

**Entry state**

- produced by step-grape-samples (topic-grape-seller-sample-one): flag `grape-sample-1` set
- produced by step-grape-samples (topic-grape-seller-sample-complete): flag `grape-sample-complete` set
- produced by step-grape-bunch-take (item-vine-bunch): flag `bunch-taken` set

**Rooms**

**Grape Stall (room-grape-stall)**
_Full text under [step-grape-duck-observation](#see-the-duck-ask-for-lemonade-and-refuse-the-grapes-hear-the-grape-seller-account-and-take-the-duck-warning-step-grape-duck-observation)._

You reach the grape stall behind a third queue. At the front, the market duck (npc-market-duck)
plants his webbed feet and asks the grape seller (npc-grape-seller):

'Hey! Got any lemonade?'

The seller's smile tightens. He has heard this before too.

'Behold! A grape stall, not a lemonade stand, as you well know. Buy a bunch or be off with you.'

The seller holds out a bunch. The duck refuses the grapes with a wing flick and stamps one webbed
foot. He does not waddle away. The queue waits.

The sample grapes (item-sample-grapes) sit on the front counter with the tasting card
(item-iteration-card) beside them. The grape vine (item-grape-vine) hangs overhead in a warm tangle,
its cut twine loop empty. The boot prints (item-boot-prints) cross the mud east toward the vine
curtain (item-vine-curtain). The grape duck prints (item-grape-duck-prints) dent the dust by the
south lane. South, the lane runs back down to the lemonade stall.

**Items**

**sample grapes (item-sample-grapes)**
_Full text under [step-grape-samples](#taste-the-counted-samples-with-the-grape-seller-in-order-to-completion-then-say-bye-step-grape-samples)._
**vine bunch (item-vine-bunch)**
_Full text under [step-grape-bunch-take](#take-the-vine-bunch-from-the-vine-at-the-grape-stall-step-grape-bunch-take)._

**Use text (blocked)**

**Variant — selected at this step**
When:

- flag `bunch-taken` set

Vine bunch already claimed.

**Puzzles**

**puzzle-grape-sample-count**
Requirements: flag `grape-sample-1` set; flag `grape-sample-complete` set; flag `bunch-taken` set
Depends on: puzzle-lemonade-variation
On solve: completes topic programming-constructs; message:
The tally holds at three, the set number reached after three rises of one. The cut twine loop swings empty under the vine, and the vine bunch is claimed for its errand east. Now the count goes round the lane, one stall at a time, starting back at the bread stall.
Topic: Programming constructs (programming-constructs)
Score: 1

**Hints**

**hint-grape-sample-count**
Targets: Programming constructs (programming-constructs), puzzle-grape-sample-count, Grape Stall (room-grape-stall)
Level 1: Two jobs wait at the grape stall: work the tasting loop to its set number, and keep the
bunch errand separate. Iteration means one step repeated while a condition holds, and here the count
is tested against the set number. Start by tasting one sample and listening to what the seller says.
Unlock: counter `turns-since:puzzle-grape-sample-count` at least 8
Level 2: The count is a variable, a value that keeps tally, and each taste adds one to it. The loop
repeats the same tasting step until that tally reaches the set number. The bunch on the vine is a
separate errand, so taking it early changes nothing in the count.
Unlock: counter `hints-shown:hint-grape-sample-count` at least 1
Level 3: Taste one sample at a time and keep the seller's spoken number beside your own tally. If
the two agree, taste again, and if they drift, recount before the next taste. Stop when the seller
says the count is complete. The bunch errand is separate from the count.
Unlock: counter `hints-shown:hint-grape-sample-count` at least 2
Cooldown: 2 turns

**Exit state**

- completes topic programming-constructs
- message:
  The tally holds at three, the set number reached after three rises of one. The cut twine loop swings empty under the vine, and the vine bunch is claimed for its errand east. Now the count goes round the lane, one stall at a time, starting back at the bread stall.

## Confirm count one with the bread seller and clear the flour sacks at the side gate. (step-bread-count-one)

Room: Bread Stall (room-bread-stall) · Narrative point: midpoint · Outline: Confirm count one with the bread seller and clear the flour sacks at the side gate.

**Entry state**

- produced by step-bread-peg-guidance (item-loaf-paddle): flag `peg-dough-set` set
- produced by step-bread-peg-dough (item-loaf-paddle): flag `peg-oven-set` set
- produced by step-bread-peg-oven (item-loaf-paddle): flag `peg-cart-set` set
- produced by step-bread-duck-observation (topic-bread-seller-sequence-pass): flag `duck-observed-bread` set
- in room Bread Stall (room-bread-stall) (no effectively earlier producer)
- bread seller (npc-bread-seller) in state actorstate-bread-seller-ready (no effectively earlier producer)

**Rooms**

**Bread Stall (room-bread-stall)**
_Full text under [step-bread-duck-observation](#see-the-duck-ask-for-grapes-refuse-the-bread-and-waddle-on-hear-the-baker-and-examine-the-bread-duck-prints-step-bread-duck-observation)._

The duck has waddled on up the lane, and the queue at the bread stall shuffles forward. The bread
seller (npc-bread-seller) works the counter with flour to his elbows, sliding loaves into a row and
calling the next order.

The ticket post (scenery-bread-ticket-post) at the front holds the dough ticket (item-dough-peg),
oven ticket (item-oven-peg) and cart ticket (item-cart-peg), lettered risen dough, hot oven and
delivery cart. The chalk stick (item-loaf-paddle) hangs beside them, and the recipe card
(item-sequence-recipe-card) is pinned where the baker can see it. The bread oven (item-bread-oven),
dough trough (item-dough-trough), loaf shelf (item-loaf-shelf) and delivery cart
(item-delivery-cart) fill the stall. The flour sacks (item-flour-sacks) stand by the side gate, and
the bread duck prints (item-bread-duck-prints) cross the flour dust. North lies the lemonade stall.
South, the market square leads back toward the House of Wisdom.

**Items**

**flour sacks (item-flour-sacks)**
Aliases: flour sacks, flour sack, sacks

**Description**

**Variant**
When:

- flag `count-one-confirmed` set

The flour sacks are shifted aside, and the side gate stands clear behind them. A dusting of white
marks where they rested.

**Default**

Flour sacks are stacked by the side gate, tops folded and tied. A dusting of white marks the cobbles
around them.

**Refusal**

Flour sacks fixed here.

**Actors**

**bread seller (npc-bread-seller)**
Aliases: bread seller, baker
Initial state: actorstate-bread-seller-ready

**ActorStates**

**Bread seller at the bread stall, flour to the elbows and one eye on the oven. (actorstate-bread-seller-ready)**
_Full text under [step-bread-duck-observation](#see-the-duck-ask-for-grapes-refuse-the-bread-and-waddle-on-hear-the-baker-and-examine-the-bread-duck-prints-step-bread-duck-observation)._

**Topics**

**(The three tickets are ticked in order.) (topic-bread-seller-count-one)**

**Action** (The three tickets are ticked in order.)

Active when: all(in room Bread Stall (room-bread-stall), flag `peg-dough-set` set, flag `peg-oven-set` set, flag `peg-cart-set` set, not(flag `count-one-confirmed` set))

**Reply**

'Sacks are shifted clear of the side gate, and the lane north is open. Count one confirmed. Go north
to the lemonade stall and tell her the count stands at one.'

## Confirm count two with the lemonade seller and clear the vinegar crates at the lane mouth. (step-lemonade-count-two)

Room: Lemonade Stall (room-lemonade-stall) · Narrative point: midpoint · Outline: Confirm count two with the lemonade seller and clear the vinegar crates at the lane mouth.

**Entry state**

- produced by step-bread-count-one (topic-bread-seller-count-one): flag `count-one-confirmed` set
- produced by step-lemonade-variation-guidance (item-plain-jug): flag `lemonade-variation-confirmed` set
- produced by step-lemonade-duck-observation (topic-lemonade-seller-selection-pass): flag `duck-observed-lemonade` set
- in room Lemonade Stall (room-lemonade-stall) (no effectively earlier producer)
- lemonade seller (npc-lemonade-seller) in state actorstate-lemonade-seller-ready (no effectively earlier producer)

**Rooms**

**Lemonade Stall (room-lemonade-stall)**
_Full text under [step-lemonade-duck-observation](#see-the-duck-ask-the-lemonade-seller-for-grapes-refuse-the-jug-and-waddle-on-hear-her-account-and-examine-the-prints-step-lemonade-duck-observation)._

The duck has waddled on up the lane, and the queue at the lemonade stall shuffles forward. The
lemonade seller (npc-lemonade-seller) keeps the stall, sleeves rolled, wiping the same glass ring
twice.

The mint bunch (item-mint-bunch) hangs wilted by its twine, and the plain jug (item-plain-jug) and
mint jug (item-mint-jug) stand ready behind the lemonade counter (item-lemonade-counter), one pale
and clear, one clouded green. The jug note (item-selection-note) is pinned to the shelf edge. The
lemon crate (item-lemon-crate) holds mostly empty straw, and the vinegar crates
(item-vinegar-crates) stand behind you. The lemonade duck prints (item-lemonade-duck-prints) freckle
the dust by the counter. South, the bread stall's oven glow warms the boards. North, the lane climbs
to the grape stall's hanging vine.

**Items**

**vinegar crates (item-vinegar-crates)**
Aliases: vinegar crates, vinegar crate, crates

**Description**

**Variant**
When:

- flag `count-two-confirmed` set

The vinegar crates are shifted aside, and the lane mouth is clear. The sharp smell hangs over the
cobbles.

**Default**

Vinegar crates stacked at the lane mouth, sharp enough to sting the nose. The top crate is
stencilled in faded letters.

**Refusal**

Vinegar crates fixed here.

**Actors**

**lemonade seller (npc-lemonade-seller)**
Aliases: lemonade seller
Initial state: actorstate-lemonade-seller-ready

**ActorStates**

**Lemonade seller behind the counter, sleeves rolled and jaw set, wiping the same glass ring twice between glances at the lane. (actorstate-lemonade-seller-ready)**
_Full text under [step-lemonade-duck-observation](#see-the-duck-ask-the-lemonade-seller-for-grapes-refuse-the-jug-and-waddle-on-hear-her-account-and-examine-the-prints-step-lemonade-duck-observation)._

**Topics**

**(The plain jug stands confirmed on your counter.) (topic-lemonade-seller-count-two)**

**Action** (The plain jug stands confirmed on your counter.)

Active when: all(in room Lemonade Stall (room-lemonade-stall), flag `count-one-confirmed` set, flag `lemonade-variation-confirmed` set, not(flag `count-two-confirmed` set))

**Reply**

'You read the mint right, and the plain jug earns its counter. The vinegar crates are shifted clear
of the lane mouth. Count two confirmed. Head north to the grape stall and tell the seller the count
stands at two.'

## Confirm count three with the grape seller and clear the vine curtain at the back street mouth. (step-grape-count-three)

Room: Grape Stall (room-grape-stall) · Narrative point: midpoint · Outline: Confirm count three with the grape seller and clear the vine curtain at the back street mouth.

**Entry state**

- produced by step-lemonade-count-two (topic-lemonade-seller-count-two): flag `count-two-confirmed` set
- produced by step-grape-samples (topic-grape-seller-sample-complete): flag `grape-sample-complete` set
- produced by step-grape-bunch-take (item-vine-bunch): flag `bunch-taken` set
- in room Grape Stall (room-grape-stall) (no effectively earlier producer)
- grape seller (npc-grape-seller) in state actorstate-grape-seller-ready (no effectively earlier producer)

**Rooms**

**Grape Stall (room-grape-stall)**
_Full text under [step-grape-duck-observation](#see-the-duck-ask-for-lemonade-and-refuse-the-grapes-hear-the-grape-seller-account-and-take-the-duck-warning-step-grape-duck-observation)._

You reach the grape stall behind a third queue. At the front, the market duck (npc-market-duck)
plants his webbed feet and asks the grape seller (npc-grape-seller):

'Hey! Got any lemonade?'

The seller's smile tightens. He has heard this before too.

'Behold! A grape stall, not a lemonade stand, as you well know. Buy a bunch or be off with you.'

The seller holds out a bunch. The duck refuses the grapes with a wing flick and stamps one webbed
foot. He does not waddle away. The queue waits.

The sample grapes (item-sample-grapes) sit on the front counter with the tasting card
(item-iteration-card) beside them. The grape vine (item-grape-vine) hangs overhead in a warm tangle,
its cut twine loop empty. The boot prints (item-boot-prints) cross the mud east toward the vine
curtain (item-vine-curtain). The grape duck prints (item-grape-duck-prints) dent the dust by the
south lane. South, the lane runs back down to the lemonade stall.

**Items**

**vine curtain (item-vine-curtain)**
Aliases: vine curtain, curtain

**Description**

**Variant**
When:

- flag `count-three-confirmed` set

The vine curtain is tied back at one side, and the hide lane runs clear into the shade behind it. A
few cut tendrils curl on the cobbles.

**Default**

The vine curtain hangs across the back street mouth, a dense green fall of leaves and twisted stems.
The shade behind it is deep and still.

**Refusal**

Vine curtain fixed here.
**boot prints (item-boot-prints)**
Aliases: boot prints, hunter boot prints

**Description**

**Variant**
When:

- flag `count-three-confirmed` set

Hunter boot prints lead east through the parted curtain and into the hide, their cross-hatched tread
sharp in the mud.

**Default**

Hunter boot prints press deep into the mud, heading east toward the vine curtain. Their soles carry
a cross-hatched tread no market shoe leaves.

**Refusal**

Boot prints stay in the mud.

**Actors**

**grape seller (npc-grape-seller)**
Aliases: grape seller
Initial state: actorstate-grape-seller-ready

**ActorStates**

**Grape seller at the grape stall, a dark bunch balanced in one hand and a grape leaf fanning his brow with the other. (actorstate-grape-seller-ready)**
_Full text under [step-grape-duck-observation](#see-the-duck-ask-for-lemonade-and-refuse-the-grapes-hear-the-grape-seller-account-and-take-the-duck-warning-step-grape-duck-observation)._

**Topics**

**(I have the counted samples and the bunch.) (topic-grape-seller-count-three)**

**Action** (I have the counted samples and the bunch.)

Active when: all(in room Grape Stall (room-grape-stall), flag `count-two-confirmed` set, flag `grape-sample-complete` set, flag `bunch-taken` set, not(flag `count-three-confirmed` set))

**Reply**

Behold, three stalls and three confirmations: count three confirmed. The vine curtain is tied back,
and the way east stands open. Head east into the office, and take that bunch to the hunter.

## Prove the counted market route at the grape stall. (step-market-count-route)

Room: Grape Stall (room-grape-stall) · Narrative point: midpoint · Outline: Prove the counted market route at the grape stall.

**Entry state**

- produced by step-bread-count-one (topic-bread-seller-count-one): flag `count-one-confirmed` set
- produced by step-lemonade-count-two (topic-lemonade-seller-count-two): flag `count-two-confirmed` set
- produced by step-grape-count-three (topic-grape-seller-count-three): flag `count-three-confirmed` set
- produced by step-grape-bunch-take (item-vine-bunch): flag `bunch-taken` set

**Rooms**

**Grape Stall (room-grape-stall)**
_Full text under [step-grape-duck-observation](#see-the-duck-ask-for-lemonade-and-refuse-the-grapes-hear-the-grape-seller-account-and-take-the-duck-warning-step-grape-duck-observation)._

You reach the grape stall behind a third queue. At the front, the market duck (npc-market-duck)
plants his webbed feet and asks the grape seller (npc-grape-seller):

'Hey! Got any lemonade?'

The seller's smile tightens. He has heard this before too.

'Behold! A grape stall, not a lemonade stand, as you well know. Buy a bunch or be off with you.'

The seller holds out a bunch. The duck refuses the grapes with a wing flick and stamps one webbed
foot. He does not waddle away. The queue waits.

The sample grapes (item-sample-grapes) sit on the front counter with the tasting card
(item-iteration-card) beside them. The grape vine (item-grape-vine) hangs overhead in a warm tangle,
its cut twine loop empty. The boot prints (item-boot-prints) cross the mud east toward the vine
curtain (item-vine-curtain). The grape duck prints (item-grape-duck-prints) dent the dust by the
south lane. South, the lane runs back down to the lemonade stall.

**Puzzles**

**puzzle-market-count-route**
Requirements: flag `count-one-confirmed` set; flag `count-two-confirmed` set; flag `count-three-confirmed` set
Depends on: puzzle-grape-sample-count
On solve: completes topic programming-constructs; message:
One at the bread stall, two at the lemonade stall, three at the grape stall, spoken in that order and none out of turn. The count climbs the lane one stall at a time, the same confirmation repeated and one higher at each stop. The tally stands at three and the pass is done. East, the curtain hangs tied back on the lane's last count.
Topic: Programming constructs (programming-constructs)
Score: 1

**Hints**

**hint-market-count-route**
Targets: Programming constructs (programming-constructs), puzzle-market-count-route, Bread Stall (room-bread-stall), Lemonade Stall (room-lemonade-stall), Grape Stall (room-grape-stall)
Level 1: One count travels the lane, and each stall confirms the value it has reached. The goal is a
confirmation standing at every stall, in lane order. Ask each seller in lane order what count stands
now, starting with the earliest stall that has not confirmed.
Unlock: counter `turns-since:puzzle-market-count-route` at least 8
Level 2: A confirmation proves the count has reached that stall's value, and the stall obstacle
shifts once it stands. Only then can the count rise by one for the next stall. A later value cannot
be confirmed before the earlier one, so order is the whole task.
Unlock: counter `hints-shown:hint-market-count-route` at least 1
Level 3: After each confirmation, note which stalls stand confirmed and which still wait. Walk the
lane in order and stop at the first waiting stall. Ask its seller for the count that stands there,
then check the list again.
Unlock: counter `hints-shown:hint-market-count-route` at least 2
Cooldown: 2 turns

**Exit state**

- completes topic programming-constructs
- message:
  One at the bread stall, two at the lemonade stall, three at the grape stall, spoken in that order and none out of turn. The count climbs the lane one stall at a time, the same confirmation repeated and one higher at each stop. The tally stands at three and the pass is done. East, the curtain hangs tied back on the lane's last count.

## Examine the boot prints and enter the shady office to the east. (step-enter-back-street-hide)

Room: Shady Office (room-back-street-hide) · Narrative point: midpoint · Outline: Examine the boot prints and enter the shady office to the east.

**Entry state**

- produced by step-grape-count-three (topic-grape-seller-count-three): flag `count-three-confirmed` set
- in room Shady Office (room-back-street-hide) (no effectively earlier producer)
- Rogue Value (npc-rogue-value) in state actorstate-rogue-value-ready (no effectively earlier producer)

**Rooms**

**Shady Office (room-back-street-hide)**
The vine curtain drops shut behind you, and the market lane goes muffled like a fair heard through a
wall. The office is low and close, worn boards underfoot, crate shadows stacked in the corners, and
a desk that has sat in the same place long enough to leave a pale square on the floor. A lamp burns
on it under a green glass shade, and the blinds are drawn tight across the one window, so the lamp
does the morning's work alone. Rogue Value (npc-rogue-value) is behind the desk, boots planted, hat
brim low, one hand flat on a folded paper and her eyes on you from the moment you come in.

The smell is dust, old paper and lamp oil, and the desk edge is worn smooth where a hand rests.
West, past the curtain, the grape stall glows warm and green. East, a heavy door stands shut in the
wall, its latch a slab of dark iron, and no handle shows on this side of it.

Exit west: Grape Stall (room-grape-stall)
Exit east: Market Cabinet (room-market-cabinet)
Preconditions: flag `handover-complete` set
Blocked: The east door stays shut on its heavy latch. The latch has not been released from the office yet.
State shut: Shut until the latch is released

**Items**

**boot prints (item-boot-prints)**
_Full text under [step-grape-count-three](#confirm-count-three-with-the-grape-seller-and-clear-the-vine-curtain-at-the-back-street-mouth-step-grape-count-three)._

**Description**

**Variant — selected at this step**
When:

- flag `count-three-confirmed` set

Hunter boot prints lead east through the parted curtain and into the hide, their cross-hatched tread
sharp in the mud.

**Actors**

**Rogue Value (npc-rogue-value)**
Aliases: rogue value, rogue
Initial state: actorstate-rogue-value-ready

**ActorStates**

**Rogue Value keeps the desk in the office, hat brim low and boots planted, one hand flat on a folded paper. The lamp under its green shade does the morning's work, and her eyes do the rest. (actorstate-rogue-value-ready)**
Rogue Value keeps the desk in the office, hat brim low and boots planted, one hand flat on a folded
paper. The lamp under its green shade does the morning's work, and her eyes do the rest.

**Topics**

**(What does this office need next?) (topic-rogue-value-default)**

**Action** (What does this office need next?)

Active when: in room Shady Office (room-back-street-hide)

**Reply variant 1 of 2 · rotating**

**Variant**
When:

- flag `grapes-given-to-rogue` set

Bunch changed hands at this desk. Your task ended there.

**Variant**
When:

- not(flag `grapes-given-to-rogue` set)
- not(Rogue Value (npc-rogue-value) knows topic (Is Rogue Value just your nickname?) (topic-rogue-value-meaning))

Plain names first. Learn iteration, count and rogue value before the handover. The desk waits on
plain names.

**Variant**
When:

- not(flag `grapes-given-to-rogue` set)
- not(not(Rogue Value (npc-rogue-value) knows topic (Is Rogue Value just your nickname?) (topic-rogue-value-meaning)))
- not(passed quiz-rogue-final)

The final test comes before the handover. Pass it and the bunch moves.

**Variant**
When:

- not(flag `grapes-given-to-rogue` set)
- not(not(Rogue Value (npc-rogue-value) knows topic (Is Rogue Value just your nickname?) (topic-rogue-value-meaning)))
- not(not(passed quiz-rogue-final))
- not(holding vine bunch (item-vine-bunch))

The vine bunch is missing from your hands. Bring the vine bunch back before the handover.

**Default**

Names are done. Hand the vine bunch over when ready. The desk takes it plain.

**Reply variant 2 of 2 · rotating**

**Variant**
When:

- flag `grapes-given-to-rogue` set

Bunch changed hands here. Your task ended there.

**Variant**
When:

- not(flag `grapes-given-to-rogue` set)
- not(Rogue Value (npc-rogue-value) knows topic (Is Rogue Value just your nickname?) (topic-rogue-value-meaning))

Learn the plain names in order first. Iteration, then count, then rogue value.

**Variant**
When:

- not(flag `grapes-given-to-rogue` set)
- not(not(Rogue Value (npc-rogue-value) knows topic (Is Rogue Value just your nickname?) (topic-rogue-value-meaning)))
- not(passed quiz-rogue-final)

The final test stands between names and bunch. Pass it first.

**Variant**
When:

- not(flag `grapes-given-to-rogue` set)
- not(not(Rogue Value (npc-rogue-value) knows topic (Is Rogue Value just your nickname?) (topic-rogue-value-meaning)))
- not(not(passed quiz-rogue-final))
- not(holding vine bunch (item-vine-bunch))

No bunch in hand. The handover takes the vine bunch. Bring the vine bunch back.

**Default**

Names and test are done. Hand over the vine bunch when you are ready.

**(Take this bunch at once.) (topic-rogue-value-give-early-formal)**

**Action** (Take this bunch at once.)

Active when: all(in room Shady Office (room-back-street-hide), not(Rogue Value (npc-rogue-value) knows topic (Is Rogue Value just your nickname?) (topic-rogue-value-meaning)), not(flag `grapes-given-to-rogue` set))

**Reply variant 1 of 2 · rotating**

Formal work comes first. Iteration, count and rogue value still need plain names before this bunch
changes hands.

**Reply variant 2 of 2 · rotating**

Plain names first, bunch after. Come back when the three names are on the ledger.

## Hear Rogue Value teach iteration, loop forms, loop exit, count and rogue value meaning in order. (step-rogue-value-teaching)

Room: Shady Office (room-back-street-hide) · Narrative point: midpoint · Outline: Hear Rogue Value teach iteration, loop forms, loop exit, count and rogue value meaning in order.

**Entry state**

- produced by step-grape-bunch-take (item-vine-bunch): flag `bunch-taken` set
- in room Shady Office (room-back-street-hide) (no effectively earlier producer)
- Rogue Value (npc-rogue-value) in state actorstate-rogue-value-ready (no effectively earlier producer)

**Rooms**

**Shady Office (room-back-street-hide)**
_Full text under [step-enter-back-street-hide](#examine-the-boot-prints-and-enter-the-shady-office-to-the-east-step-enter-back-street-hide)._

The vine curtain drops shut behind you, and the market lane goes muffled like a fair heard through a
wall. The office is low and close, worn boards underfoot, crate shadows stacked in the corners, and
a desk that has sat in the same place long enough to leave a pale square on the floor. A lamp burns
on it under a green glass shade, and the blinds are drawn tight across the one window, so the lamp
does the morning's work alone. Rogue Value (npc-rogue-value) is behind the desk, boots planted, hat
brim low, one hand flat on a folded paper and her eyes on you from the moment you come in.

The smell is dust, old paper and lamp oil, and the desk edge is worn smooth where a hand rests.
West, past the curtain, the grape stall glows warm and green. East, a heavy door stands shut in the
wall, its latch a slab of dark iron, and no handle shows on this side of it.

**Items**

**vine bunch (item-vine-bunch)**
_Full text under [step-grape-bunch-take](#take-the-vine-bunch-from-the-vine-at-the-grape-stall-step-grape-bunch-take)._

**Use text (blocked)**

**Variant — selected at this step**
When:

- flag `bunch-taken` set

Vine bunch already claimed.

**Actors**

**Rogue Value (npc-rogue-value)**
Aliases: rogue value, rogue
Initial state: actorstate-rogue-value-ready

**ActorStates**

**Rogue Value keeps the desk in the office, hat brim low and boots planted, one hand flat on a folded paper. The lamp under its green shade does the morning's work, and her eyes do the rest. (actorstate-rogue-value-ready)**
_Full text under [step-enter-back-street-hide](#examine-the-boot-prints-and-enter-the-shady-office-to-the-east-step-enter-back-street-hide)._

**Topics**

**(How did the grape samples repeat?) (topic-rogue-value-iteration)**

**Action** (How did the grape samples repeat?)

Active when: all(in room Shady Office (room-back-street-hide), not(Rogue Value (npc-rogue-value) knows topic (How did the grape samples repeat?) (topic-rogue-value-iteration)))

**Reply**

Plain words first. Iteration is repeating instructions based on a condition. Your grape tasting
repeated one step until the count reached three.

**(What kinds of loop are there?) (topic-rogue-value-iteration-forms)**

**Action** (What kinds of loop are there?)

Active when: all(in room Shady Office (room-back-street-hide), Rogue Value (npc-rogue-value) knows topic (How did the grape samples repeat?) (topic-rogue-value-iteration), not(Rogue Value (npc-rogue-value) knows topic (What kinds of loop are there?) (topic-rogue-value-iteration-forms)))

**Reply**

A loop can repeat a set number of times, which is a for loop. Or it can repeat until a condition is
met, which is a while loop.

**(How does a loop end?) (topic-rogue-value-iteration-exit)**

**Action** (How does a loop end?)

Active when: all(in room Shady Office (room-back-street-hide), Rogue Value (npc-rogue-value) knows topic (What kinds of loop are there?) (topic-rogue-value-iteration-forms), not(Rogue Value (npc-rogue-value) knows topic (How does a loop end?) (topic-rogue-value-iteration-exit)))

**Reply**

A loop can end when its count is reached, or when a rogue value, a value that would not normally
turn up, arrives. Count is the next name on the ledger.

**(How did the samples move the count?) (topic-rogue-value-count)**

**Action** (How did the samples move the count?)

Active when: all(in room Shady Office (room-back-street-hide), Rogue Value (npc-rogue-value) knows topic (How does a loop end?) (topic-rogue-value-iteration-exit), not(Rogue Value (npc-rogue-value) knows topic (How did the samples move the count?) (topic-rogue-value-count)))

**Reply**

Count, then. A count is a variable that tallies values to satisfy a condition. An incremental count
climbs by one, written count = count + 1, as your samples did.

**(Is Rogue Value just your nickname?) (topic-rogue-value-meaning)**

**Action** (Is Rogue Value just your nickname?)

Active when: all(in room Shady Office (room-back-street-hide), Rogue Value (npc-rogue-value) knows topic (How did the samples move the count?) (topic-rogue-value-count), not(Rogue Value (npc-rogue-value) knows topic (Is Rogue Value just your nickname?) (topic-rogue-value-meaning)))

**Reply**

Rogue Value is my nickname and the formal name both. Normal loop values are the values a loop
usually expects. A rogue value is an abnormal value entered into a loop that would not normally
arise. It terminates the loop. A grade of -1 is the plain example.

## Pass Rogue Value final questions in the office after the formal names. (step-rogue-final-quiz)

Room: Shady Office (room-back-street-hide) · Narrative point: midpoint · Outline: Pass Rogue Value final questions in the office after the formal names.

**Entry state**

- produced by step-rogue-value-teaching (topic-rogue-value-meaning): Rogue Value (npc-rogue-value) knows topic (Is Rogue Value just your nickname?) (topic-rogue-value-meaning)
- in room Shady Office (room-back-street-hide) (no effectively earlier producer)
- Rogue Value (npc-rogue-value) in state actorstate-rogue-value-ready (no effectively earlier producer)

**Rooms**

**Shady Office (room-back-street-hide)**
_Full text under [step-enter-back-street-hide](#examine-the-boot-prints-and-enter-the-shady-office-to-the-east-step-enter-back-street-hide)._

The vine curtain drops shut behind you, and the market lane goes muffled like a fair heard through a
wall. The office is low and close, worn boards underfoot, crate shadows stacked in the corners, and
a desk that has sat in the same place long enough to leave a pale square on the floor. A lamp burns
on it under a green glass shade, and the blinds are drawn tight across the one window, so the lamp
does the morning's work alone. Rogue Value (npc-rogue-value) is behind the desk, boots planted, hat
brim low, one hand flat on a folded paper and her eyes on you from the moment you come in.

The smell is dust, old paper and lamp oil, and the desk edge is worn smooth where a hand rests.
West, past the curtain, the grape stall glows warm and green. East, a heavy door stands shut in the
wall, its latch a slab of dark iron, and no handle shows on this side of it.

**Actors**

**Rogue Value (npc-rogue-value)**
Aliases: rogue value, rogue
Initial state: actorstate-rogue-value-ready

**ActorStates**

**Rogue Value keeps the desk in the office, hat brim low and boots planted, one hand flat on a folded paper. The lamp under its green shade does the morning's work, and her eyes do the rest. (actorstate-rogue-value-ready)**
_Full text under [step-enter-back-street-hide](#examine-the-boot-prints-and-enter-the-shady-office-to-the-east-step-enter-back-street-hide)._

**Topics**

**(Formal names are done. Test me finally.) (topic-rogue-value-final-quiz)**

**Action** (Formal names are done. Test me finally.)

Active when: all(in room Shady Office (room-back-street-hide), Rogue Value (npc-rogue-value) knows topic (Is Rogue Value just your nickname?) (topic-rogue-value-meaning), not(passed quiz-rogue-final), not(flag `grapes-given-to-rogue` set))

**Reply variant 1 of 2 · rotating**

Formal names are done. Final questions cover iteration, count and rogue value. Answer plain, and
read each one to the end before you pick. The desk has heard worse than a wrong guess, but not
often.

**Reply variant 2 of 2 · rotating**

Back at the desk. Final questions can run again. Same three names, same plain answers.

**(Take this bunch before the test.) (topic-rogue-value-give-early-quiz)**

**Action** (Take this bunch before the test.)

Active when: all(in room Shady Office (room-back-street-hide), Rogue Value (npc-rogue-value) knows topic (Is Rogue Value just your nickname?) (topic-rogue-value-meaning), not(passed quiz-rogue-final), not(flag `grapes-given-to-rogue` set))

**Reply variant 1 of 2 · rotating**

Formal names are done. Pass the final test first.

**Reply variant 2 of 2 · rotating**

The test stands between the names and the bunch. Pass it, then hand over.

**Quizzes**

**quiz-rogue-final**
Actor: Rogue Value (npc-rogue-value)
Topic: Programming constructs (programming-constructs)
Pass mark: 3
Score: 1
**Rogue Value sets a loop on the desk and you watch it run. It keeps asking the duck one question while his answer stays the same, and it would stop only when the answer changes. Which sentence states what iteration means in an algorithm? (q-rogue-final-1)**

- Each instruction is processed once, in order, with nothing repeated
- correct: Instructions repeat based on a condition or a set count
- One condition chooses the next instruction a single time
- A counted value rises by one and then stops
  Explanation: Iteration is the process of repeating instructions based on a condition, either for a
  set number of loops or until a condition is met. The answer stays the same, so the condition holds
  and the question repeats. You can rule out option 1, which is sequence with no repeat, option 3,
  which is selection, and option 4, which names a count but leaves out the repeat.
  **You watch a loop read grape entries at the market. Normal entries are whole numbers from 1 to 40, and it reads 12, 7 and 31 before it reads 99, which ends the loop. Which entry is the rogue value? (q-rogue-final-2)**
- 12, the first normal entry the loop reads
- 7, the smallest normal entry in the list
- correct: 99, the abnormal entry that ends the loop
- 31, the last normal entry before it ends
  Explanation: A rogue value is the value entered into a loop for it to terminate, and it must be a
  value which would not normally arise. Entries from 1 to 40 are normal, so the loop keeps going,
  while 99 is outside that set and ends it. Options 1, 2 and 4 are only normal entries, and option 4
  is the last normal entry, not an abnormal one.
  **You watch a bowl of 4 samples. Each sample lifted adds one to the count, written count = count + 1, and the count starts at 0. The loop ends when the count reaches 4, so what is count when it ends? (q-rogue-final-3)**
- 3, after three increments of one
- 5, after five increments of one
- 0, because the count resets at the set number
- correct: 4, after four increments of one
  Explanation: The count starts at 0 and increments by one for each sample, so you see it read 1, 2,
  3, then 4. The loop ends when the count reaches the set number of 4. Option 1 stops one sample
  early, option 2 runs one sample late, and option 3 treats the set number as a reset rather than a
  finish.
  **You watch a loop work through a list and show each normal entry as it goes. Normal entries are whole numbers from 0 to 100, and the entries are 45, 45, 45, then 250. What does the loop show before it ends? (q-rogue-final-4)**
- 45 once, then it ends because the entry has not changed
- 45 three times, then 250 shown as a normal entry
- correct: 45 three times, then it ends at the rogue value 250
- 250, then 45 three times
  Explanation: Each 45 is normal, so it is shown each time, and a repeated entry alone does not end
  the loop. The entry 250 is outside the normal range from 0 to 100, so it is the rogue value that
  ends the loop without being shown. Option 1 ends too early, option 2 shows the rogue value as
  normal, and option 4 reverses the order.
  On pass: completes topic programming-constructs; sets flag `quiz-passed:quiz-rogue-final`; message:
  Plain names, plain answers. Iteration, count and rogue value stand answered.
  On fail: changes lives by -1: Iteration, count and rogue value answers went wrong in the office.; moves the player to Market Square (room-vine-archway): A failed attempt sends you back to the market square at the lane mouth.; message:
  One life lighter, and the lane puts you back in the market square. The desk keeps your progress, so come back when you are ready. Ask again and I run the three names from the top.

**Hints**

**hint-rogue-final-quiz**
Targets: Programming constructs (programming-constructs), quiz-rogue-final
Level 1: Three ideas meet in this quiz: iteration, the count that tallies its repeats, and the rogue
value that ends it. Iteration repeats instructions based on a condition, either for a set number of
loops or until a condition is met. Before each prompt, ask which of the three it is testing.
Unlock: counter `failed-attempts:quiz-rogue-final` at least 2
Level 2: A count rises by one on each repetition and can end the loop when it reaches the set
number. A rogue value is an entered value that would not normally arise, and the loop ends when it
arrives. Normal entries before it change nothing about the ending, so the trace must show which
entry stops the loop.
Unlock: counter `hints-shown:hint-rogue-final-quiz` at least 1
Level 3: Trace the entries from the start, one line per entry, with the running count beside each.
For a count prompt, add one per repetition and stop when the set number is reached. For a loop
prompt, mark each entry normal or abnormal against the prompt's stated range, stop at the first
abnormal one, and only then compare your last line with the options.
Unlock: counter `hints-shown:hint-rogue-final-quiz` at least 2
Cooldown: 2 turns

**Exit state**

- On pass: completes topic programming-constructs
- On pass: sets flag `quiz-passed:quiz-rogue-final`
- On pass: message:
  Plain names, plain answers. Iteration, count and rogue value stand answered.
- On fail: changes lives by -1: Iteration, count and rogue value answers went wrong in the office.
- On fail: moves the player to Market Square (room-vine-archway): A failed attempt sends you back to the market square at the lane mouth.
- On fail: message:
  One life lighter, and the lane puts you back in the market square. The desk keeps your progress, so come back when you are ready. Ask again and I run the three names from the top.

## Give the vine bunch to Rogue Value in the office. (step-rogue-grape-give)

Room: Shady Office (room-back-street-hide) · Narrative point: payoff · Outline: Give the vine bunch to Rogue Value in the office.

**Entry state**

- produced by step-rogue-value-teaching (topic-rogue-value-meaning): Rogue Value (npc-rogue-value) knows topic (Is Rogue Value just your nickname?) (topic-rogue-value-meaning)
- produced by step-rogue-final-quiz (quiz-rogue-final): passed quiz-rogue-final
- produced by step-grape-bunch-take (item-vine-bunch): flag `bunch-taken` set
- in room Shady Office (room-back-street-hide) (no effectively earlier producer)
- holding vine bunch (item-vine-bunch) (no effectively earlier producer)
- Rogue Value (npc-rogue-value) in state actorstate-rogue-value-ready (no effectively earlier producer)

**Rooms**

**Shady Office (room-back-street-hide)**
_Full text under [step-enter-back-street-hide](#examine-the-boot-prints-and-enter-the-shady-office-to-the-east-step-enter-back-street-hide)._

The vine curtain drops shut behind you, and the market lane goes muffled like a fair heard through a
wall. The office is low and close, worn boards underfoot, crate shadows stacked in the corners, and
a desk that has sat in the same place long enough to leave a pale square on the floor. A lamp burns
on it under a green glass shade, and the blinds are drawn tight across the one window, so the lamp
does the morning's work alone. Rogue Value (npc-rogue-value) is behind the desk, boots planted, hat
brim low, one hand flat on a folded paper and her eyes on you from the moment you come in.

The smell is dust, old paper and lamp oil, and the desk edge is worn smooth where a hand rests.
West, past the curtain, the grape stall glows warm and green. East, a heavy door stands shut in the
wall, its latch a slab of dark iron, and no handle shows on this side of it.

**Items**

**vine bunch (item-vine-bunch)**
_Full text under [step-grape-bunch-take](#take-the-vine-bunch-from-the-vine-at-the-grape-stall-step-grape-bunch-take)._

**Use text (blocked)**

**Variant — selected at this step**
When:

- flag `bunch-taken` set

Vine bunch already claimed.

**Actors**

**Rogue Value (npc-rogue-value)**
Aliases: rogue value, rogue
Initial state: actorstate-rogue-value-ready

**ActorStates**

**Rogue Value keeps the desk in the office, hat brim low and boots planted, one hand flat on a folded paper. The lamp under its green shade does the morning's work, and her eyes do the rest. (actorstate-rogue-value-ready)**
_Full text under [step-enter-back-street-hide](#examine-the-boot-prints-and-enter-the-shady-office-to-the-east-step-enter-back-street-hide)._

**Topics**

**(I have the vine bunch. Take it.) (topic-rogue-value-give-bunch)**

**Action** (I have the vine bunch. Take it.)

Active when: all(in room Shady Office (room-back-street-hide), Rogue Value (npc-rogue-value) knows topic (Is Rogue Value just your nickname?) (topic-rogue-value-meaning), passed quiz-rogue-final, holding vine bunch (item-vine-bunch), not(flag `grapes-given-to-rogue` set))

**Reply**

Received over the desk. I will make sure the duck eats them. Your task ends with the bunch in my
hand.

## Complete the handover and hear Rogue Value promise confirmation, then say bye. (step-rogue-handover)

Room: Shady Office (room-back-street-hide) · Narrative point: payoff · Outline: Complete the handover and hear Rogue Value promise confirmation, then say bye.

**Entry state**

- produced by step-rogue-grape-give (topic-rogue-value-give-bunch): flag `grapes-given-to-rogue` set
- produced by step-grape-bunch-take (item-vine-bunch): flag `bunch-taken` set
- in room Shady Office (room-back-street-hide) (no effectively earlier producer)
- Rogue Value (npc-rogue-value) in state actorstate-rogue-value-ready (no effectively earlier producer)

**Rooms**

**Shady Office (room-back-street-hide)**
_Full text under [step-enter-back-street-hide](#examine-the-boot-prints-and-enter-the-shady-office-to-the-east-step-enter-back-street-hide)._

The vine curtain drops shut behind you, and the market lane goes muffled like a fair heard through a
wall. The office is low and close, worn boards underfoot, crate shadows stacked in the corners, and
a desk that has sat in the same place long enough to leave a pale square on the floor. A lamp burns
on it under a green glass shade, and the blinds are drawn tight across the one window, so the lamp
does the morning's work alone. Rogue Value (npc-rogue-value) is behind the desk, boots planted, hat
brim low, one hand flat on a folded paper and her eyes on you from the moment you come in.

The smell is dust, old paper and lamp oil, and the desk edge is worn smooth where a hand rests.
West, past the curtain, the grape stall glows warm and green. East, a heavy door stands shut in the
wall, its latch a slab of dark iron, and no handle shows on this side of it.

**Items**

**vine bunch (item-vine-bunch)**
_Full text under [step-grape-bunch-take](#take-the-vine-bunch-from-the-vine-at-the-grape-stall-step-grape-bunch-take)._

**Use text (blocked)**

**Variant — selected at this step**
When:

- flag `bunch-taken` set

Vine bunch already claimed.

**Actors**

**Rogue Value (npc-rogue-value)**
Aliases: rogue value, rogue
Initial state: actorstate-rogue-value-ready

**ActorStates**

**Rogue Value keeps the desk in the office, hat brim low and boots planted, one hand flat on a folded paper. The lamp under its green shade does the morning's work, and her eyes do the rest. (actorstate-rogue-value-ready)**
_Full text under [step-enter-back-street-hide](#examine-the-boot-prints-and-enter-the-shady-office-to-the-east-step-enter-back-street-hide)._

**Topics**

**(Did you take the bunch?) (topic-rogue-value-promise-confirmation)**

**Action** (Did you take the bunch?)

Active when: all(in room Shady Office (room-back-street-hide), flag `grapes-given-to-rogue` set)

**Reply**

Bunch changed hands here at the desk. Your task ended there. No more to tell.

**Hints**

**hint-rogue-handover**
Targets: Programming constructs (programming-constructs), puzzle-rogue-handover, Shady Office (room-back-street-hide)
Level 1: This room holds the last piece of the lane, and it will not move until the rest stands
done. The handover waits on the stall work, the formal names and the final test together. Before you
try anything here, check what the room already says about your errand.
Unlock: counter `turns-since:puzzle-rogue-handover` at least 8
Level 2: Check each prerequisite in turn from what you can see. Stall stages first, then the formal
terms learned in the office, then the final test passed. When all three stand done, return to the
remaining step in this room and read its response.
Unlock: counter `hints-shown:hint-rogue-handover` at least 1
Cooldown: 2 turns

## Enter the cabinet room and open the cabinet to the wax grapes. (step-market-cabinet)

Room: Market Cabinet (room-market-cabinet) · Narrative point: payoff · Outline: Enter the cabinet room and open the cabinet to the wax grapes.

**Entry state**

- produced by step-lemonade-variation-guidance (item-plain-jug): flag `lemonade-variation-confirmed` set
- produced by step-grape-samples (topic-grape-seller-sample-complete): flag `grape-sample-complete` set
- produced by step-grape-bunch-take (item-vine-bunch): flag `bunch-taken` set
- produced by step-rogue-grape-give (topic-rogue-value-give-bunch): flag `grapes-given-to-rogue` set
- produced by step-rogue-final-quiz (quiz-rogue-final): passed quiz-rogue-final

**Rooms**

**Market Cabinet (room-market-cabinet)**
The cabinet room is narrow and cold, more storeroom than shop, with a bare board floor and a long
shelf running the wall under a coat of dust. Thin morning light comes in grey above the door, enough
to show the grain in the panelling and the brass handle of the market cabinet (item-market-cabinet)
that stands at the far end of the room. The air smells of polish and dust, with a dry undertone of
paper and old cloth.

The market cabinet is tall, taller than a person, and its glass doors hang in a dark frame. A worn
place on the floor shows where it has stood for years, shifted only when the boards were cleaned
under it. West, the door back to the office stands open, and the lamp's warm light reaches a little
way in from it. Nothing moves in here but the dust in the thin light.

Exit west: Shady Office (room-back-street-hide)

**Items**

**market cabinet (item-market-cabinet)**
Aliases: market cabinet, cabinet
Item: fixture: container

**Description**

Tall market cabinet of dark old wood, its glass doors held in a dark frame. The brass handle is worn
bright, and the base is scuffed from years of being shifted about the floor.

**Refusal**

Market cabinet fixed here.
**wax grapes (item-wax-grapes)**
Aliases: wax grapes, wax fruit

**Description**

A tray of wax grapes, dark and dusted pale, each one shaped and painted by hand. The stems are
dipped green, and the tray is lined with faded cloth.

**Refusal**

Wax grapes stay on tray.

**Puzzles**

**puzzle-rogue-handover**
Requirements: flag `lemonade-variation-confirmed` set; flag `grape-sample-complete` set; flag `bunch-taken` set; flag `grapes-given-to-rogue` set; passed quiz-rogue-final
Depends on: puzzle-market-count-route
On solve: sets flag `handover-complete`; completes topic programming-constructs; message:
The bunch has changed hands over the desk. The heavy iron latch lifts, and the east door stands open. The stall work is done, and the sellers can trade the rest of the morning in peace. Your errand is over.
Topic: Programming constructs (programming-constructs)
Score: 1

**Exit state**

- sets flag `handover-complete`
- completes topic programming-constructs
- message:
  The bunch has changed hands over the desk. The heavy iron latch lifts, and the east door stands open. The stall work is done, and the sellers can trade the rest of the morning in peace. Your errand is over.
