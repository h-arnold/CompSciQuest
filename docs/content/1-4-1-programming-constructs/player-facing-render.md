# 1.4.1 Programming Constructs Walkthrough (player-facing)

Arriving state: Market Square. Room text: default.

A small cobbled market square sits just inside the vine archway. Three canvas stalls stand along the
lane ahead: bread first, then lemonade, then grapes under a heavy vine. Each stall has a queue. At
the bread stall, a duck stands at the front, webbed feet planted, bill lifted to the baker. The
baker's face darkens. The same duck has worked the row since dawn, waddling from stall to stall and
holding up each queue in turn, and every seller has turned him away. South, the archway leads back
to the House of Wisdom. North, the lane runs past the bread stall.

Covered here: 1.4.1 Programming constructs (sequence, selection, iteration, counts and rogue
values).

Arriving state: Bread Stall. Room text: default.

You reach the bread stall behind a queue of morning customers. At the front, the market duck plants
his webbed feet and asks the bread seller:

'Hey! Got any grapes?'

The baker's face darkens. It is clearly not the first time.

'No! I don't sell grapes, as you well know. Buy some bread or be off with you.'

The baker holds out a loaf. The duck refuses it with a wing flick and stamps one webbed foot. Then
he waddles away, waddle-waddle, up the lane to harass the next stall owner. The queue shuffles
forward.

The ticket post at the front holds the dough ticket, oven ticket and cart ticket, lettered risen
dough, hot oven and delivery cart. The chalk stick hangs beside them, and the recipe card is pinned
where the baker can see it. The bread oven, dough trough, loaf shelf and delivery cart fill the
stall. The flour sacks stand by the side gate, and the bread duck prints cross the flour dust. The
lane north to the lemonade stall and the way back south to the market square stay shut until the
baker has told you why the duck refused his bread.

**Exit south**

Shut until the baker has explained the refusal

**If blocked**

The baker holds up a floury hand. 'Hold on, mind. You heard that duck ask me for grapes. You'll hear
why he would not touch my bread before you wander back.'

**Exit north**

Shut until the baker has explained the refusal

**If blocked**

The baker taps the counter. 'Hear why that duck turned from my bread first, then follow him up the
lane.'

**bread duck prints**

**Description**

The webbed prints cross the flour dust by the delivery cart, coming in from the lane and stopping at
the counter. Each one is small and sharp.

**Refusal**

Prints stay in the dust.

**bread seller**

Bread seller at the bread stall, flour to the elbows and one eye on the oven.

**bread seller**

**Action** (Why did the duck refuse your bread?)

`choose "(Why did the duck refuse your bread?)"`

The duck has waddled on up the lane, and the queue at the bread stall shuffles forward. The bread
seller works the counter with flour to his elbows, sliding loaves into a row and calling the next
order.

The ticket post at the front holds the dough ticket, oven ticket and cart ticket, lettered risen
dough, hot oven and delivery cart. The chalk stick hangs beside them, and the recipe card is pinned
where the baker can see it. The bread oven, dough trough, loaf shelf and delivery cart fill the
stall. The flour sacks stand by the side gate, and the bread duck prints cross the flour dust. North
lies the lemonade stall. South, the market square leads back toward the House of Wisdom.

**Reply**

'He came asking for grapes, and my loaf did not please him. He has been working the lane since dawn,
and my queue pays for it.'

**bread seller**

**Action** (What does sequence mean?)

`choose "(What does sequence mean?)"`

**Reply**

'Sequence is instructions done one after another, each step finished before the next starts. Asking
for two pieces of data works the same way: the first answer comes back before the second.'

**bread seller**

**Action** (Will you test me on sequence and selection?)

`choose "(Will you test me on sequence and selection?)"`

**Reply**

'Not yet, mind. You saw the duck ask me for grapes. Hear why he left my bread untouched first, then
follow him north and watch him at the next two stalls before I test you on sequence and selection.'

**bread seller**

**Action** (Take what I am carrying.)

`choose "(Take what I am carrying.)"`

**Reply variant 1 of 2 · rotating**

'I take no bunch at the bread counter. Keep those grapes for the hunter after her test.'

**Reply variant 2 of 2 · rotating**

'No trade in bunches here. The hunter's test comes before the grapes.'

**bread seller**

**Action** (Look at what I am carrying.)

`choose "(Look at what I am carrying.)"`

**Reply variant 1 of 2 · rotating**

'I sell bread, and neither a bunch nor a mint is bread. Keep the bunch for the hunter after her test
and the mint for the lemonade counter.'

**Reply variant 2 of 2 · rotating**

'That's not bread, and I've loaves to sell. The mint goes to the lemonade counter, and the grapes to
the hunter after her test.'

**bread seller**

**Action** (What is baking at this stall?)

`choose "(What is baking at this stall?)"`

**Reply variant 1 of 2 · rotating**

'Dough first, always. It proves under the cloth, the oven takes it next, and the cart last. One
after another, and the tickets on the post carry that order.'

**Reply variant 2 of 2 · rotating**

'Dough is proving under the cloth, and the oven is hot for the next batch. That duck turns from
bread to grapes while my loaves cool and the queue waits.'

Arriving state: Lemonade Stall. Room text: default.

You reach the lemonade stall behind another queue. At the front, the market duck plants his webbed
feet and asks the lemonade seller:

'Hey! Got any grapes?'

The seller's jaw sets. She has heard this before.

'No! I sell lemonade, as you well know. I have walked you to the grape stall once already. Buy a jug
or be off with you.'

The seller lifts a jug from behind the counter. The duck refuses the lemonade with a wing flick and
stamps one webbed foot. Then he waddles away, waddle-waddle, up the lane to harass the next stall
owner. The queue shuffles forward.

The mint bunch hangs wilted by its twine, and the plain jug and mint jug stand ready behind the
lemonade counter, one pale and clear, one clouded green. The jug note is pinned to the shelf edge.
The lemon crate holds mostly empty straw, and the vinegar crates stand behind you. The lemonade duck
prints freckle the dust by the counter. The way back south to the bread stall and the lane north up
to the grape stall's hanging vine stay shut until the lemonade seller has told you why the duck
refused her lemonade.

**Exit south**

Shut until the lemonade seller has explained the refusal

**If blocked**

The lemonade seller plants a hand flat on the counter. 'Not so fast. That duck asked me for grapes
right in front of you. Before you step back down the lane, hear why my lemonade did not please him.'

**Exit north**

Shut until the lemonade seller has explained the refusal

**If blocked**

The lemonade seller does not move from her counter. 'That duck turned away from my jugs, and I've
the reason why. Hear it before you climb to the grape stall.'

**lemonade duck prints**

**Description**

Webbed duck prints cross the dust by the counter, small and sharp. They come in from the lane, turn
a tight circle and stop at the shelf.

**Refusal**

Prints stay in the dust.

**lemonade seller**

Lemonade seller behind the counter, sleeves rolled and jaw set, wiping the same glass ring twice
between glances at the lane.

**lemonade seller**

**Action** (Why did the duck refuse your lemonade?)

`choose "(Why did the duck refuse your lemonade?)"`

The duck has waddled on up the lane, and the queue at the lemonade stall shuffles forward. The
lemonade seller keeps the stall, sleeves rolled, wiping the same glass ring twice.

The mint bunch hangs wilted by its twine, and the plain jug and mint jug stand ready behind the
lemonade counter, one pale and clear, one clouded green. The jug note is pinned to the shelf edge.
The lemon crate holds mostly empty straw, and the vinegar crates stand behind you. The lemonade duck
prints freckle the dust by the counter. South, the bread stall's oven glow warms the boards. North,
the lane climbs to the grape stall's hanging vine.

**Reply**

'Grapes he wants, and a jug of my lemonade going to waste. I poured it before dawn and he turned his
bill away. I have walked him to the grape stall once already.'

**lemonade seller**

**Action** (What is selection?)

`choose "(What is selection?)"`

**Reply**

'From the stock in front of me, selection is decision making. The next instruction depends on a
condition, and a condition is a test that comes out true or false.'

**lemonade seller**

**Action** (How does the mint decide which jug?)

`choose "(How does the mint decide which jug?)"`

**Reply**

'If the mint is fresh, I serve mint lemonade. If it is wilted, I serve plain lemonade. Check the
mint first, then choose.'

**lemonade seller**

**Action** (Are there other ways to write a choice?)

`choose "(Are there other ways to write a choice?)"`

**Reply**

'An if statement runs its instructions when its condition is true. A switch statement compares a
value with several cases and runs only the matching case.'

**lemonade seller**

**Action** (Take what I carry for the duck.)

`choose "(Take what I carry for the duck.)"`

**Reply variant 1 of 2 · rotating**

'Keep your bunch. I sell lemonade, and grapes don't pour. The hunter takes them after her test, and
the duck takes nothing at all.'

**Reply variant 2 of 2 · rotating**

'No bunch trade at my counter. Carry it north and let the hunter finish her test first. I sell
lemonade, and I'd like to sell some before the ice goes.'

**lemonade seller**

**Action** (Look at what I carry here.)

`choose "(Look at what I carry here.)"`

**Reply variant 1 of 2 · rotating**

'That's not lemonade, and I sell only what's in my jugs. The duck asks me for grapes, and I've none
to sell him. Put that away before you wear it out showing it to people who sell drinks.'

**Reply variant 2 of 2 · rotating**

'I've a counter to run, not a show to watch. The bunch belongs to the hunter after her test, and the
wilted mint is fit for nothing. Neither fills a jug of lemonade.'

**lemonade seller**

**Action** (What should I make of your stock?)

`choose "(What should I make of your stock?)"`

**Reply variant 1 of 2 · rotating**

'Mint's wilted this morning, so read the note and check the leaves before you choose a jug. The
counter is waiting on the right one.'

**Reply variant 2 of 2 · rotating**

'Few lemons left, and the two jugs wait on a decision. My counter's ready the moment the right one
stands on it. Until then I'll be here, wiping the same ring off the wood.'

Arriving state: Grape Stall. Room text: default.

You reach the grape stall behind a third queue. At the front, the market duck plants his webbed feet
and asks the grape seller:

'Hey! Got any lemonade?'

The seller's smile tightens. He has heard this before too.

'Behold! A grape stall, not a lemonade stand, as you well know. Buy a bunch or be off with you.'

The seller holds out a bunch. The duck refuses the grapes with a wing flick and stamps one webbed
foot. He does not waddle away. The queue waits.

The sample grapes sit on the front counter with the tasting card beside them. The grape vine hangs
overhead, and the vine bunch swings from it on a tied stem. The boot prints cross the mud east
toward the vine curtain. The grape duck prints dent the dust by the south lane. South, the lane runs
back down to the lemonade stall.

**Exit east**

Shut until the lane past the stalls is cleared

**If blocked**

The vine curtain stays shut across the back street mouth. The lane past the stalls is not cleared
yet.

**grape duck prints**

**Description**

Webbed duck prints cross the dust by the stall edge, small and sharp. They come in from the lane and
circle once before fading under the counter.

**Refusal**

Prints stay in the dust.

**grape seller**

Grape seller at the grape stall, a dark bunch balanced in one hand and a grape leaf fanning his brow
with the other.

**market duck**

Market duck at the stall front, webbed feet planted, asking for the wrong stock in a flat, cheerful
voice.

**grape seller**

**Action** (Why does the duck refuse your grapes?)

`choose "(Why does the duck refuse your grapes?)"`

**Reply**

Behold a duck who demands lemonade under a vine of grapes. I offered him my finest bunch and he
turned his bill from it.

**grape seller**

**Action** (Why does he keep asking?)

`choose "(Why does he keep asking?)"`

**Reply**

Behold a demand that will not change. He asks for lemonade, I hold grapes, and he asks again. The
same ask goes round while the stock stays the same.

**grape seller**

**Action** (Should I try to reason with the duck?)

`choose "(Should I try to reason with the duck?)"`

**Reply**

Behold a creature who will not hear reason. He has all morning to outlast your argument, and a
webbed foot made for stamping on your toes. Walk away south and leave him to it.

**grape seller**

**Action** (Take what I am carrying back.)

`choose "(Take what I am carrying back.)"`

**Reply variant 1 of 2 · rotating**

Keep my bunch in your hands, for I give nothing at this stall. The duck refuses grapes and asks for
lemonade, and the hunter in the office east has the only claim on that stem once her test is done.

**Reply variant 2 of 2 · rotating**

The bunch stays on its errand east until the hunter's test is done, so carry it where it is wanted.

**grape seller**

**Action** (Look at what I am carrying here.)

`choose "(Look at what I am carrying here.)"`

**Reply variant 1 of 2 · rotating**

Behold goods for other counters. My bunch is bound east for the hunter's office once her test is
answered, and the wilted mint is bound south for the lemonade counter. Neither is for display at my
stall.

**Reply variant 2 of 2 · rotating**

My stall trades in grapes alone. Whatever you are showing, the bunch belongs east with the hunter
once her test is done, and the mint belongs south at the lemonade counter. Put it away.

**grape seller**

**Action** (What grows over your stall?)

`choose "(What grows over your stall?)"`

**Reply variant 1 of 2 · rotating**

Grapes grow over this stall, picked and tied by these hands. Read the card beside the bowl, and it
will tell you what to do with the samples.

**Reply variant 2 of 2 · rotating**

Loose grapes wait in the bowl, dusty and dark, and the tasting card spells the count I am pleased to
speak aloud. When the tally reaches its number, the vine yields its bunch.

Arriving state: Grape Stall. Room text: default.

You reach the grape stall behind a third queue. At the front, the market duck plants his webbed feet
and asks the grape seller:

'Hey! Got any lemonade?'

The seller's smile tightens. He has heard this before too.

'Behold! A grape stall, not a lemonade stand, as you well know. Buy a bunch or be off with you.'

The seller holds out a bunch. The duck refuses the grapes with a wing flick and stamps one webbed
foot. He does not waddle away. The queue waits.

The sample grapes sit on the front counter with the tasting card beside them. The grape vine hangs
overhead, and the vine bunch swings from it on a tied stem. The boot prints cross the mud east
toward the vine curtain. The grape duck prints dent the dust by the south lane. South, the lane runs
back down to the lemonade stall.

**Exit east**

Shut until the lane past the stalls is cleared

**If blocked**

The vine curtain stays shut across the back street mouth. The lane past the stalls is not cleared
yet.

**market duck**

Market duck at the stall front, webbed feet planted, asking for the wrong stock in a flat, cheerful
voice.

**market duck**

**Action** (You still want the wrong thing.)

`choose "(You still want the wrong thing.)"`

**Reply**

'Hey! Got any lemonade?' The duck stamps both webbed feet and the sample bowl rattles on its board.
His bill stays turned toward the lemonade side of the lane.

**market duck**

**Action** (Stop blocking the bowl.)

`choose "(Stop blocking the bowl.)"`

**Reply**

'Hey! Got any lemonade?' The duck spreads his wings across the stall edge and drums until the board
jumps, with the bowl hidden behind him. His head swings from the grapes to the lemonade side and
back.

**market duck**

**Action** (That is enough.)

`choose "(That is enough.)"`

**Reply**

'Hey! Got any lemonade?' The duck whirls in place, feathers puffing wide, and drums his webbed feet
in a blur. The sample bowl rattles to the edge of the board and stops. His bill points toward the
lemonade side of the lane and does not move.

**market duck**

**Action** (Walk away from the duck.)

`choose "(Walk away from the duck.)"`

**Reply variant 1 of 2 · rotating**

You step back from the duck, and his demand goes unanswered. He turns to the bowl and stamps once.

**Reply variant 2 of 2 · rotating**

You step back from the duck, and he does not follow. His head turns toward the lemonade side, then
settles on the bowl.

**market duck**

**Action** (Duck?)

`choose "(Duck?)"`

**Reply variant 1 of 2 · rotating**

'Hey! Got any lemonade?' The duck stamps at the stall front and flicks a wing at the grapes. His
bill points south, toward the lemonade.

**Reply variant 2 of 2 · rotating**

'Hey! Got any lemonade?' The duck blocks the stall front and stamps, and the grapes sit untouched
behind him. He turns his head from every offer.

**market duck**

**Action** (What do you want?)

`choose "(What do you want?)"`

**Reply**

'Hey! Got any lemonade?' The duck stamps one webbed foot beside the bowl and turns his head toward
the lemonade side of the lane. Dust lifts off the boards.

**market duck**

**Action** (Take this from the grape stall.)

`choose "(Take this from the grape stall.)"`

**Reply variant 1 of 2 · rotating**

'Hey! Got any lemonade?' The duck turns his back on the offer and points his bill toward the
lemonade side. He takes nothing.

**Reply variant 2 of 2 · rotating**

'Hey! Got any lemonade?' The duck steps back and stamps once, bill toward the south lane. He takes
nothing.

**market duck**

**Action** (Look at what I am carrying.)

`choose "(Look at what I am carrying.)"`

**Reply variant 1 of 2 · rotating**

'Hey! Got any lemonade?' The duck looks past your hands toward the lemonade side and turns his bill
from the offer. His webbed foot taps once.

**Reply variant 2 of 2 · rotating**

'Hey! Got any lemonade?' The duck lowers his head, stamps once and keeps his eyes on the lane south.
The offer goes unseen.

**Hazard**

The duck's webbed feet drum the boards in a blur, and 'Hey! Got any lemonade?' rings out over the
stall. One life lost. The stall spins, the drumming fades, and you are back in the market square
with every earlier step still done. Leave the duck to his argument, and walk back north up the lane
only when you are ready to face him.

Arriving state: Bread Stall. Room text 2 of 2.

The duck has waddled on up the lane, and the queue at the bread stall shuffles forward. The bread
seller works the counter with flour to his elbows, sliding loaves into a row and calling the next
order.

The ticket post at the front holds the dough ticket, oven ticket and cart ticket, lettered risen
dough, hot oven and delivery cart. The chalk stick hangs beside them, and the recipe card is pinned
where the baker can see it. The bread oven, dough trough, loaf shelf and delivery cart fill the
stall. The flour sacks stand by the side gate, and the bread duck prints cross the flour dust. North
lies the lemonade stall. South, the market square leads back toward the House of Wisdom.

**Exit south**

**If blocked**

The baker holds up a floury hand. 'Hold on, mind. You heard that duck ask me for grapes. You'll hear
why he would not touch my bread before you wander back.'

**Exit north**

**If blocked**

The baker taps the counter. 'Hear why that duck turned from my bread first, then follow him up the
lane.'

**bread seller**

Bread seller at the bread stall, flour to the elbows and one eye on the oven.

**bread seller**

**Action** (I watched the duck at every stall. Test me.)

`choose "(I watched the duck at every stall. Test me.)"`

**Reply variant 1 of 2 · rotating**

'Right, you've seen the duck ask for the wrong stock at all three stalls. My early questions cover
sequence and selection. Read each question to the end, then trace the order or test the condition
before you answer. Ready when you are.'

**Reply variant 2 of 2 · rotating**

'Back for another go, then. Trace the order from the top and check the condition before you take a
branch. My early questions can run again.'

**Question 1 of 4**

The seller works down his counter card: wrap the loaf, count the change, wish the customer well. You
watch him finish each line before he starts the next. What does sequence mean in an algorithm?

1. Instructions repeat until a condition is met
2. Instructions are chosen based on a condition
3. Instructions are processed one after another
4. Instructions all run at the same time

**Explanation**

Sequence is a set of instructions processed one after another, so each line finishes before the next
begins. Asking for two pieces of data works the same way, and so does the card, with the change
counted after the loaf is wrapped. Nothing there repeats or tests a condition, so it is neither
iteration nor selection, and the lines cannot all run at once.

**Question 2 of 4**

The seller checks one thing before he acts: if the customer wants the loaf sliced, slice it,
otherwise bag it whole. You hear both choices before he moves. What does selection mean in an
algorithm?

1. The next instruction is chosen based on a condition
2. Instructions are processed one after another with no choice
3. Instructions repeat based on a condition or a set count
4. Instructions are processed in reverse order

**Explanation**

Selection is decision making, so the next instruction depends on a condition, here whether the
customer wants the loaf sliced. Sequence runs every line in turn with no choice, iteration repeats
lines, and reverse order is only an order with no condition in it. Selection is normally written
with an if statement, or a switch statement with cases where one matching case runs.

**Question 3 of 4**

The seller hands you a training card, not his real morning card. It reads: first lift the shutter,
second slide the tray out, third ring the small bell, fourth close the shutter. Follow it from the
top. Which move runs second?

1. Lift the shutter
2. Slide the tray out
3. Ring the small bell
4. Close the shutter

**Explanation**

Sequence runs down the list in order, so the second line is the second move. Lift the shutter is
first, slide the tray out is second, the bell is third and closing the shutter is fourth. The bell
sounds like the important move, but its position on the card decides, not how it sounds.

**Question 4 of 4**

The seller checks a side shelf that holds two rolls, and you read the rule above it: if the shelf
holds fewer than four rolls, bring more rolls, otherwise leave the shelf as it is. He follows the
rule. What does he do next?

1. Leave the shelf as it is
2. Bring more rolls to the shelf
3. Bring more rolls and leave the shelf as it is
4. Wait until the shelf is empty

**Explanation**

Selection is decision making, so the next instruction runs based on the condition. Two rolls is
fewer than four, so the condition is met and the bring more rolls line runs instead of the otherwise
line. The two lines never run together, and an empty shelf is not the condition the rule states.

**If passed**

Sequence and selection stand answered. Both plain, both right.

**If failed**

Sequence and selection, and something slipped somewhere. One life lighter, and the lane puts you
back in the market square. Read each question to the end before you answer, then come back to my
counter and we'll run the early questions from the top.

**Hint 1**

Two ideas share this quiz: sequence, which runs instructions one after another, and selection, which
chooses the next instruction from a condition. Read each prompt and decide which idea it asks about
before you look at the options. Then check the scenario's order or its condition against the prompt.

**Hint 2**

For an order prompt, number the listed steps and follow them from the top, one at a time, noting
where each step falls. For a condition prompt, write the stated state beside the condition and
decide true or false before you pick. Then cross out every option that contradicts your trace.

Arriving state: Bread Stall. Room text 2 of 2.

The duck has waddled on up the lane, and the queue at the bread stall shuffles forward. The bread
seller works the counter with flour to his elbows, sliding loaves into a row and calling the next
order.

The ticket post at the front holds the dough ticket, oven ticket and cart ticket, lettered risen
dough, hot oven and delivery cart. The chalk stick hangs beside them, and the recipe card is pinned
where the baker can see it. The bread oven, dough trough, loaf shelf and delivery cart fill the
stall. The flour sacks stand by the side gate, and the bread duck prints cross the flour dust. North
lies the lemonade stall. South, the market square leads back toward the House of Wisdom.

**Exit south**

**If blocked**

The baker holds up a floury hand. 'Hold on, mind. You heard that duck ask me for grapes. You'll hear
why he would not touch my bread before you wander back.'

**Exit north**

**If blocked**

The baker taps the counter. 'Hear why that duck turned from my bread first, then follow him up the
lane.'

**dough ticket**

**Description**

The dough ticket is pinned to the post, its tag lettered in a careful hand: risen dough. The top
corner curls with the damp.

**Refusal**

Dough ticket pinned here.

**Use text (success)**

Dough ticket stays pinned on the post.

**oven ticket**

**Description**

The oven ticket hangs beside the dough ticket, its tag lettered hot oven. The card is smoke-stained
at one edge and the pin is bent.

**Refusal**

Oven ticket pinned here.

**Use text (success)**

Oven ticket stays pinned on the post.

**cart ticket**

**Description**

The cart ticket is the last on the post, its tag lettered delivery cart. The card is creased where a
thumb has checked it.

**Refusal**

Cart ticket pinned here.

**Use text (success)**

Cart ticket stays pinned on the post.

**chalk stick**

**Description**

A stub of chalk on a twine loop, kept for the ticket post. Its tip is flat from use, and its dust
whitens the post below.

**Refusal**

Chalk stick fixed here.

**Use text (success)**

Chalk ready.

**Use text (blocked)**

Wrong ticket. Dough comes first.

**recipe card**

**Description**

Baker's recipe card. Recipe: 1 knead the dough, 2 heat the oven, 3 load the cart. Each step finishes
before the next begins.

**Refusal**

Recipe card pinned to the post.

**bread oven**

**Description**

The bread oven squats at the back of the stall, its brick face warm to the hand and its mouth
glowing orange. Heat rolls out in slow waves, smelling of crust and wood ash.

**Refusal**

Oven fixed here.

**dough trough**

**Description**

A deep wooden trough stands under the oven's warmth, a folded cloth over the dough inside. Flour
dusts the rim, and the cloth is tucked in at one corner.

**Refusal**

Dough trough fixed here.

**loaf shelf**

**Description**

The cooling loaves lie in a row on the shelf, each one golden and split along the top. The board is
dusted with flour, and the warm smell is strongest here.

**Refusal**

Loaf shelf fixed here.

**delivery cart**

**Description**

The delivery cart waits by the stall, handles resting on the cobbles and bed empty. A folded sack
covers one wheel, and the back board hangs open.

**Refusal**

Delivery cart fixed here.

**ticket post**

A wooden post at the front of the stall holds the three order tickets pinned in a row: dough, oven
and cart. Their corners curl with the damp, and each ticket is lettered in a careful hand.

**bread seller**

Bread seller at the bread stall, flour to the elbows and one eye on the oven.

**bread seller**

**Action** (What do the order tickets at your post show?)

`choose "(What do the order tickets at your post show?)"`

**Reply**

'Ticket corners curl with the damp, so mind the tags. Dough ticket, risen dough. Oven ticket, hot
oven. Cart ticket, delivery cart. Tick them in order with the chalk, and each ticket waits for the
one before it.'

`use chalk stick on dough ticket`

Dough ticket ticked. Dough first.

Arriving state: Bread Stall. Room text 2 of 2.

The duck has waddled on up the lane, and the queue at the bread stall shuffles forward. The bread
seller works the counter with flour to his elbows, sliding loaves into a row and calling the next
order.

The ticket post at the front holds the dough ticket, oven ticket and cart ticket, lettered risen
dough, hot oven and delivery cart. The chalk stick hangs beside them, and the recipe card is pinned
where the baker can see it. The bread oven, dough trough, loaf shelf and delivery cart fill the
stall. The flour sacks stand by the side gate, and the bread duck prints cross the flour dust. North
lies the lemonade stall. South, the market square leads back toward the House of Wisdom.

**Exit south**

**If blocked**

The baker holds up a floury hand. 'Hold on, mind. You heard that duck ask me for grapes. You'll hear
why he would not touch my bread before you wander back.'

**Exit north**

**If blocked**

The baker taps the counter. 'Hear why that duck turned from my bread first, then follow him up the
lane.'

**chalk stick**

**Description**

A stub of chalk on a twine loop, kept for the ticket post. Its tip is flat from use, and its dust
whitens the post below.

**Refusal**

Chalk stick fixed here.

**Use text (success)**

Chalk ready.

**Use text (blocked)**

Wrong ticket. Oven comes next.

**dough ticket**

**Description**

The dough ticket is pinned to the post, its tag lettered in a careful hand: risen dough. The top
corner curls with the damp.

**Refusal**

Dough ticket pinned here.

**Use text (success)**

Dough ticket stays pinned on the post.

`use chalk stick on oven ticket`

Oven ticket ticked. Oven next.

Arriving state: Bread Stall. Room text 2 of 2.

The duck has waddled on up the lane, and the queue at the bread stall shuffles forward. The bread
seller works the counter with flour to his elbows, sliding loaves into a row and calling the next
order.

The ticket post at the front holds the dough ticket, oven ticket and cart ticket, lettered risen
dough, hot oven and delivery cart. The chalk stick hangs beside them, and the recipe card is pinned
where the baker can see it. The bread oven, dough trough, loaf shelf and delivery cart fill the
stall. The flour sacks stand by the side gate, and the bread duck prints cross the flour dust. North
lies the lemonade stall. South, the market square leads back toward the House of Wisdom.

**Exit south**

**If blocked**

The baker holds up a floury hand. 'Hold on, mind. You heard that duck ask me for grapes. You'll hear
why he would not touch my bread before you wander back.'

**Exit north**

**If blocked**

The baker taps the counter. 'Hear why that duck turned from my bread first, then follow him up the
lane.'

**chalk stick**

**Description**

A stub of chalk on a twine loop, kept for the ticket post. Its tip is flat from use, and its dust
whitens the post below.

**Refusal**

Chalk stick fixed here.

**Use text (success)**

Chalk ready.

**Use text (blocked)**

Wrong ticket. Cart comes last.

**oven ticket**

**Description**

The oven ticket hangs beside the dough ticket, its tag lettered hot oven. The card is smoke-stained
at one edge and the pin is bent.

**Refusal**

Oven ticket pinned here.

**Use text (success)**

Oven ticket stays pinned on the post.

`use chalk stick on cart ticket`

Cart ticket ticked. Cart last.

Arriving state: Bread Stall. Room text 2 of 2.

The duck has waddled on up the lane, and the queue at the bread stall shuffles forward. The bread
seller works the counter with flour to his elbows, sliding loaves into a row and calling the next
order.

The ticket post at the front holds the dough ticket, oven ticket and cart ticket, lettered risen
dough, hot oven and delivery cart. The chalk stick hangs beside them, and the recipe card is pinned
where the baker can see it. The bread oven, dough trough, loaf shelf and delivery cart fill the
stall. The flour sacks stand by the side gate, and the bread duck prints cross the flour dust. North
lies the lemonade stall. South, the market square leads back toward the House of Wisdom.

**Exit south**

**If blocked**

The baker holds up a floury hand. 'Hold on, mind. You heard that duck ask me for grapes. You'll hear
why he would not touch my bread before you wander back.'

**Exit north**

**If blocked**

The baker taps the counter. 'Hear why that duck turned from my bread first, then follow him up the
lane.'

**chalk stick**

**Description**

A stub of chalk on a twine loop, kept for the ticket post. Its tip is flat from use, and its dust
whitens the post below.

**Refusal**

Chalk stick fixed here.

**Use text (success)**

Chalk ready.

**Use text (blocked)**

Wrong ticket. Cart comes last.

**cart ticket**

**Description**

The cart ticket is the last on the post, its tag lettered delivery cart. The card is creased where a
thumb has checked it.

**Refusal**

Cart ticket pinned here.

**Use text (success)**

Cart ticket stays pinned on the post.

Arriving state: Bread Stall. Room text 2 of 2.

The duck has waddled on up the lane, and the queue at the bread stall shuffles forward. The bread
seller works the counter with flour to his elbows, sliding loaves into a row and calling the next
order.

The ticket post at the front holds the dough ticket, oven ticket and cart ticket, lettered risen
dough, hot oven and delivery cart. The chalk stick hangs beside them, and the recipe card is pinned
where the baker can see it. The bread oven, dough trough, loaf shelf and delivery cart fill the
stall. The flour sacks stand by the side gate, and the bread duck prints cross the flour dust. North
lies the lemonade stall. South, the market square leads back toward the House of Wisdom.

**Exit south**

**If blocked**

The baker holds up a floury hand. 'Hold on, mind. You heard that duck ask me for grapes. You'll hear
why he would not touch my bread before you wander back.'

**Exit north**

**If blocked**

The baker taps the counter. 'Hear why that duck turned from my bread first, then follow him up the
lane.'

**chalk stick**

**Description**

A stub of chalk on a twine loop, kept for the ticket post. Its tip is flat from use, and its dust
whitens the post below.

**Refusal**

Chalk stick fixed here.

**Use text (success)**

Chalk ready.

**Use text (blocked)**

Wrong ticket. Cart comes last.

**dough ticket**

**Description**

The dough ticket is pinned to the post, its tag lettered in a careful hand: risen dough. The top
corner curls with the damp.

**Refusal**

Dough ticket pinned here.

**Use text (success)**

Dough ticket stays pinned on the post.

**oven ticket**

**Description**

The oven ticket hangs beside the dough ticket, its tag lettered hot oven. The card is smoke-stained
at one edge and the pin is bent.

**Refusal**

Oven ticket pinned here.

**Use text (success)**

Oven ticket stays pinned on the post.

**cart ticket**

**Description**

The cart ticket is the last on the post, its tag lettered delivery cart. The card is creased where a
thumb has checked it.

**Refusal**

Cart ticket pinned here.

**Use text (success)**

Cart ticket stays pinned on the post.

Chalk dust whitens the post. Three tickets hang ticked in morning order: dough, then oven, then
cart. The delivery cart waits loaded with cloth-wrapped loaves. The loaves can leave the stall in
sequence now.

**Hint 1**

The bread stall post carries three order tickets, waiting for the chalk. The goal is to tick them in
the morning order. Read all three tags before you tick anything.

**Hint 2**

Sequence means instructions handled one at a time, in order, each one finished before the next
begins. Each ticket tag names one stage in plain words, and the seller's account and the recipe card
recite those stages in a running order. Set the tag words beside that running order before you tick.

**Hint 3**

Take one ticket at a time and read its tag first. Find that stage in the running order, and tick the
ticket only when the order has reached it. Then set the ticket aside and check the next one the same
way.

Arriving state: Lemonade Stall. Room text 2 of 2.

The duck has waddled on up the lane, and the queue at the lemonade stall shuffles forward. The
lemonade seller keeps the stall, sleeves rolled, wiping the same glass ring twice.

The mint bunch hangs wilted by its twine, and the plain jug and mint jug stand ready behind the
lemonade counter, one pale and clear, one clouded green. The jug note is pinned to the shelf edge.
The lemon crate holds mostly empty straw, and the vinegar crates stand behind you. The lemonade duck
prints freckle the dust by the counter. South, the bread stall's oven glow warms the boards. North,
the lane climbs to the grape stall's hanging vine.

**Exit south**

**If blocked**

The lemonade seller plants a hand flat on the counter. 'Not so fast. That duck asked me for grapes
right in front of you. Before you step back down the lane, hear why my lemonade did not please him.'

**Exit north**

**If blocked**

The lemonade seller does not move from her counter. 'That duck turned away from my jugs, and I've
the reason why. Hear it before you climb to the grape stall.'

**mint bunch**

**Description**

A bunch of mint tied with garden twine. Leaves wilted and dark at the edges, and the stems smell
sharp and stale.

**plain jug**

**Description**

A plain glass jug of lemonade, pale and clear. No mint leaves cloud it, and the cold glass is beaded
with condensation.

**Refusal**

Plain jug fixed here.

**Use text (success)**

Plain jug ready.

**Use text (blocked)**

Set plain jug on counter first.

**mint jug**

**Description**

A jug of mint lemonade, clouded green. Mint wilted and dark at the rim, and the drink smells stale.

**Refusal**

Mint jug fixed here.

**Use text (success)**

Mint jug not ready.

**lemonade counter**

**Description**

A scrubbed wooden counter, damp in old rings and marked where jugs have stood. A stub of chalk sits
in the corner.

**Refusal**

Counter fixed here.

**jug note**

**Description**

Seller's note, in a sharp hand. If the mint is fresh, serve mint lemonade. If the mint is wilted,
serve plain lemonade. Check the mint first, then choose the jug.

**Refusal**

Jug note pinned to the shelf.

**lemon crate**

**Description**

A slatted lemon crate, its straw mostly empty. Three lemons roll loose at the bottom, and the peel
smell is sharp on the morning air.

**Refusal**

Lemon crate fixed here.

**lemonade seller**

Lemonade seller behind the counter, sleeves rolled and jaw set, wiping the same glass ring twice
between glances at the lane.

**lemonade seller**

**Action** (Which jug should stand on the counter today?)

`choose "(Which jug should stand on the counter today?)"`

**Reply**

'The mint hangs by its twine, and the note is pinned to my shelf. Read the mint first, compare it
with the note, and choose the jug that suits today's mint.'

`use plain jug on lemonade counter`

Plain jug on counter. Today's mint condition matched.

`use plain jug`

Fiercely sour. Head cleared.

`use mint jug on lemonade counter`

Mint wilted. Plain jug is ready today.

Arriving state: Lemonade Stall. Room text 2 of 2.

The duck has waddled on up the lane, and the queue at the lemonade stall shuffles forward. The
lemonade seller keeps the stall, sleeves rolled, wiping the same glass ring twice.

The mint bunch hangs wilted by its twine, and the plain jug and mint jug stand ready behind the
lemonade counter, one pale and clear, one clouded green. The jug note is pinned to the shelf edge.
The lemon crate holds mostly empty straw, and the vinegar crates stand behind you. The lemonade duck
prints freckle the dust by the counter. South, the bread stall's oven glow warms the boards. North,
the lane climbs to the grape stall's hanging vine.

**Exit south**

**If blocked**

The lemonade seller plants a hand flat on the counter. 'Not so fast. That duck asked me for grapes
right in front of you. Before you step back down the lane, hear why my lemonade did not please him.'

**Exit north**

**If blocked**

The lemonade seller does not move from her counter. 'That duck turned away from my jugs, and I've
the reason why. Hear it before you climb to the grape stall.'

**plain jug**

**Description**

A plain glass jug of lemonade, pale and clear. No mint leaves cloud it, and the cold glass is beaded
with condensation.

**Refusal**

Plain jug fixed here.

**Use text (success)**

Plain jug ready.

**Use text (blocked)**

Plain jug already tasted once.

**lemonade counter**

**Description**

A scrubbed wooden counter. The plain jug stands on it, pale lemonade catching the morning light, and
a stub of chalk sits in the corner.

**Refusal**

Counter fixed here.

The plain jug stands pale and clear on the counter, in its old jug ring. The mint jug keeps to the
back of the stall, clouded, its leaves dark at the rim. The seller pours the first glass and sets it
down. 'No mint today,' she says, 'and I made both before dawn.'

**Hint 1**

The mint has seen better mornings, and the two jugs wait at the back of the stall. Selection means
the next step is chosen by a condition, a test that comes out true or false. The goal is to set the
jug that suits the mint today on the counter, so check the mint first.

**Hint 2**

Both jugs stand ready, one clear and one clouded. A condition is a test with two outcomes, true or
false, and the next instruction follows the outcome it gets. An if statement chooses from that
outcome and a switch with cases matches a case, so only the matching case fits today.

**Hint 3**

Study the mint bunch and put its present state into your own words, then decide which jug that state
rules out. Compare each stocked jug against the condition, one at a time, using its look and its
smell. Stand the jug that matches on the counter and leave the other where it stands.

Arriving state: Lemonade Stall. Room text 2 of 2.

The duck has waddled on up the lane, and the queue at the lemonade stall shuffles forward. The
lemonade seller keeps the stall, sleeves rolled, wiping the same glass ring twice.

The mint bunch hangs wilted by its twine, and the plain jug and mint jug stand ready behind the
lemonade counter, one pale and clear, one clouded green. The jug note is pinned to the shelf edge.
The lemon crate holds mostly empty straw, and the vinegar crates stand behind you. The lemonade duck
prints freckle the dust by the counter. South, the bread stall's oven glow warms the boards. North,
the lane climbs to the grape stall's hanging vine.

**Exit south**

**If blocked**

The lemonade seller plants a hand flat on the counter. 'Not so fast. That duck asked me for grapes
right in front of you. Before you step back down the lane, hear why my lemonade did not please him.'

**Exit north**

**If blocked**

The lemonade seller does not move from her counter. 'That duck turned away from my jugs, and I've
the reason why. Hear it before you climb to the grape stall.'

**plain jug**

**Description**

A plain glass jug of lemonade, pale and clear. No mint leaves cloud it, and the cold glass is beaded
with condensation.

**Refusal**

Plain jug fixed here.

**Use text (success)**

Plain jug ready.

**Use text (blocked)**

Plain jug already tasted once.

**lemonade counter**

**Description**

A scrubbed wooden counter. The plain jug stands on it, pale lemonade catching the morning light, and
a stub of chalk sits in the corner.

**Refusal**

Counter fixed here.

Arriving state: Lemonade Stall. Room text 2 of 2.

The duck has waddled on up the lane, and the queue at the lemonade stall shuffles forward. The
lemonade seller keeps the stall, sleeves rolled, wiping the same glass ring twice.

The mint bunch hangs wilted by its twine, and the plain jug and mint jug stand ready behind the
lemonade counter, one pale and clear, one clouded green. The jug note is pinned to the shelf edge.
The lemon crate holds mostly empty straw, and the vinegar crates stand behind you. The lemonade duck
prints freckle the dust by the counter. South, the bread stall's oven glow warms the boards. North,
the lane climbs to the grape stall's hanging vine.

**Exit south**

**If blocked**

The lemonade seller plants a hand flat on the counter. 'Not so fast. That duck asked me for grapes
right in front of you. Before you step back down the lane, hear why my lemonade did not please him.'

**Exit north**

**If blocked**

The lemonade seller does not move from her counter. 'That duck turned away from my jugs, and I've
the reason why. Hear it before you climb to the grape stall.'

**lemonade seller**

Lemonade seller behind the counter, sleeves rolled and jaw set, wiping the same glass ring twice
between glances at the lane.

**lemonade seller**

**Action** (That plain lemonade cleared my head.)

`choose "(That plain lemonade cleared my head.)"`

**Reply**

'No sugar needed. I am sweet enough. That plain stock is fiercely sour, and it has done its work.
Your head is clear and your feet are ready for the lane. One glass does all of it, and a second is
just sour for sour's sake.'

Arriving state: Grape Stall. Room text: default.

You reach the grape stall behind a third queue. At the front, the market duck plants his webbed feet
and asks the grape seller:

'Hey! Got any lemonade?'

The seller's smile tightens. He has heard this before too.

'Behold! A grape stall, not a lemonade stand, as you well know. Buy a bunch or be off with you.'

The seller holds out a bunch. The duck refuses the grapes with a wing flick and stamps one webbed
foot. He does not waddle away. The queue waits.

The sample grapes sit on the front counter with the tasting card beside them. The grape vine hangs
overhead, and the vine bunch swings from it on a tied stem. The boot prints cross the mud east
toward the vine curtain. The grape duck prints dent the dust by the south lane. South, the lane runs
back down to the lemonade stall.

**Exit east**

Shut until the lane past the stalls is cleared

**If blocked**

The vine curtain stays shut across the back street mouth. The lane past the stalls is not cleared
yet.

**sample grapes**

**Description**

A shallow bowl of loose sample grapes, dark and dusty, piled in a small hill. The rim is sticky, and
one grape has rolled onto the counter.

**Refusal**

Sample bowl fixed here.

**tasting card**

**Description**

Seller's card. Taste one sample grape, add one to the count, then repeat. Stop when the count
reaches three.

**Refusal**

Tasting card pinned to the front board.

**grape seller**

Grape seller at the grape stall, a dark bunch balanced in one hand and a grape leaf fanning his brow
with the other.

**grape seller**

**Action** (Taste one sample grape.)

`choose "(Taste one sample grape.)"`

**Reply**

One. The first sample is tasted, and the count moves to one. Each taste adds one, so take another
and let the tally climb.

**grape seller**

**Action** (Taste a second sample grape.)

`choose "(Taste a second sample grape.)"`

**Reply**

Two. The tally climbs by one again, and the number three is not yet reached. Take another sample,
and let us hear the count go higher.

**grape seller**

**Action** (Taste a third sample grape.)

`choose "(Taste a third sample grape.)"`

**Reply**

Three. The count stands at three, the number on the tasting card. The tasting stops there.

**grape seller**

**Action** (You counted every sample grape.)

`choose "(You counted every sample grape.)"`

**Reply**

One. Two. Three. You repeated the same tasting step three times and stopped when the count reached
the set number. That is a loop.

**grape seller**

**Action** (Is the vine bunch ready to take?)

`choose "(Is the vine bunch ready to take?)"`

**Reply**

The counted samples stand done, and the vine bunch hangs heavy under its leaves. Take it from the
vine yourself, for I trust no idle hand with a stem this fine. The tally is proved, and the bunch is
ready.

Arriving state: Grape Stall. Room text: default.

You reach the grape stall behind a third queue. At the front, the market duck plants his webbed feet
and asks the grape seller:

'Hey! Got any lemonade?'

The seller's smile tightens. He has heard this before too.

'Behold! A grape stall, not a lemonade stand, as you well know. Buy a bunch or be off with you.'

The seller holds out a bunch. The duck refuses the grapes with a wing flick and stamps one webbed
foot. He does not waddle away. The queue waits.

The sample grapes sit on the front counter with the tasting card beside them. The grape vine hangs
overhead, and the vine bunch swings from it on a tied stem. The boot prints cross the mud east
toward the vine curtain. The grape duck prints dent the dust by the south lane. South, the lane runs
back down to the lemonade stall.

**Exit east**

Shut until the lane past the stalls is cleared

**If blocked**

The vine curtain stays shut across the back street mouth. The lane past the stalls is not cleared
yet.

**vine bunch**

**Description**

Tied vine bunch. Dark grapes crowd the stem, dusted pale, and the twine bites into the stalk where
the seller knotted it.

**Use text (success)**

Vine bunch taken.

**Use text (blocked)**

Tied bunch under the vine leaves.

**grape vine**

**Description**

The grape vine runs over the stall in a heavy tangle of warm leaves, its tendrils wrapped round the
crossbeam. A short tied stem hangs beneath it, dark with grapes.

**Refusal**

Vine fixed here.

**grape seller**

Grape seller at the grape stall, a dark bunch balanced in one hand and a grape leaf fanning his brow
with the other.

`take vine bunch`

You reach the grape stall behind a third queue. At the front, the market duck plants his webbed feet
and asks the grape seller:

'Hey! Got any lemonade?'

The seller's smile tightens. He has heard this before too.

'Behold! A grape stall, not a lemonade stand, as you well know. Buy a bunch or be off with you.'

The seller holds out a bunch. The duck refuses the grapes with a wing flick and stamps one webbed
foot. He does not waddle away. The queue waits.

The sample grapes sit on the front counter with the tasting card beside them. The grape vine hangs
overhead in a warm tangle, its cut twine loop empty. The boot prints cross the mud east toward the
vine curtain. The grape duck prints dent the dust by the south lane. South, the lane runs back down
to the lemonade stall.

Arriving state: Grape Stall. Room text 3 of 3.

You reach the grape stall behind a third queue. At the front, the market duck plants his webbed feet
and asks the grape seller:

'Hey! Got any lemonade?'

The seller's smile tightens. He has heard this before too.

'Behold! A grape stall, not a lemonade stand, as you well know. Buy a bunch or be off with you.'

The seller holds out a bunch. The duck refuses the grapes with a wing flick and stamps one webbed
foot. He does not waddle away. The queue waits.

The sample grapes sit on the front counter with the tasting card beside them. The grape vine hangs
overhead in a warm tangle, its cut twine loop empty. The boot prints cross the mud east toward the
vine curtain. The grape duck prints dent the dust by the south lane. South, the lane runs back down
to the lemonade stall.

**Exit east**

Shut until the lane past the stalls is cleared

**If blocked**

The vine curtain stays shut across the back street mouth. The lane past the stalls is not cleared
yet.

**sample grapes**

**Description**

A shallow bowl of loose sample grapes, dark and dusty, piled in a small hill. The rim is sticky, and
one grape has rolled onto the counter.

**Refusal**

Sample bowl fixed here.

**vine bunch**

**Description**

Tied vine bunch. Dark grapes crowd the stem, dusted pale, and the twine bites into the stalk where
the seller knotted it.

**Use text (success)**

Vine bunch taken.

**Use text (blocked)**

Vine bunch already claimed.

The tally holds at three, the set number reached after three rises of one. The cut twine loop swings
empty under the vine, and the vine bunch is claimed for its errand east. Now the count goes round
the lane, one stall at a time, starting back at the bread stall.

**Hint 1**

Two jobs wait at the grape stall: work the tasting loop to its set number, and keep the bunch errand
separate. Iteration means one step repeated while a condition holds, and here the count is tested
against the set number. Start by tasting one sample and listening to what the seller says.

**Hint 2**

The count is a variable, a value that keeps tally, and each taste adds one to it. The loop repeats
the same tasting step until that tally reaches the set number. The bunch on the vine is a separate
errand, so taking it early changes nothing in the count.

**Hint 3**

Taste one sample at a time and keep the seller's spoken number beside your own tally. If the two
agree, taste again, and if they drift, recount before the next taste. Stop when the seller says the
count is complete. The bunch errand is separate from the count.

Arriving state: Bread Stall. Room text 2 of 2.

The duck has waddled on up the lane, and the queue at the bread stall shuffles forward. The bread
seller works the counter with flour to his elbows, sliding loaves into a row and calling the next
order.

The ticket post at the front holds the dough ticket, oven ticket and cart ticket, lettered risen
dough, hot oven and delivery cart. The chalk stick hangs beside them, and the recipe card is pinned
where the baker can see it. The bread oven, dough trough, loaf shelf and delivery cart fill the
stall. The flour sacks stand by the side gate, and the bread duck prints cross the flour dust. North
lies the lemonade stall. South, the market square leads back toward the House of Wisdom.

**Exit south**

**If blocked**

The baker holds up a floury hand. 'Hold on, mind. You heard that duck ask me for grapes. You'll hear
why he would not touch my bread before you wander back.'

**Exit north**

**If blocked**

The baker taps the counter. 'Hear why that duck turned from my bread first, then follow him up the
lane.'

**flour sacks**

**Description**

Flour sacks are stacked by the side gate, tops folded and tied. A dusting of white marks the cobbles
around them.

**Refusal**

Flour sacks fixed here.

**bread seller**

Bread seller at the bread stall, flour to the elbows and one eye on the oven.

**bread seller**

**Action** (The three tickets are ticked in order.)

`choose "(The three tickets are ticked in order.)"`

**Reply**

'Sacks are shifted clear of the side gate, and the lane north is open. Count one confirmed. Go north
to the lemonade stall and tell her the count stands at one.'

Arriving state: Lemonade Stall. Room text 2 of 2.

The duck has waddled on up the lane, and the queue at the lemonade stall shuffles forward. The
lemonade seller keeps the stall, sleeves rolled, wiping the same glass ring twice.

The mint bunch hangs wilted by its twine, and the plain jug and mint jug stand ready behind the
lemonade counter, one pale and clear, one clouded green. The jug note is pinned to the shelf edge.
The lemon crate holds mostly empty straw, and the vinegar crates stand behind you. The lemonade duck
prints freckle the dust by the counter. South, the bread stall's oven glow warms the boards. North,
the lane climbs to the grape stall's hanging vine.

**Exit south**

**If blocked**

The lemonade seller plants a hand flat on the counter. 'Not so fast. That duck asked me for grapes
right in front of you. Before you step back down the lane, hear why my lemonade did not please him.'

**Exit north**

**If blocked**

The lemonade seller does not move from her counter. 'That duck turned away from my jugs, and I've
the reason why. Hear it before you climb to the grape stall.'

**vinegar crates**

**Description**

Vinegar crates stacked at the lane mouth, sharp enough to sting the nose. The top crate is
stencilled in faded letters.

**Refusal**

Vinegar crates fixed here.

**lemonade seller**

Lemonade seller behind the counter, sleeves rolled and jaw set, wiping the same glass ring twice
between glances at the lane.

**lemonade seller**

**Action** (The plain jug stands confirmed on your counter.)

`choose "(The plain jug stands confirmed on your counter.)"`

**Reply**

'You read the mint right, and the plain jug earns its counter. The vinegar crates are shifted clear
of the lane mouth. Count two confirmed. Head north to the grape stall and tell the seller the count
stands at two.'

Arriving state: Grape Stall. Room text 3 of 3.

You reach the grape stall behind a third queue. At the front, the market duck plants his webbed feet
and asks the grape seller:

'Hey! Got any lemonade?'

The seller's smile tightens. He has heard this before too.

'Behold! A grape stall, not a lemonade stand, as you well know. Buy a bunch or be off with you.'

The seller holds out a bunch. The duck refuses the grapes with a wing flick and stamps one webbed
foot. He does not waddle away. The queue waits.

The sample grapes sit on the front counter with the tasting card beside them. The grape vine hangs
overhead in a warm tangle, its cut twine loop empty. The boot prints cross the mud east toward the
vine curtain. The grape duck prints dent the dust by the south lane. South, the lane runs back down
to the lemonade stall.

**Exit east**

Shut until the lane past the stalls is cleared

**If blocked**

The vine curtain stays shut across the back street mouth. The lane past the stalls is not cleared
yet.

**vine curtain**

**Description**

The vine curtain hangs across the back street mouth, a dense green fall of leaves and twisted stems.
The shade behind it is deep and still.

**Refusal**

Vine curtain fixed here.

**boot prints**

**Description**

Hunter boot prints press deep into the mud, heading east toward the vine curtain. Their soles carry
a cross-hatched tread no market shoe leaves.

**Refusal**

Boot prints stay in the mud.

**grape seller**

Grape seller at the grape stall, a dark bunch balanced in one hand and a grape leaf fanning his brow
with the other.

**grape seller**

**Action** (I have the counted samples and the bunch.)

`choose "(I have the counted samples and the bunch.)"`

**Reply**

Behold, three stalls and three confirmations: count three confirmed. The vine curtain is tied back,
and the way east stands open. Head east into the office, and take that bunch to the hunter.

Arriving state: Grape Stall. Room text 3 of 3.

You reach the grape stall behind a third queue. At the front, the market duck plants his webbed feet
and asks the grape seller:

'Hey! Got any lemonade?'

The seller's smile tightens. He has heard this before too.

'Behold! A grape stall, not a lemonade stand, as you well know. Buy a bunch or be off with you.'

The seller holds out a bunch. The duck refuses the grapes with a wing flick and stamps one webbed
foot. He does not waddle away. The queue waits.

The sample grapes sit on the front counter with the tasting card beside them. The grape vine hangs
overhead in a warm tangle, its cut twine loop empty. The boot prints cross the mud east toward the
vine curtain. The grape duck prints dent the dust by the south lane. South, the lane runs back down
to the lemonade stall.

**Exit east**

**If blocked**

The vine curtain stays shut across the back street mouth. The lane past the stalls is not cleared
yet.

One at the bread stall, two at the lemonade stall, three at the grape stall, spoken in that order
and none out of turn. The count climbs the lane one stall at a time, the same confirmation repeated
and one higher at each stop. The tally stands at three and the pass is done. East, the curtain hangs
tied back on the lane's last count.

**Hint 1**

One count travels the lane, and each stall confirms the value it has reached. The goal is a
confirmation standing at every stall, in lane order. Ask each seller in lane order what count stands
now, starting with the earliest stall that has not confirmed.

**Hint 2**

A confirmation proves the count has reached that stall's value, and the stall obstacle shifts once
it stands. Only then can the count rise by one for the next stall. A later value cannot be confirmed
before the earlier one, so order is the whole task.

**Hint 3**

After each confirmation, note which stalls stand confirmed and which still wait. Walk the lane in
order and stop at the first waiting stall. Ask its seller for the count that stands there, then
check the list again.

Arriving state: Shady Office. Room text: default.

The vine curtain drops shut behind you, and the market lane goes muffled like a fair heard through a
wall. The office is low and close, worn boards underfoot, crate shadows stacked in the corners, and
a desk that has sat in the same place long enough to leave a pale square on the floor. A lamp burns
on it under a green glass shade, and the blinds are drawn tight across the one window, so the lamp
does the morning's work alone. Rogue Value is behind the desk, boots planted, hat brim low, one hand
flat on a folded paper and her eyes on you from the moment you come in.

The smell is dust, old paper and lamp oil, and the desk edge is worn smooth where a hand rests.
West, past the curtain, the grape stall glows warm and green. East, a heavy door stands shut in the
wall, its latch a slab of dark iron, and no handle shows on this side of it.

**Exit east**

Shut until the latch is released

**If blocked**

The east door stays shut on its heavy latch. The latch has not been released from the office yet.

**boot prints**

**Description**

Hunter boot prints lead east through the parted curtain and into the hide, their cross-hatched tread
sharp in the mud.

**Refusal**

Boot prints stay in the mud.

**Rogue Value**

Rogue Value keeps the desk in the office, hat brim low and boots planted, one hand flat on a folded
paper. The lamp under its green shade does the morning's work, and her eyes do the rest.

**Rogue Value**

**Action** (What does this office need next?)

`choose "(What does this office need next?)"`

**Reply variant 1 of 2 · rotating**

Plain names first. Learn iteration, count and rogue value before the handover. The desk waits on
plain names.

**Reply variant 2 of 2 · rotating**

Learn the plain names in order first. Iteration, then count, then rogue value.

**Rogue Value**

**Action** (Take this bunch at once.)

`choose "(Take this bunch at once.)"`

**Reply variant 1 of 2 · rotating**

Formal work comes first. Iteration, count and rogue value still need plain names before this bunch
changes hands.

**Reply variant 2 of 2 · rotating**

Plain names first, bunch after. Come back when the three names are on the ledger.

Arriving state: Shady Office. Room text: default.

The vine curtain drops shut behind you, and the market lane goes muffled like a fair heard through a
wall. The office is low and close, worn boards underfoot, crate shadows stacked in the corners, and
a desk that has sat in the same place long enough to leave a pale square on the floor. A lamp burns
on it under a green glass shade, and the blinds are drawn tight across the one window, so the lamp
does the morning's work alone. Rogue Value is behind the desk, boots planted, hat brim low, one hand
flat on a folded paper and her eyes on you from the moment you come in.

The smell is dust, old paper and lamp oil, and the desk edge is worn smooth where a hand rests.
West, past the curtain, the grape stall glows warm and green. East, a heavy door stands shut in the
wall, its latch a slab of dark iron, and no handle shows on this side of it.

**Exit east**

Shut until the latch is released

**If blocked**

The east door stays shut on its heavy latch. The latch has not been released from the office yet.

**vine bunch**

**Description**

Tied vine bunch. Dark grapes crowd the stem, dusted pale, and the twine bites into the stalk where
the seller knotted it.

**Use text (success)**

Vine bunch taken.

**Use text (blocked)**

Vine bunch already claimed.

**Rogue Value**

Rogue Value keeps the desk in the office, hat brim low and boots planted, one hand flat on a folded
paper. The lamp under its green shade does the morning's work, and her eyes do the rest.

**Rogue Value**

**Action** (How did the grape samples repeat?)

`choose "(How did the grape samples repeat?)"`

**Reply**

Plain words first. Iteration is repeating instructions based on a condition. Your grape tasting
repeated one step until the count reached three.

**Rogue Value**

**Action** (What kinds of loop are there?)

`choose "(What kinds of loop are there?)"`

**Reply**

A loop can repeat a set number of times, which is a for loop. Or it can repeat until a condition is
met, which is a while loop.

**Rogue Value**

**Action** (How does a loop end?)

`choose "(How does a loop end?)"`

**Reply**

A loop can end when its count is reached, or when a rogue value, a value that would not normally
turn up, arrives. Count is the next name on the ledger.

**Rogue Value**

**Action** (How did the samples move the count?)

`choose "(How did the samples move the count?)"`

**Reply**

Count, then. A count is a variable that tallies values to satisfy a condition. An incremental count
climbs by one, written count = count + 1, as your samples did.

**Rogue Value**

**Action** (Is Rogue Value just your nickname?)

`choose "(Is Rogue Value just your nickname?)"`

**Reply**

Rogue Value is my nickname and the formal name both. Normal loop values are the values a loop
usually expects. A rogue value is an abnormal value entered into a loop that would not normally
arise. It terminates the loop. A grade of -1 is the plain example.

Arriving state: Shady Office. Room text: default.

The vine curtain drops shut behind you, and the market lane goes muffled like a fair heard through a
wall. The office is low and close, worn boards underfoot, crate shadows stacked in the corners, and
a desk that has sat in the same place long enough to leave a pale square on the floor. A lamp burns
on it under a green glass shade, and the blinds are drawn tight across the one window, so the lamp
does the morning's work alone. Rogue Value is behind the desk, boots planted, hat brim low, one hand
flat on a folded paper and her eyes on you from the moment you come in.

The smell is dust, old paper and lamp oil, and the desk edge is worn smooth where a hand rests.
West, past the curtain, the grape stall glows warm and green. East, a heavy door stands shut in the
wall, its latch a slab of dark iron, and no handle shows on this side of it.

**Exit east**

Shut until the latch is released

**If blocked**

The east door stays shut on its heavy latch. The latch has not been released from the office yet.

**Rogue Value**

Rogue Value keeps the desk in the office, hat brim low and boots planted, one hand flat on a folded
paper. The lamp under its green shade does the morning's work, and her eyes do the rest.

**Rogue Value**

**Action** (Formal names are done. Test me finally.)

`choose "(Formal names are done. Test me finally.)"`

**Reply variant 1 of 2 · rotating**

Formal names are done. Final questions cover iteration, count and rogue value. Answer plain, and
read each one to the end before you pick. The desk has heard worse than a wrong guess, but not
often.

**Reply variant 2 of 2 · rotating**

Back at the desk. Final questions can run again. Same three names, same plain answers.

**Question 1 of 4**

Rogue Value sets a loop on the desk and you watch it run. It keeps asking the duck one question
while his answer stays the same, and it would stop only when the answer changes. Which sentence
states what iteration means in an algorithm?

1. Each instruction is processed once, in order, with nothing repeated
2. Instructions repeat based on a condition or a set count
3. One condition chooses the next instruction a single time
4. A counted value rises by one and then stops

**Explanation**

Iteration is the process of repeating instructions based on a condition, either for a set number of
loops or until a condition is met. The answer stays the same, so the condition holds and the
question repeats. You can rule out option 1, which is sequence with no repeat, option 3, which is
selection, and option 4, which names a count but leaves out the repeat.

**Question 2 of 4**

You watch a loop read grape entries at the market. Normal entries are whole numbers from 1 to 40,
and it reads 12, 7 and 31 before it reads 99, which ends the loop. Which entry is the rogue value?

1. 12, the first normal entry the loop reads
2. 7, the smallest normal entry in the list
3. 99, the abnormal entry that ends the loop
4. 31, the last normal entry before it ends

**Explanation**

A rogue value is the value entered into a loop for it to terminate, and it must be a value which
would not normally arise. Entries from 1 to 40 are normal, so the loop keeps going, while 99 is
outside that set and ends it. Options 1, 2 and 4 are only normal entries, and option 4 is the last
normal entry, not an abnormal one.

**Question 3 of 4**

You watch a bowl of 4 samples. Each sample lifted adds one to the count, written count = count + 1,
and the count starts at 0. The loop ends when the count reaches 4, so what is count when it ends?

1. 3, after three increments of one
2. 5, after five increments of one
3. 0, because the count resets at the set number
4. 4, after four increments of one

**Explanation**

The count starts at 0 and increments by one for each sample, so you see it read 1, 2, 3, then 4. The
loop ends when the count reaches the set number of 4. Option 1 stops one sample early, option 2 runs
one sample late, and option 3 treats the set number as a reset rather than a finish.

**Question 4 of 4**

You watch a loop work through a list and show each normal entry as it goes. Normal entries are whole
numbers from 0 to 100, and the entries are 45, 45, 45, then 250. What does the loop show before it
ends?

1. 45 once, then it ends because the entry has not changed
2. 45 three times, then 250 shown as a normal entry
3. 45 three times, then it ends at the rogue value 250
4. 250, then 45 three times

**Explanation**

Each 45 is normal, so it is shown each time, and a repeated entry alone does not end the loop. The
entry 250 is outside the normal range from 0 to 100, so it is the rogue value that ends the loop
without being shown. Option 1 ends too early, option 2 shows the rogue value as normal, and option 4
reverses the order.

**If passed**

Plain names, plain answers. Iteration, count and rogue value stand answered.

**If failed**

One life lighter, and the lane puts you back in the market square. The desk keeps your progress, so
come back when you are ready. Ask again and I run the three names from the top.

**Rogue Value**

**Action** (Take this bunch before the test.)

`choose "(Take this bunch before the test.)"`

**Reply variant 1 of 2 · rotating**

Formal names are done. Pass the final test first.

**Reply variant 2 of 2 · rotating**

The test stands between the names and the bunch. Pass it, then hand over.

**Hint 1**

Three ideas meet in this quiz: iteration, the count that tallies its repeats, and the rogue value
that ends it. Iteration repeats instructions based on a condition, either for a set number of loops
or until a condition is met. Before each prompt, ask which of the three it is testing.

**Hint 2**

A count rises by one on each repetition and can end the loop when it reaches the set number. A rogue
value is an entered value that would not normally arise, and the loop ends when it arrives. Normal
entries before it change nothing about the ending, so the trace must show which entry stops the
loop.

**Hint 3**

Trace the entries from the start, one line per entry, with the running count beside each. For a
count prompt, add one per repetition and stop when the set number is reached. For a loop prompt,
mark each entry normal or abnormal against the prompt's stated range, stop at the first abnormal
one, and only then compare your last line with the options.

Arriving state: Shady Office. Room text: default.

The vine curtain drops shut behind you, and the market lane goes muffled like a fair heard through a
wall. The office is low and close, worn boards underfoot, crate shadows stacked in the corners, and
a desk that has sat in the same place long enough to leave a pale square on the floor. A lamp burns
on it under a green glass shade, and the blinds are drawn tight across the one window, so the lamp
does the morning's work alone. Rogue Value is behind the desk, boots planted, hat brim low, one hand
flat on a folded paper and her eyes on you from the moment you come in.

The smell is dust, old paper and lamp oil, and the desk edge is worn smooth where a hand rests.
West, past the curtain, the grape stall glows warm and green. East, a heavy door stands shut in the
wall, its latch a slab of dark iron, and no handle shows on this side of it.

**Exit east**

Shut until the latch is released

**If blocked**

The east door stays shut on its heavy latch. The latch has not been released from the office yet.

**vine bunch**

**Description**

Tied vine bunch. Dark grapes crowd the stem, dusted pale, and the twine bites into the stalk where
the seller knotted it.

**Use text (success)**

Vine bunch taken.

**Use text (blocked)**

Vine bunch already claimed.

**Rogue Value**

Rogue Value keeps the desk in the office, hat brim low and boots planted, one hand flat on a folded
paper. The lamp under its green shade does the morning's work, and her eyes do the rest.

**Rogue Value**

**Action** (I have the vine bunch. Take it.)

`choose "(I have the vine bunch. Take it.)"`

**Reply**

Received over the desk. I will make sure the duck eats them. Your task ends with the bunch in my
hand.

Arriving state: Shady Office. Room text: default.

The vine curtain drops shut behind you, and the market lane goes muffled like a fair heard through a
wall. The office is low and close, worn boards underfoot, crate shadows stacked in the corners, and
a desk that has sat in the same place long enough to leave a pale square on the floor. A lamp burns
on it under a green glass shade, and the blinds are drawn tight across the one window, so the lamp
does the morning's work alone. Rogue Value is behind the desk, boots planted, hat brim low, one hand
flat on a folded paper and her eyes on you from the moment you come in.

The smell is dust, old paper and lamp oil, and the desk edge is worn smooth where a hand rests.
West, past the curtain, the grape stall glows warm and green. East, a heavy door stands shut in the
wall, its latch a slab of dark iron, and no handle shows on this side of it.

**Exit east**

Shut until the latch is released

**If blocked**

The east door stays shut on its heavy latch. The latch has not been released from the office yet.

**vine bunch**

**Description**

Tied vine bunch. Dark grapes crowd the stem, dusted pale, and the twine bites into the stalk where
the seller knotted it.

**Use text (success)**

Vine bunch taken.

**Use text (blocked)**

Vine bunch already claimed.

**Rogue Value**

Rogue Value keeps the desk in the office, hat brim low and boots planted, one hand flat on a folded
paper. The lamp under its green shade does the morning's work, and her eyes do the rest.

**Rogue Value**

**Action** (Did you take the bunch?)

`choose "(Did you take the bunch?)"`

**Reply**

Bunch changed hands here at the desk. Your task ended there. No more to tell.

**Hint 1**

This room holds the last piece of the lane, and it will not move until the rest stands done. The
handover waits on the stall work, the formal names and the final test together. Before you try
anything here, check what the room already says about your errand.

**Hint 2**

Check each prerequisite in turn from what you can see. Stall stages first, then the formal terms
learned in the office, then the final test passed. When all three stand done, return to the
remaining step in this room and read its response.

Arriving state: Market Cabinet. Room text: plain.

The cabinet room is narrow and cold, more storeroom than shop, with a bare board floor and a long
shelf running the wall under a coat of dust. Thin morning light comes in grey above the door, enough
to show the grain in the panelling and the brass handle of the market cabinet that stands at the far
end of the room. The air smells of polish and dust, with a dry undertone of paper and old cloth.

The market cabinet is tall, taller than a person, and its glass doors hang in a dark frame. A worn
place on the floor shows where it has stood for years, shifted only when the boards were cleaned
under it. West, the door back to the office stands open, and the lamp's warm light reaches a little
way in from it. Nothing moves in here but the dust in the thin light.

**market cabinet**

**Description**

Tall market cabinet of dark old wood, its glass doors held in a dark frame. The brass handle is worn
bright, and the base is scuffed from years of being shifted about the floor.

**Refusal**

Market cabinet fixed here.

**wax grapes**

**Description**

A tray of wax grapes, dark and dusted pale, each one shaped and painted by hand. The stems are
dipped green, and the tray is lined with faded cloth.

**Refusal**

Wax grapes stay on tray.

The bunch has changed hands over the desk. The heavy iron latch lifts, and the east door stands
open. The stall work is done, and the sellers can trade the rest of the morning in peace. Your
errand is over.
