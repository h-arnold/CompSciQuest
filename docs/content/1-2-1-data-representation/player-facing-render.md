# 1.2.1 Data Representation Walkthrough (player-facing)

Arriving state: The Relay Dock. Room text: default.

Heat haze off the racks and faster clicks from above. The bay smells of warm dust and old cable.
Behind a brass rail a goods lift stands shut and parked, its gate breathing warm air through a gap
in the mesh. The paper tape loops along the wall in a loose run, its newest strip headed CROESO, a
welcome for anyone who arrives. Below the greeting your own name is printed, and halfway through it
the letters crowd and stop, as if the feed gave up on you. A bench stands under the bay arch, its
wood worn pale where hands have rested. A brass winding key lies on the seat with a paper tag
reading For the master switch above. A steel interface plaque is bolted under the arch on four
rusted bolts, one corner painted over so often the paint stands proud.

The stair up climbs to the switch gallery, where the relay clicks run faster. West goes back to the
concourse. Covered here: 1.2.1 Data types, including representation, storage and compression.

**paper tape**

**Description**

A strip of paper tape threads the wall in a loose loop, copying your pupil file from storey to
storey. Every copy so far has gone wrong, and the archive will make those errors permanent unless
you correct them. Its newest length is headed CROESO, a welcome printed for anyone who arrives.
Below the greeting your name is printed, and halfway through it the letters crowd and stop, as if
the feed gave up on you.

**Refusal**

The tape is threaded through a brass eyelet in the wall and will not come free. You can examine it
where it runs and leave the rest of the loop in place.

**winding key**

**Description**

A small brass winding key with a bright toothed head and a bow worn smooth by hands. The teeth are
cut clean, and the tag's string has been knotted twice. A paper tag tied to the bow reads For the
master switch above. The tag has been folded and unfolded until its corners are soft.

**Use text (success)**

The key turns over in your fingers, its teeth clean and its tag pointing up the stair. The paper
smells of dock dust.

**Use text (blocked)**

The engineer's questions in the gallery come before the key can be wound. He waits by the lever with
his log open.

**interface plaque**

**Description**

A steel interface plaque is bolted beneath the bay arch, its four bolts furred with rust and a thin
seam of dust along its upper edge. Raised lettering across its face reads ASSISTANCE WARD
CALIBRATION IS OPTIONAL. THE ROUTE BACK TO THE NETWORK HUB REMAINS OPEN. The words name a
calibration port for the Assistance Ward, marked optional.

**Refusal**

You tug at the interface plaque, but its rusted bolts hold it fast to the arch. The warning stays
where it is, with a thin seam of dust along its upper edge.

**bench**

The dock bench stands under the bay arch, its wood worn pale where hands have rested, with a ring of
cup marks darkening one end.

**goods lift**

The goods lift stands shut and parked behind the brass rail, its mesh gate holding a smell of hot
oil. Its handle has been taken off and a chain looped through the bolt.

Arriving state: The Switch Gallery. Room text: default.

Heat haze off the racks and faster clicks. The air smells of hot dust and warm brass. A rail runs
the length of the gallery, polished warm by hands. Beside it a training bit switch flops loosely on
a stand screwed to the rail, between two marks, on and off, its brass ball handle polished by
thumbs. Tucked into a bin at your feet, stamped strips curl, one blank and flaking at the top, the
rest crowded with old switch counts. The engineer stands at the master switch, one hand near the
operating lever. A case glazed against the wall holds a label from the days of vacuum tubes, its
glass clouded along the top edge, and its card explains that each transistor is a tiny switch
deciding whether a line carries a one or a zero. Modern switches arrive packed onto chips.

Above the lever a stair climbs to the relay hall, and the way down returns to the dock.

**Exit up**

Shut until the master switch is set

**If blocked**

The stair up stays shut. The master switch has not been worked yet, and the lever sits in its notch.

**Hazard**

Warm air rolls off the racks and the clicks run together. A relay cover lifts with a click, and the
engineer holds up one hand before you take another step, his log sliding off his knee. The air
smells of scorched dust. The racks run hot until the master switch is worked with the winding key,
and the key comes from the dock bench below. The way down is free, so take the stair on foot and
bring the key up. Wind it in the operating lever here, and the gallery keeps its temper.

**Hazard**

Warm air rolls off the racks and a relay cover lifts with a click and a puff of hot dust. The
gallery has been running hot since before you climbed, and this time the heat catches you properly.
Smoke crosses the gallery. The engineer waves you towards the stair down with his sleeve over his
mouth, and his log lies forgotten on the floor. The clicks fade to a tick. The heat costs you one
life. The winding key from the dock bench below turns the operating lever that keeps these racks
cool. Take the stair down for it, bring it up, and wind it in the lever, and the gallery will keep
its temper.

**training bit switch**

**Description**

A small switch on a screwed down bracket beside the brass rail. Its lever flops loosely between two
marks, on and off, and its brass ball handle is worn bright. A single switch holding a one or a zero
is one bit.

**Refusal**

The training switch is screwed to its bracket, and the screws have bitten into the brass. It is
there to be tried, not to be pocketed.

**rail**

A brass rail runs the length of the gallery, polished warm by hands and gritty where the dust has
settled.

**bin**

A shallow bin of stamped paper strips, one blank and flaking at the top, the rest printed with old
switch counts, the top strip lifting in the draught.

**case**

A glazed case holds a label from the days of vacuum tubes, with a hairline crack running through one
pane.

**card**

A small yellowed card, held by two brass pins, explains that each transistor is a tiny switch, which
decides whether a line carries a one or a zero.

**stand**

A little bracket stand screwed to the rail beside the training switch, with four bright screws and
one dark one.

**master switch**

A brass housing set into the gallery wall, warm to the touch and smelling of oil. The master switch
lever is the only part of it that moves.

**stair**

The stair above the master switch climbs to the relay hall, its treads shallow and worn in the
middle.

**engineer**

The engineer stands at the master switch in the switch gallery, one hand near the lever.

**engineer**

**Action** (How does a switch store a bit?)

`choose "(How does a switch store a bit?)"`

**Reply variant 1 of 2 · sequence**

He rests two fingers on the lever, which is warm from his hand. 'Marvellous. Your file reads half on
and half off, and a switch is that choice made simple. On is 1 and off is 0, so one binary digit is
a bit. A switch you will not touch is a switch you do not understand. My questions are a rehearsal.
Nothing is wagered here but my patience.'

**Reply variant 2 of 2 · sequence**

He flicks the training switch once and watches the lever settle. 'It flops between on and off on its
little stand, and the spring gives a dry little sigh. On is 1, off is 0, and one digit is a bit. My
questions are a rehearsal. Take your time, and we will run them again.'

**Question 1 of 2**

The engineer taps an old rack behind the operating lever, and the metal answers with a dull note.
The rack is warm and smells of hot dust. What did the tiny switches replace?

1. integrated circuits
2. microprocessors
3. vacuum tubes
4. multi core CPUs

**Explanation**

The engineer thumps the old rack, and a little dust falls from the frame. Early transistors replaced
vacuum tubes, and computers became smaller, faster and more reliable. Integrated circuits,
microprocessors and multi core CPUs all came later. The rule to keep here is the order. The tiny
switches came after the tubes.

**Question 2 of 2**

The engineer sets the training switch to on and watches the line brighten. Which bit does the line
carry?

1. 1, one bit set to on
2. 0, one bit set to off
3. 10, two bits set to one and zero
4. a byte, eight bits set together

**Explanation**

The engineer leaves the switch on. On carries 1 and off carries 0, so one binary digit, or bit, is
enough here. The pattern 10 uses two bits, and a byte holds eight bits. The line needs only its one
bit.

**If passed**

The engineer nods at your answers. Marvellous. My questions are a rehearsal, and nothing is wagered
here but my patience. The winding key on the operating lever opens the up stair.

**If failed**

The engineer shakes his head at the missed step. Marvellous. My questions are a rehearsal, and
nothing is wagered here but my patience. Talk to the engineer again and try the questions again. The
winding key on the operating lever opens the up stair.

**engineer**

**Action** (How do I open the up stair?)

`choose "(How do I open the up stair?)"`

**Reply**

He sets a finger on the brass lever and leaves a smear in the dust. 'That lever works the master
switch and opens the stair to the hall. The winding key fits its one clean notch when the log is
ready, and the log is not ready yet.'

**engineer**

**Action** (What does the lever do?)

`choose "(What does the lever do?)"`

**Reply variant 1 of 2 · rotating**

He rests a hand on the lever and looks at the open log on his knee. 'Marvellous. One notch and one
clean click, and the log can close. Then I can stop counting under my breath.'

**Reply variant 2 of 2 · rotating**

He glances at the training switch, then at your hands. 'That training switch flops between on and
off. Tidy work starts with one clean switch. You cannot make a clean click with your hands in your
pockets. Put them on the lever and show me one.'

Arriving state: The Switch Gallery. Room text: default.

Heat haze off the racks and faster clicks. The air smells of hot dust and warm brass. A rail runs
the length of the gallery, polished warm by hands. Beside it a training bit switch flops loosely on
a stand screwed to the rail, between two marks, on and off, its brass ball handle polished by
thumbs. Tucked into a bin at your feet, stamped strips curl, one blank and flaking at the top, the
rest crowded with old switch counts. The engineer stands at the master switch, one hand near the
operating lever. A case glazed against the wall holds a label from the days of vacuum tubes, its
glass clouded along the top edge, and its card explains that each transistor is a tiny switch
deciding whether a line carries a one or a zero. Modern switches arrive packed onto chips.

Above the lever a stair climbs to the relay hall, and the way down returns to the dock.

**Exit up**

Shut until the master switch is set

**If blocked**

The stair up stays shut. The master switch has not been worked yet, and the lever sits in its notch.

**winding key**

**Description**

A small brass winding key with a bright toothed head and a bow worn smooth by hands. The teeth are
cut clean, and the tag's string has been knotted twice. A paper tag tied to the bow reads For the
master switch above. The tag has been folded and unfolded until its corners are soft.

**Use text (success)**

The key turns over in your fingers, its teeth clean and its tag pointing up the stair. The paper
smells of dock dust.

**Use text (blocked)**

The engineer's questions in the gallery come before the key can be wound. He waits by the lever with
his log open.

**operating lever**

**Description**

A brass lever set into the master switch, warm from the engineer's hand and beaded with oil at its
pivot. It has one clean notch and no other markings.

**Refusal**

The operating lever is pinned to its housing. It moves only under the winding key.

**engineer**

The engineer stands at the master switch in the switch gallery, one hand near the lever.

**engineer**

**Action** (How do I open the up stair?)

`choose "(How do I open the up stair?)"`

**Reply**

He sets a finger on the brass lever and leaves a smear in the dust. 'That lever works the master
switch and opens the stair to the hall. The winding key fits its one clean notch when the log is
ready, and the log is not ready yet.'

**engineer**

**Action** (What does the lever do?)

`choose "(What does the lever do?)"`

**Reply variant 1 of 2 · rotating**

He rests a hand on the lever and looks at the open log on his knee. 'Marvellous. One notch and one
clean click, and the log can close. Then I can stop counting under my breath.'

**Reply variant 2 of 2 · rotating**

He glances at the training switch, then at your hands. 'That training switch flops between on and
off. Tidy work starts with one clean switch. You cannot make a clean click with your hands in your
pockets. Put them on the lever and show me one.'

**engineer**

**Action** (Is the master switch set?)

`choose "(Is the master switch set?)"`

**Reply**

He rests a hand on the lever with real satisfaction, and the oil at the pivot catches the light.
'Marvellous. The switch is set, and the stair to the hall stands open. The log closes clean.'

`use winding key on operating lever`

The key turns in the lever with a clean click. The stair up to the hall stands open.

The racks have cooled, and the clicks have settled to a dry tick. The air smells of cool dust and
clean brass, and the bin strips lie still. A rail runs the length of the gallery, polished warm by
hands. Beside it a training bit switch flops loosely on a stand screwed to the rail, between two
marks, on and off. Tucked into a bin at your feet, stamped strips curl, one blank and flaking at the
top. The engineer stands at the master switch with his log closed and a satisfied set to his
shoulders, one hand near the operating lever. A case glazed against the wall holds a label from the
days of vacuum tubes, and its card explains that each transistor is a tiny switch deciding whether a
line carries a one or a zero. Modern switches arrive packed onto chips.

Above the lever a stair climbs to the relay hall, and the way down returns to the dock.

`use winding key on training bit switch`

The key fits the one clean notch on the operating lever in the gallery. There is no other lock for
it here.

Arriving state: The Relay Hall. Room text: default.

An old stencilled word on the lift door reads Tŵr, tower. Five type bins stand open in a row under
the shaft, each bin labelled on a flaking shelf, and every label has lifted at one corner. The bins
smell of ink and warm dust. A draft moves the flaking labels. A folded type legend card is propped
against the first bin, and a comic sans cartridge hums in its paper sleeve beside it. A notice on
the wall calls unauthorised font use a breach. A floor diagram inlaid in the floor shows five ways
out, its brass names worn smooth at the edges.

Beside the north arch a shallow tray holds a pinned strip of tape. It reads A stuck lamp drips
carried ones into a tray. Beside the south arch a notice reads Labels flake. Shelf labels must be
sealed with the capacity rule. A small yellow feather shows above Bit's coat pocket. Bit stands by
the bench, watching the bins. Beside the bins the bin warden watches the samples and says, 'Right
bin, right sample.' The stair down to the switch gallery stands open behind you.

**Exit east**

Shut until the deck work is settled

**If blocked**

The east arch stays shut. The carry and the marker's last move are not both settled.

**Exit south**

Shut until the marks are filed

**If blocked**

The south arch stays shut. The marks are not filed yet.

**Exit in**

Shut until the vault signals are settled

**If blocked**

The lift door stays shut. The signals from the vault are not settled yet.

**type legend**

**Description**

A folded card, soft at the creases and marked with a thumbprint in the margin. Printed across it are
the words: The legend names five kinds, one for every sample. Below them, five lines.

- Boolean: true or false, used in logical comparisons and conditions such as if statements.
- Character: one mark, such as a single digit, one letter or one symbol.
- Integer: a whole number.
- Real: a decimal number.
- String: a run of characters.

The folded card is creased along its middle.

**Use text (success)**

The legend folds open in your hand, the crease yielding, five kinds in five neat lines.

**Use text (blocked)**

The warden's lesson on the five kinds comes first. She waits by the bins with the sample tray at her
elbow.

**lift door**

The lift shaft runs behind the lift door, with a chain disappearing into the dark above. The hall
floor spreads out to five ways beneath it.

**tray**

A strip of tape beside the arch to the counting deck reads A stuck lamp drips carried ones into a
tray. It is held by a single pin and curls at one end.

**shelf**

Five bins stand open in a row, each with a flaking shelf label and a corner of paper lifting away
from the wood.

**floor diagram**

A brass floor diagram set into dark stone shows five ways out, with the names written beneath them.
Smaller letters say the east arch waits on the deck counts and the marker move, the south arch on
the filed marks, and the lift on the vault signals.

**bin warden**

The bin warden stands by the five open bins in the relay hall, smoothing a flaking label flat with
her thumb.

**bin warden**

**Action** (What data types hold what values?)

`choose "(What data types hold what values?)"`

**Reply variant 1 of 2 · sequence**

She pats the first bin rim, and the tin gives a soft note. 'Croeso, cariad. A Boolean is true or
false, used in logical comparisons and conditions such as if statements. An integer holds a whole
number, a real holds a decimal number, a character holds one mark, such as a single digit, one
letter or one symbol, and a string holds a run of characters. The type decides how the machine
treats a value, so your file sits in the wrong bin until its type is known. Right bin, right
sample.'

**Reply variant 2 of 2 · sequence**

She checks each bin in turn, lifting one flaking label with a thumb. 'One kind to a bin, cariad. A
Boolean is true or false, used in logical comparisons and conditions such as if statements. A whole
number is an integer, and a decimal is real. Right bin, right sample.'

**Question 1 of 4**

The warden points to a sample in one of the bins, her finger stopping just short of the paper. It is
marked age equals 15. Which data type fits a whole number like that?

1. real
2. character
3. Boolean
4. integer

**Explanation**

The warden points to the sample in the bin, and the label flutters under her finger. Age 15 is an
integer, a whole number that may be positive or negative. A real has a decimal point. A character
holds one mark, such as a single digit, one letter or one symbol. A Boolean is true or false, used
in logical comparisons and conditions such as if statements.

**Question 2 of 4**

The warden balances a sample on her palm. It is marked if Valid equals True, and the ink has bitten
deep into the paper. Which data type fits that logical condition?

1. integer
2. string
3. Boolean
4. real

**Explanation**

The warden points to the sample in the bin. If Valid equals True is a Boolean, which is true or
false and is used in logical comparisons and conditions such as if statements. An integer holds a
whole number. A string holds a sequence of characters. A real holds a number with a decimal point.
None of those is a condition.

**Question 3 of 4**

The warden sets a tile marked letter equals A beside a slip marked email, lining their edges up with
one finger. Which pair of types fits those two samples, in that order?

1. string, then character
2. character, then string
3. integer, then real
4. Boolean, then string

**Explanation**

The warden slides both samples across the bench until they almost touch. A single letter such as A
is a character. An email is a sequence of characters, so it is a string. Swapping the two mixes one
mark with a run of marks. Integers, reals and Booleans do not store letters or words.

**Question 4 of 4**

The warden tilts another sample towards the light, then taps the integer bin beside it. It is marked
temperature equals 36.4. Which type fits it while age equals 15 uses a different one?

1. integer, because it is a measurement
2. character, because it is written with digits
3. real, because it has a decimal point
4. Boolean, because it can be true or false

**Explanation**

The warden points to the decimal point in the sample marked temperature equals 36.4. Temperature
36.4 is a real, a number with a decimal point. Age 15 is the integer, because it is a whole number.
A character holds one mark, such as a single digit, one letter or one symbol. A Boolean is true or
false, used in logical comparisons and conditions such as if statements. Being a measurement does
not make 36.4 an integer.

**If passed**

The bin warden checks each sample and pats the right bin. Bore da. Right bin, right sample. If you
are not already carrying the type legend card, take it from beside the bins. Use it on the bin rack
so each sample settles into its kind.

**If failed**

The bin warden sets the wrong sample back on the bench. Right bin, right sample. The samples have
not moved. The legend card names each kind. Ask her to explain the five kinds again when you are
ready.

**bin warden**

**Action** (What does the legend name?)

`choose "(What does the legend name?)"`

**Reply**

She smooths the legend flat on the bench, pressing the crease with her palm. 'The legend names five
kinds on its folded card. Hold it beside the bins and each sample finds its kind. Right bin, right
sample.'

**bin warden**

**Action** (What are the five bins for?)

`choose "(What are the five bins for?)"`

**Reply variant 1 of 2 · rotating**

She pats a bin rim and straightens a sample that has slipped. 'Five kinds wait in five bins, cariad.
One kind to a bin. Right bin, right sample.'

**Reply variant 2 of 2 · rotating**

She glances towards the counting deck and lowers her voice. 'Samples here first, cariad. The legend
by the bins names each kind before anyone trusts a value, and the surveyor can wait.'

Arriving state: The Relay Hall. Room text: default.

An old stencilled word on the lift door reads Tŵr, tower. Five type bins stand open in a row under
the shaft, each bin labelled on a flaking shelf, and every label has lifted at one corner. The bins
smell of ink and warm dust. A draft moves the flaking labels. A folded type legend card is propped
against the first bin, and a comic sans cartridge hums in its paper sleeve beside it. A notice on
the wall calls unauthorised font use a breach. A floor diagram inlaid in the floor shows five ways
out, its brass names worn smooth at the edges.

Beside the north arch a shallow tray holds a pinned strip of tape. It reads A stuck lamp drips
carried ones into a tray. Beside the south arch a notice reads Labels flake. Shelf labels must be
sealed with the capacity rule. A small yellow feather shows above Bit's coat pocket. Bit stands by
the bench, watching the bins. Beside the bins the bin warden watches the samples and says, 'Right
bin, right sample.' The stair down to the switch gallery stands open behind you.

**Exit east**

Shut until the deck work is settled

**If blocked**

The east arch stays shut. The carry and the marker's last move are not both settled.

**Exit south**

Shut until the marks are filed

**If blocked**

The south arch stays shut. The marks are not filed yet.

**Exit in**

Shut until the vault signals are settled

**If blocked**

The lift door stays shut. The signals from the vault are not settled yet.

**type legend**

**Description**

A folded card, soft at the creases and marked with a thumbprint in the margin. Printed across it are
the words: The legend names five kinds, one for every sample. Below them, five lines.

- Boolean: true or false, used in logical comparisons and conditions such as if statements.
- Character: one mark, such as a single digit, one letter or one symbol.
- Integer: a whole number.
- Real: a decimal number.
- String: a run of characters.

The folded card is creased along its middle.

**Use text (success)**

The legend folds open in your hand, the crease yielding, five kinds in five neat lines.

**Use text (blocked)**

The legend is ready for the five bins in the hall. Hold it beside their labels there.

**type bins**

**Description**

Five open bins bolted together in a row, each with a flaking shelf label and a rim worn smooth by
handling. A true or false condition, a whole number, a decimal, a single letter and a sequence of
characters wait in the wrong compartments for their kinds.

**Refusal**

The bin rack is too heavy to lift, and the samples need their bins where they are.

**bin warden**

The bin warden stands by the five open bins in the relay hall, smoothing a flaking label flat with
her thumb.

**bin warden**

**Action** (What does the legend name?)

`choose "(What does the legend name?)"`

**Reply**

She smooths the legend flat on the bench, pressing the crease with her palm. 'The legend names five
kinds on its folded card. Hold it beside the bins and each sample finds its kind. Right bin, right
sample.'

**bin warden**

**Action** (The samples still wait. What now?)

`choose "(The samples still wait. What now?)"`

**Reply**

She pats a bin rim and straightens a sample that has slipped. 'Come here, cariad. The samples still
wait in the wrong bins. If you are not already carrying the type legend card, take it from beside
the bins. Use it on the bin rack here. Right bin, right sample.'

**bin warden**

**Action** (Are all five samples sorted?)

`choose "(Are all five samples sorted?)"`

**Reply**

She checks each bin in turn, then beams and smooths her apron. 'Croeso, cariad. Every sample sits in
its right bin, and your file has stopped travelling under the wrong kind. Right bin, right sample.'

`use type legend on type bins`

You hold the legend to the five labels, and each sample settles into its kind. The bin warden nods.

An old stencilled word on the lift door reads Tŵr, tower. Five type bins stand open in a row under
the shaft, each bin labelled on a flaking shelf. The bins smell of ink and warm dust. The shelf wood
is pale where labels have lifted, and a draft turns one loose corner. The samples sit sorted under
their kinds, and your file sits under its true type. A notice on the wall calls unauthorised font
use a breach. A floor diagram inlaid in the floor shows five ways out, its brass names worn smooth
at the edges.

Beside the north arch a shallow tray holds a pinned strip of old tape. Beside the south arch a
notice reads Labels flake. Shelf labels must be sealed with the capacity rule. A small yellow
feather shows above Bit's coat pocket. Bit stands by the bench, watching the bins. Beside the bins
the bin warden watches the sorted samples and says, 'Right bin, right sample.' The stair down to the
switch gallery stands open behind you.

The warden checks each bin in turn. Right bin, right sample. Your file sits under its true type now.

**Hint 1**

The warden stands by the five open bins, one thumb holding a flaking label flat. Read the legend and
the bin labels together. A value needs its type before the machine trusts it.

**Hint 2**

Match the kind word, not the look. A switch and a letter can share a tray and still belong to
different kinds. Read one legend line, then find that same word on a bin.

**Hint 3**

Take one sample at a time. Read its kind on the legend, find the bin whose label carries the same
word, and let the warden check it. Right bin, right sample.

Arriving state: The Relay Hall. Room text 2 of 9.

An old stencilled word on the lift door reads Tŵr, tower. Five type bins stand open in a row under
the shaft, each bin labelled on a flaking shelf. The bins smell of ink and warm dust. The shelf wood
is pale where labels have lifted, and a draft turns one loose corner. The samples sit sorted under
their kinds, and your file sits under its true type. A notice on the wall calls unauthorised font
use a breach. A floor diagram inlaid in the floor shows five ways out, its brass names worn smooth
at the edges.

Beside the north arch a shallow tray holds a pinned strip of old tape. Beside the south arch a
notice reads Labels flake. Shelf labels must be sealed with the capacity rule. A small yellow
feather shows above Bit's coat pocket. Bit stands by the bench, watching the bins. Beside the bins
the bin warden watches the sorted samples and says, 'Right bin, right sample.' The stair down to the
switch gallery stands open behind you.

**Exit east**

Shut until the deck work is settled

**If blocked**

The east arch stays shut. The carry and the marker's last move are not both settled.

**Exit south**

Shut until the marks are filed

**If blocked**

The south arch stays shut. The marks are not filed yet.

**Exit in**

Shut until the vault signals are settled

**If blocked**

The lift door stays shut. The signals from the vault are not settled yet.

**QBIT duck**

**Description**

A small yellow rubber duck, warm from the pocket and smelling faintly of pencil shavings. Its
painted eye is worn to a dot. A paper tag on it reads QBIT, with 0 and 1 written on the same line.

**coat pocket**

**Description**

A deep coat pocket on Bit's coat, its button chipped on one edge and the lining showing at the
buttonhole. Something soft shifts inside.

**Refusal**

The pocket is buttoned shut and Bit keeps his ducks where he can count them.

**comic sans cartridge**

**Description**

A warm, humming cartridge in a paper sleeve soft with handling. A handwritten sticker reads
Unauthorised font use is a compliance infringement. Leave it in its paper sleeve.

**Interaction text (success)**

The cartridge cracks open in your hand, and Comic Sans goes out of the world in a puff of pink
smoke. The notice on the wall stops watching. The font is filed under history now, in a drawer that
sticks.

**notice**

**Description**

A notice on the hall wall calls unauthorised font use a breach. It is nailed at eye height with its
lower corner curled away. A second notice beside the south arch reads Labels flake. Shelf labels
must be sealed with the capacity rule.

**Refusal**

The notice is fixed to the hall wall with four nails, and its curled corner crackles when you touch
it. You can examine the notices where they hang.

**bench**

A plain bench stands in the relay hall, worn smooth in the middle, with one arm darker where hands
have gripped it.

**Bit**

Bit stands by the hall bench, watching the room.

**Bit**

**Action** (What is that yellow feather?)

`choose "(What is that yellow feather?)"`

An old stencilled word on the lift door reads Tŵr, tower. Five type bins stand open in a row under
the shaft, each bin labelled on a flaking shelf. The bins smell of ink and warm dust. The shelf wood
is pale where labels have lifted, and a draft turns one loose corner. The samples sit sorted under
their kinds, and your file sits under its true type. A notice on the wall calls unauthorised font
use a breach. A floor diagram inlaid in the floor shows five ways out, its brass names worn smooth
at the edges.

Beside the north arch a shallow tray holds a pinned strip of old tape. Beside the south arch a
notice reads Labels flake. Shelf labels must be sealed with the capacity rule. Bit's coat pocket
hangs empty. Bit stands by the bench, watching the bins. Beside the bins the bin warden watches the
sorted samples and says, 'Right bin, right sample.' The stair down to the switch gallery stands open
behind you.

**Reply**

The chipped button gives with a pop. He works it open and pulls a small yellow duck from his coat
pocket, warm from the lining and smelling of pencil shavings. He holds it out. 'Ah, there you are. I
saved this one for a new arrival. Duck, definitely duck.' He presses it into your hand, his fingers
cold around yours. 'Take it, and keep it somewhere safe. Duck people notice things machines miss.
The engineer lets me keep one here, as long as I never touch his key rack.'

**Bit**

**Action** (What is wrong with that cartridge?)

`choose "(What is wrong with that cartridge?)"`

**Reply**

He nods at the humming paper sleeve by the bins, and the paper twitches with the cartridge's heat.
'Good people never use Comic Sans. I used it on every label and every poster, and the tower never
forgave me. Keep that cartridge shut in its sleeve. The notice by the arch has been waiting for
someone to touch it.'

**Bit**

**Action** (Who are you?)

`choose "(Who are you?)"`

**Reply variant 1 of 2 · rotating**

He pats his coat pocket, and the pocket shifts under his hand. 'I am Bit, and I was the pupil before
you. The machine merged my entry with every other pupil of my name, and now it is fading. If the
archive packs us wrong, yours could fade too. Duck, definitely duck.'

**Reply variant 2 of 2 · rotating**

He counts ducks on his fingers and borrows the next words from somewhere behind your shoulder. 'I am
Bit, and I came before you. The form merged my entry with the others of my name. My entry is fading,
and yours could fade too if the archive packs us wrong. Duck, definitely duck.'

**Hazard**

The notice on the cartridge peels back and reads itself aloud in a voice with too much patience.
Unauthorised font use is a breach. A detention bell rings from somewhere under the floor, a flat
schoolyard note that goes on a beat too long. A paper tape prints your name in a typeface so round
it can only be Comic Sans, holds it up for the room to see, then retracts, embarrassed. The tape
smells of hot toner. You are back in the relay hall, and the notice is still watching.

Arriving state: The Counting Deck. Room text: default.

A stuck lamp drips carried ones into a tray. A carried one is the extra one that moves into the next
column. A carry lamp hangs above a catch tray and lets drops fall one after another, each one
ringing the tin. The tray's rim is worn bright under the drips. The deck smells of hot oil and
chalk. The carry surveyor crouches at the bench marking place values on a tally rod, each twice the
one before, and chalk marks one sleeve. On the bench, the surveyor's worked sheets lie beside his
addition sheet.

The surveyor says, 'It is just a carry,' each time a drop lands in the tray. He wants the carry
proved rather than guessed. Turn the tally rod to move the marker one groove before the east arch in
the hall opens. The marker rests one groove short of the tray rim. The way south returns to the
hall.

**Hazard**

A carried one drops from the lamp into the tray, and the tray ticks as it lands. The lamp's glass is
hot enough to shimmer. The surveyor looks up and, for once, does not say it is just a carry. He taps
the tally rod where it is clipped to the bench and nods at the lamp, his chalk hovering over the
rod. The drip will not stop until the carry is proved here, at the lamp, with that rod. You can
still work the deck, so prove the carry now. Leave without the proof and come back, and the next
entry costs a life.

**Hazard**

A carried one drops from the lamp, then another, and the catch tray fills faster than the surveyor
can count. The tin tray rattles on its bracket, and the lamp has been dripping since before you came
north. Now the drops are landing on your boots. The surveyor stops mid-sentence and steadies the
rod, chalk dust hanging in the warm air. You are back in the relay hall, one life lighter. Prove the
carry at the lamp with the tally rod and the drip will stop. The deck keeps a straight count once
the lamp is settled.

**tally rod**

**Description**

A brass rod clipped to the bench, warm where the surveyor's thumb has rested, its fine marks setting
out place values, each twice the one before and worn bright in the grooves. A card wired to it reads
The rod marks are place values, each twice the one before. In binary addition, a carried one is
added to the next column.

**Refusal**

The tally rod is clipped to the bench. Its marks are the surveyor's record.

**Use text (success)**

You run a thumb along the rod's marks and leave it clipped to the bench.

**Use text (blocked)**

The surveyor's conversion check comes first. Ask him to check your number patterns, hear his review
line, and read the addition sheet on the bench.

**worked sheets**

The surveyor's worked sheets lie on the bench, thumbed soft at the corners, their grids blank but
for a few faint chalk guides.

**addition sheet**

A single sheet lies on the bench beside the worked sheets, ruled into columns for a binary sum. At
the top it reads: 1 + 1 = 10, which is 0 in the column and a carry of 1 to the next column. Below
the rule a worked sum shows the carry moving across the columns. 01101011 + 00010101 = 10000000

**catch tray**

A shallow tin catch tray sits under the lamp, dented where the drops have struck it. Damp rings mark
where the carried ones have landed.

**bench**

The bench holds the surveyor's worked sheets and his addition sheet, with a chalk stub resting in a
groove at one end.

**sleeve**

The surveyor's sleeve is cuffed and marked with tally chalk at the cuff, which is frayed and holds a
faint handprint.

**carry surveyor**

The carry surveyor stands by the tally rod on the counting deck, chalk in hand.

**carry surveyor**

**Action** (How do denary, binary and hexadecimal differ?)

`choose "(How do denary, binary and hexadecimal differ?)"`

**Reply**

He runs a thumb along the tally rod and taps it twice. 'Easy. Denary is base 10 with digits 0 to 9.
Binary is base 2 with only 0 and 1. Hexadecimal is base 16 with 0 to 9 and A to F. Three systems for
one count, and I've read all three since breakfast.'

**carry surveyor**

**Action** (How do I change denary to binary and back?)

`choose "(How do I change denary to binary and back?)"`

**Reply**

He chalks eight place values along the tally rod, 128, 64, 32, 16, 8, 4, 2, 1, and the chalk squeaks
on the last one. 'To turn denary into binary, set 1 beneath each value your number uses and 0
beneath the rest. To turn binary back into denary, add the place values beneath each 1. Take 37. It
uses 32, 4 and 1, so the byte reads 00100101, and 32 + 4 + 1 makes 37.'

**carry surveyor**

**Action** (How do binary and hexadecimal connect?)

`choose "(How do binary and hexadecimal connect?)"`

**Reply**

He wipes the rod clean with his sleeve and chalks two groups of four beside the last row. 'Each
hexadecimal digit is four bits, a nibble, and A to F stand for 10 to 15, so B is 11. Split a byte
into two nibbles to read it in hexadecimal, or join two nibbles to make a byte. 10100101 splits as
1010 0101, which is A5, and 9D joins 1001 and 1101 into 10011101.'

**carry surveyor**

**Action** (How do I change denary to hexadecimal and back?)

`choose "(How do I change denary to hexadecimal and back?)"`

**Reply**

He leans both hands on the tally rod and looks along the chalk row. 'Denary to hexadecimal goes
through binary. Make the byte on the grid, split it into two nibbles, then convert each nibble. 213
makes 11010101, which splits as 1101 0101, and that is D5. The way back reverses it. Convert each
digit to four bits, join the nibbles, then add the place values beneath each 1. 9B becomes 1001
1011, then 10011011, and 128 + 16 + 8 + 2 + 1 makes 155.'

**carry surveyor**

**Action** (What are the binary addition rules?)

`choose "(What are the binary addition rules?)"`

**Reply**

He taps the ruled columns on the addition sheet. 'Easy. Zero plus zero gives 0. Zero plus one gives
1, and one plus zero gives 1. One plus one gives 10 in binary, so write 0 and carry 1. One plus one
plus one gives 11 in binary, so write 1 and carry 1. Add each carry to the next column. Now we can
work a sum.'

**carry surveyor**

**Action** (Can we work a binary sum together?)

`choose "(Can we work a binary sum together?)"`

**Reply**

He chalks 00001011 above 00000011 on a fresh row. 'Easy. Work this sum with me from the right. The
units column gives 0 and a carry. The 2s column has 1 + 1 + 1, so it gives 1 and another carry. The
4s column gives 1, and the 8s column gives 1. The remaining columns give 0. The pattern is 00001110,
which is 14. Next we can look at shifts.'

**carry surveyor**

**Action** (What do arithmetic shifts do?)

`choose "(What do arithmetic shifts do?)"`

**Reply**

He slides the rod marker one groove left, then one groove right. 'A left shift moves every bit one
place left and multiplies by 2 for each place. A right shift moves every bit one place right and
divides by 2 for each place. Places, nothing more, and the count follows them.'

**carry surveyor**

**Action** (Can you show me a shift on a number?)

`choose "(Can you show me a shift on a number?)"`

**Reply**

He chalks 00001011 on a fresh row. 'Easy. I'll show you a left shift on 11. Move every bit one place
left and fill the rightmost place with 0. The pattern becomes 00010110, so the denary value doubles
from 11 to 22. Next we can look at what happens when the bits run out.'

**carry surveyor**

**Action** (What are overflow and underflow?)

`choose "(What are overflow and underflow?)"`

**Reply**

He holds the rod marker at the last groove and lets it rest there. 'Overflow leaves a number too
large to hold accurately in its bits. Underflow leaves it too small to hold accurately. The bits run
out at both ends, and no amount of chalk extends them.'

**carry surveyor**

**Action** (Can you talk through the counting with me?)

`choose "(Can you talk through the counting with me?)"`

**Reply variant 1 of 9 · rotating**

He sets the chalk down and nods at the rod. 'Denary is base 10 with digits 0 to 9, binary is base 2
with 0 and 1, and hexadecimal is base 16 with 0 to 9 and A to F. Say which system a number is
written in before you convert it.'

**Reply variant 2 of 9 · rotating**

He taps the eight chalked values in order. 'The grid runs 128, 64, 32, 16, 8, 4, 2, 1. Set 1 beneath
each value used and 0 beneath the rest, and add the values beneath each 1 to come back. Try 37 again
and tell me the byte.'

**Reply variant 3 of 9 · rotating**

He draws a chalk line between the fourth and fifth bits. 'Four bits make a nibble, and one
hexadecimal digit is one nibble, with A to F standing for 10 to 15. Tell me what 10100101 splits
into, and what 9D joins up to make.'

**Reply variant 4 of 9 · rotating**

He points at the grid, then at the nibble split. 'Denary to hexadecimal goes through the grid and
then the two nibbles, and hexadecimal to denary walks back through the nibbles and the grid. Talk me
through 213 as D5, and 9B back to 155.'

**Reply variant 5 of 9 · rotating**

He sets the chalk stub down beside the addition sheet and folds his arms. 'Talk me through a column
that makes 2 and one that makes 3. What goes in the column, and where does any carry go?'

**Reply variant 6 of 9 · rotating**

He wipes a clear space beside the tray and writes 00001011 + 00000011 across it. 'What eight-bit
answer belongs at the end of that line, and what denary number is it?'

**Reply variant 7 of 9 · rotating**

He slides the marker left, then right. 'Left multiplies by 2 for each place, and right divides by 2
for each place. Tell me which way the marker moves when a number doubles.'

**Reply variant 8 of 9 · rotating**

He sets 00001011 on a fresh line and draws an arrow beside it pointing left. 'Send every bit one
place that way. What eight-bit value and denary total do you get?'

**Reply variant 9 of 9 · rotating**

He rests his hand on the end groove. 'Overflow is too large to hold accurately in the bits, and
underflow is too small. Tell me which end of the rod each one falls off.'

**carry surveyor**

**Action** (Will you check my number patterns?)

`choose "(Will you check my number patterns?)"`

**Reply variant 1 of 2 · rotating**

He clears the rod and sets out a fresh chalk row. 'Easy. Read these patterns for me.'

**Reply variant 2 of 2 · rotating**

He taps the chalk row. 'Say what each pattern means. Another row is ready.'

**Question 1 of 9**

The surveyor chalks the eight place values along the rod, 128, 64, 32, 16, 8, 4, 2, 1, his chalk
squeaking on the last. Which eight-bit pattern does denary 37 make on that grid?

1. 00101001
2. 00100110
3. 00100101
4. 00100100

**Explanation**

The surveyor points to the chalk row, and a drop rings the tray below. On the grid, 37 uses 32, 4
and 1, so a 1 sits beneath each of those values and a 0 beneath the rest, giving the eight-bit
pattern 00100101. The grid sum is 32 + 4 + 1 = 37. The pattern 00101001 gives 32 + 8 + 1 = 41
because the 1 sits under 8 instead of 4. The pattern 00100110 places the 1 under 2 instead of 1,
giving 32 + 4 + 2 = 38. The pattern 00100100 misses the units place altogether, giving 32 + 4 = 36.

**Question 2 of 9**

The surveyor chalks 10100101 on a fresh row and draws his thumbnail between the fourth and fifth
bits. Which hexadecimal value does the byte give?

1. 5A
2. A5
3. AA
4. 55

**Explanation**

The surveyor taps each nibble in turn, and the chalk dust lifts. Splitting the byte gives the
nibbles 1010 and 0101. 1010 is 10, written A, and 0101 is 5, so the byte reads A5. The value 5A
reverses the two nibbles. AA reads both nibbles as 1010, and 55 reads both as 0101.

**Question 3 of 9**

The surveyor taps the addition sheet on the bench, its columns ruled for a binary sum. What does 1
plus 1 give in binary addition?

1. 10 in the column, carry 0 to the next
2. 1 in the column, carry 0 to the next
3. 1 in the column, carry 1 to the next
4. 0 in the column, carry 1 to the next

**Explanation**

The surveyor points to the addition sheet, and a fresh drop rings the tin tray. The sheet reads 1
plus 1 is 10. That means 0 in the column and a carry of 1 into the next one. Writing 10 inside one
column misses the carry. Putting 1 there with no carry drops it. Putting 1 there with a carry uses
the rule for three ones instead.

**Question 4 of 9**

The surveyor moves every bit in a binary pattern one place to the right. The pattern keeps its
width, but a 1 bit shifted out is worth less than the smallest place the pattern can hold. The tray
gives a soft tick. Which idea fits?

1. underflow
2. overflow
3. carry
4. rounding

**Explanation**

A right shift moves every bit one place to the right, and the pattern keeps its width. A 1 bit
shifted out is worth less than the smallest place the pattern can hold, and that is underflow.
Overflow is the top end, where a value will not fit above the highest place. A carry moves a 1 into
the next column during addition, which a right shift does not do. Rounding adjusts a value to a
nearby place. Neither of those names the below-range condition here.

**Question 5 of 9**

The surveyor works denary 213 on the eight-bit grid, chalk squeaking along the rod, then splits the
byte into two nibbles on a fresh row. Which hexadecimal value does he read?

1. 5D
2. D5
3. C5
4. D4

**Explanation**

The surveyor points to the grid, then to the split nibbles. On the grid, 213 uses 128, 64, 16, 4 and
1, so the byte is 11010101, and 128 + 64 + 16 + 4 + 1 = 213. Split into two nibbles, the byte reads
1101 0101. 1101 is 13, written D, and 0101 is 5, so the value is D5. The value 5D reverses the
nibbles, giving 93. C5 reads the high nibble 1101 as C, which is 12, giving 197. D4 drops the units
bit, reading 11010100, giving 212.

**Question 6 of 9**

The surveyor chalks 9B on a fresh row, the chalk squeaking under his thumbnail. What denary value
does the pattern stand for?

1. 99
2. 144
3. 145
4. 155

**Explanation**

The surveyor taps each digit, then the joined byte. 9 is 1001, and B is 11, which is 1011, so 9B
joins as 1001 1011, the byte 10011011. On the grid, the 1 bits sit beneath 128, 16, 8, 2 and 1, and
128 + 16 + 8 + 2 + 1 = 155. Reading the digits as denary gives 99. Dropping B leaves the low nibble
as 0000, giving 10010000, which is 144. Taking B as 1 gives the low nibble 0001, so the byte is
10010001, which is 145.

**Question 7 of 9**

The surveyor chalks 9D on a fresh row, and the chalk squeaks on the D. What is 9D in binary?

1. 1001 1101
2. 1001 1100
3. 1101 1001
4. 1001 1110

**Explanation**

The surveyor taps each digit in turn. Each hexadecimal digit is four bits, so 9 is 1001 and D is 13,
which is 1101. Joined into a byte, the nibbles read 1001 1101. The pattern 1001 1100 misreads D as
C, which is 12. The pattern 1101 1001 reverses the two nibbles. The pattern 1001 1110 misreads D as
E, which is 14.

**Question 8 of 9**

The surveyor chalks 00010101 and 00000111 on a fresh row. He taps the carry columns and waits for
you to work the sum. Which eight-bit pattern should he chalk as the result?

1. 00011000
2. 00011110
3. 00011100
4. 00010100

**Explanation**

The surveyor checks the columns from the right. In the units column, 1 + 1 gives 0 and a carry. The
2s column has 0 + 1 + 1, giving 0 and another carry. The 4s column has 1 + 1 + 1, giving 1 and
another carry. The 8s column has only the incoming carry, so it gives 1. The 16s column has 1 + 0
and gives 1. The remaining columns have 0 + 0 and give 0. The result is 00011100, which is 16 + 8 +
4 = 28. The pattern 00011000 is 24 and writes 0 instead of 1 in the 4s column while still carrying.
The pattern 00011110 is 30 and sends the first carry past the 2s column into the 4s column. The
pattern 00010100 is 20 and writes 1 in the 4s column but drops the carry that should reach the 8s
column.

**Question 9 of 9**

The surveyor chalks 00100101 on a fresh row and moves every bit one place left. The row keeps eight
bits, and the leftmost bit is 0. Which pattern and denary value does the shift produce?

1. 00010010, 18
2. 00100111, 39
3. 01001010, 74
4. 01001011, 75

**Explanation**

Moving every bit one place left turns 00100101 into 01001010. The rightmost place fills with 0. On
the place value grid, 01001010 is 64 + 8 + 2 = 74, so the left shift doubles 37 to 74. The pattern
00010010 with 18 comes from moving right instead of left. The pattern 00100111 with 39 adds 2
instead of doubling the value. The pattern 01001011 with 75 leaves a 1 in the rightmost place
instead of filling it with 0.

**If passed**

The surveyor marks your answers and steps back. Easy. It is just a carry. The tally rod keeps its
marks, and the lamp settles when its carry is cleared.

**If failed**

The surveyor shakes his head at the wrong pattern on his chalk row. Easy, he says. It is just a
carry. The tally rod keeps its marks. Work the pattern again.

**carry surveyor**

**Action** (Why does the lamp keep dripping?)

`choose "(Why does the lamp keep dripping?)"`

**Reply**

He sets a finger on the catch tray under the lamp, and the tin is warm under his touch. 'Your tally
dropped its carry on the stairs, so your number arrived smaller than it left. The lamp drips that
carry because its valve is stuck, and the carried one belongs in the next column, not in the tray.'

**carry surveyor**

**Action** (What do the marks on the tally rod mean?)

`choose "(What do the marks on the tally rod mean?)"`

**Reply variant 1 of 2 · rotating**

He sets a thumb on the tally rod and rocks the marker in its groove. 'It is just a carry. The marks
are place values, each twice the one before, and a carried one is added to the next column.'

**Reply variant 2 of 2 · rotating**

He steadies the dripping lamp. 'Prove the carry on the rod first. Guessing never proved a sum in
this room.'

`use tally rod`

The marker slides one groove along the rod. A carry worked at this end would spill past the tray,
and the surveyor steadies the rod without a word.

The lamp hangs still above the dry catch tray, its valve closed. A carried one is the extra one that
moves into the next column. The tray's rim is worn bright, and no drop rings the tin. The deck
smells of cool oil and chalk. The bench wood is warm under his hand, and chalk dust hangs in the
air. The tray's damp rings are fading. A thin draught moves the chalk dust across the deck. The
carry surveyor stands at the bench beside the tally rod, chalk in hand, each mark twice the one
before. On the bench, the surveyor's worked sheets lie beside his addition sheet.

The surveyor says, 'It is just a carry,' and the dry tray does not answer. The marker now sits moved
one groove along the rod. The tray rim stands clear. The east arch from the hall stands open, and
the way south returns to the hall.

**Hint 1**

Before you judge an option, name the system each pattern is written in. Each hexadecimal digit is
four bits, two nibbles join into a byte, and a binary pattern reads on the place value grid.

**Hint 2**

Read the pattern in the current question on the place value grid. For a binary sum, apply the column
addition rules you learned and add each carry to the next column. For a shift, check which way the
bits move before you choose.

Arriving state: The Counting Deck. Room text 1 of 2.

The lamp hangs still above the dry catch tray, its valve closed. A carried one is the extra one that
moves into the next column. The tray's rim is worn bright, and no drop rings the tin. The deck
smells of cool oil and chalk. The bench wood is warm under his hand, and chalk dust hangs in the
air. The tray's damp rings are fading. A thin draught moves the chalk dust across the deck. The
carry surveyor stands at the bench beside the tally rod, chalk in hand, each mark twice the one
before. On the bench, the surveyor's worked sheets lie beside his addition sheet.

The surveyor says, 'It is just a carry,' and the dry tray does not answer. The marker now sits moved
one groove along the rod. The tray rim stands clear. The east arch from the hall stands open, and
the way south returns to the hall.

**carry lamp**

**Description**

A lamp fixed above a shallow catch tray, its valve worn stuck and its brass hood soot blackened.
Damp rings mark where carried ones have fallen, and a folded strip of paper tape props the valve
without stopping it.

**Refusal**

The carry lamp is wired into the tray above the catch tray. Its valve drips until the carry is
proved.

**tally rod**

**Description**

A brass rod clipped to the bench, warm where the surveyor's thumb has rested, its fine marks setting
out place values, each twice the one before and worn bright in the grooves. A card wired to it reads
The rod marks are place values, each twice the one before. In binary addition, a carried one is
added to the next column.

**Refusal**

The tally rod is clipped to the bench. Its marks are the surveyor's record.

**Use text (success)**

The marker rests one groove along the rod, and the tray rim stands clear. The move is made.

**Use text (blocked)**

The rod is for the carry lamp on the deck. Use the tally rod on the carry lamp here.

**carry surveyor**

The carry surveyor stands by the tally rod on the counting deck, chalk in hand.

**carry surveyor**

**Action** (Why does the lamp keep dripping?)

`choose "(Why does the lamp keep dripping?)"`

**Reply**

He sets a finger on the catch tray under the lamp, and the tin is warm under his touch. 'Your tally
dropped its carry on the stairs, so your number arrived smaller than it left. The lamp drips that
carry because its valve is stuck, and the carried one belongs in the next column, not in the tray.'

**carry surveyor**

**Action** (What do the marks on the tally rod mean?)

`choose "(What do the marks on the tally rod mean?)"`

**Reply variant 1 of 2 · rotating**

He sets a thumb on the tally rod and rocks the marker in its groove. 'It is just a carry. The marks
are place values, each twice the one before, and a carried one is added to the next column.'

**Reply variant 2 of 2 · rotating**

He steadies the dripping lamp. 'Prove the carry on the rod first. Guessing never proved a sum in
this room.'

**carry surveyor**

**Action** (Has the lamp stopped dripping?)

`choose "(Has the lamp stopped dripping?)"`

**Reply**

The lamp drips no more, and he claps his tally rod once. Chalk dust lifts from his sleeve. 'There it
is. The sum balances and the lamp has stopped dripping. It is just a carry.'

`use tally rod on carry lamp`

You lay the rod against the lamp valve and prove the carry. The dripping stops, and the surveyor
marks the last place.

The dripping stops above the tray. It is just a carry. The tally balances on the deck.

The marker sits moved along the rod. The surveyor steadies it as the tray warns that a bigger result
would spill.

**Hint 1**

The surveyor crouches by the bench with the tally rod, and the lamp drips into its tray, each drop
ringing the tin. Watch where the carried ones land. The card wired to the rod says what a carry does
next.

**Hint 2**

A carried one does not vanish. It moves into the next column, so the columns are worked from the
right. Settle each carry before you move left.

**Hint 3**

The counting deck, the lamp and the rod all work one column at a time. A carried one belongs to the
next place, not the tray, and the rod card says which place that is. When the tray and the rod
agree, the deck's count is ready for the surveyor.

**Hint 1**

The surveyor's rod carries a marker, and the tray sits under the lamp with its rim standing a finger
higher than the rest. Look at the grooves the marker can take. Each groove is a larger place than
the one before.

**Hint 2**

On the counting deck, moving the marker one groove changes the value by place, not by one. The tray
gives a dry tick when the bits outgrow the places they have. With that warning in mind, let the tray
speak before you trust the new place.

Arriving state: The Mark Racks. Room text: default.

The racks hold a shallow tray of tiles, their felt thin at the corners. The air smells of ink and
dry dust. The racks run from the type side to the frame side, their wood worn pale where hands pull
out the trays. The stamp pad lies open in its dented tin at the tray edge, and a chipped glyph tile
sits in the felt beside a spare tile. The capacity rule rests on the shelf above, and the ASCII
sheet is pinned flat at the type end of the tray. The registrar's ruler taps the tray edge, and the
frame glass catches the light. At the type side the character registrar lines tiles up with a neat
little ruler and says, 'Lovely. Every mark gets a number before it can travel.' At the frame side
the mosaic framer kneels by a mosaic frame leaning against the wall, wiping its glass and
apologising to it under her breath. She says a vector outline scales, while a raster grid holds its
pixels, and a coarse grid stays coarse however carefully it is framed. The way west returns to the
hall.

**stamp pad**

**Description**

A square ink pad in a dented tin, its felt dark with use and its lid lying beside it. It presses
cleanly even on a chipped and dusty corner.

**glyph tile**

**Description**

A small tile bearing one character cut deep enough to catch a fingernail, one corner chipped and
filmed with grey dust. A line printed along its edge reads A tile has a chipped corner covered in
grey dust.

**Use text (success)**

The tile's character faces up, with grey dust in the chipped corner.

**Use text (blocked)**

The mark has no number yet. The registrar at the type rack gives every mark its number before it can
travel.

**ASCII sheet**

**Description**

An ASCII sheet pinned flat in the tray beside the type rack, its paper soft at the pin holes. It
names ASCII and Unicode, and no mark on it is ticked or crossed out.

**Refusal**

The ASCII sheet is pinned flat in the tray. It stays where the pin holds it.

**spare tile**

**Description**

A spare tile bearing ŵ cut clean into the face, cool from the tray, with no set name written on it.

**Use text (success)**

The spare tile turns in your fingers, its ŵ face bare of any set name.

**tray**

Shallow trays line the racks and hold tiles, their felt lining gone thin at the corners.

**racks**

The racks hold shallow trays of tiles between the type side and the frame side, the wood worn pale
where hands pull them out.

**character registrar**

The character registrar stands at the type side of the mark racks, her ruler at rest beside the
trays.

**character registrar**

**Action** (What number stands for a character?)

`choose "(What number stands for a character?)"`

**Reply variant 1 of 2 · sequence**

She files a tile into its slot with a neat click, her ruler resting across her knee. 'Lovely. Each
character is stored as a number code in binary, so the machine carries a pattern instead of a letter
shape. A standardised character set gives the same agreed number for the same character on different
devices, and a code means something only inside its own set, which is why your name reached this
storey in the wrong set of marks. ASCII is one named set, with the full name American Standard Code
for Information Interchange, and Unicode is another named set.'

**Reply variant 2 of 2 · sequence**

She straightens the already straight row until the tile corners click together. 'Lovely. One tile
holds one character, and a run of tiles makes a string. Every letter needs its number before it can
travel.'

**Question 1 of 4**

The registrar points to the ASCII sheet pinned beside the spare tile, its pin holes soft with age.
Which two standardised character sets does it name?

1. binary and denary
2. integer and real
3. ASCII and Unicode
4. Boolean and string

**Explanation**

The registrar points to the sheet, and the paper shifts under the pin. It names Unicode and American
Standard Code for Information Interchange, known as ASCII. These are standardised character sets for
storing characters. Integer and real are data types, not character sets. Boolean and string are data
types too. Binary and denary are counting systems.

**Question 2 of 4**

The registrar copies one tile mark for two machines that use different named sets from the sheet,
the two tiles clicking together under her ruler. The same mark can stand under a different number
code in each set. What must travel with each code?

1. nothing, because a number code reads the same mark in every set
2. the name of its set, because a code means its mark only in that set
3. a denary count, because everyday counting settles every character
4. the letter shape, because the machine stores shapes instead of codes

**Explanation**

The registrar taps the sheet with her ruler. Characters are stored as number codes in binary, and a
code means its character only inside its own set. The same mark can therefore stand under a
different code in another set. The sheet names ASCII and Unicode and ticks no mark either way.

**Question 3 of 4**

The registrar says the mark must read the same on every machine, her ruler flat along the row. What
does the tile rely on?

1. the shape of each letter stored as a small picture
2. one code meaning the same in every character set
3. ASCII and Unicode being the same set under two names
4. a standardised character set used to store characters

**Explanation**

Characters rely on a standardised character set, so the same agreed number stands for the same
character across machines. The shape is not stored as a picture. A code means a character only
inside its own set, so one code does not mean the same everywhere. ASCII and Unicode are two named
sets, not two names for one set.

**Question 4 of 4**

The registrar holds up a single tile marked A. Which data type is it?

1. Boolean: true or false, used in logical comparisons and conditions such as if statements
2. character: one mark, such as a single digit, one letter or one symbol
3. string: a run of characters, one after another, such as a word
4. integer: a whole number, positive or negative, with no fractional part

**Explanation**

The tile carries one character, A. A character is one mark, such as a single digit, one letter or
one symbol. A string is a run of characters. An integer is a whole number. A Boolean is true or
false, used in logical comparisons and conditions such as if statements.

**If passed**

The registrar straightens the stack of glyph tiles. Lovely. Every mark has its number, and the ASCII
sheet pinned beside the spare tile is still there for another look.

**If failed**

The registrar puts each glyph tile back in its place, one by one. Lovely. The ASCII sheet pinned
beside the spare tile is exactly as you left it, and it names the two sets if you want to check.

**character registrar**

**Action** (What is wrong with the glyph tile?)

`choose "(What is wrong with the glyph tile?)"`

**Reply**

She holds a tile at the light and turns the chipped corner towards you, leaving a clean print in the
grey dust. 'One corner is chipped, and grey dust clings to it. The stamp pad beside the ruler covers
dust like that, and the tile waits for its stamp. Use the pad only where I show you. A bare press or
a press on the wrong tile sheds grey dust and costs one life. I will not file a rough corner.'

**character registrar**

**Action** (Where do I prove a glyph tile's number?)

`choose "(Where do I prove a glyph tile's number?)"`

**Reply**

She squares her ruler against a tile, and the brass edge catches the light. 'Lovely. Take the glyph
tile to the counting deck and use the glyph tile on the tally rod on the counting deck. Its
character number stands there as a binary pattern, and the code means the character only inside its
own set. The record likes a clean journey.'

**character registrar**

**Action** (What number does a mark get?)

`choose "(What number does a mark get?)"`

**Reply variant 1 of 2 · rotating**

She sets a finger on a tile in its slot, and the neat row does not shift. 'Lovely. Every mark gets
the number the agreed set gives it, and I file it tidy.'

**Reply variant 2 of 2 · rotating**

She glances at the framer. 'Her frame wants neat tiles. My numbers want neat rows. Order is
kindness.'

`use stamp pad on glyph tile`

You press the pad to the chipped corner. The stamp covers the dust, and the tile holds still for
filing.

**Hazard**

Your bare or wrong-target press sheds grey dust from the stamp pad, just as the registrar warned. A
grey flake lands on her neat row, and her ruler stops halfway down the line. She covers the tile
with a palm and says nothing at all. You are back in the relay hall, with the dust still on your
fingers.

`use spare tile on mosaic frame`

The frame will not take the spare. Its face carries no number and no set name, so there is nothing
to set.

**Hint 1**

The registrar lines tiles up at the rack, and her ruler taps the tray edge. The glyph tile's corner
is filmed with grey dust, and the ruler has not numbered it yet. Look at the tile and the
registrar's words together.

**Hint 2**

The stamp settles the dust, and the number is tied where the tally rod lies. The stamp pad's felt is
dark and soft. The corner can be pressed clean here in the racks before the tile travels.

**Hint 3**

The number is tied beside the rod marks on the counting deck, where the grooves are worn bright and
the tile's character stands as a binary pattern. The registrar's number travels with the mark.

**Hint 4**

Back in the racks, the stamped and numbered tile is ready to be filed. The registrar checks the
corner and the code together, her row already straight, and the file takes the tile whole. Stamp,
tie, file, and never the other way round.

Arriving state: The Counting Deck. Room text 1 of 2.

The lamp hangs still above the dry catch tray, its valve closed. A carried one is the extra one that
moves into the next column. The tray's rim is worn bright, and no drop rings the tin. The deck
smells of cool oil and chalk. The bench wood is warm under his hand, and chalk dust hangs in the
air. The tray's damp rings are fading. A thin draught moves the chalk dust across the deck. The
carry surveyor stands at the bench beside the tally rod, chalk in hand, each mark twice the one
before. On the bench, the surveyor's worked sheets lie beside his addition sheet.

The surveyor says, 'It is just a carry,' and the dry tray does not answer. The marker now sits moved
one groove along the rod. The tray rim stands clear. The east arch from the hall stands open, and
the way south returns to the hall.

**glyph tile**

**Description**

A small tile bearing one character cut deep enough to catch a fingernail. Its corner is inked and
clean, with no grey dust.

**Use text (success)**

The tile's mark is clean and its corner inked.

**Use text (blocked)**

The number is still loose. The tally rod on the counting deck is where the mark's number is tied,
and the frame will not hold it before that.

**tally rod**

**Description**

A brass rod clipped to the bench, warm where the surveyor's thumb has rested, its fine marks setting
out place values, each twice the one before and worn bright in the grooves. A card wired to it reads
The rod marks are place values, each twice the one before. In binary addition, a carried one is
added to the next column.

**Refusal**

The tally rod is clipped to the bench. Its marks are the surveyor's record.

**Use text (success)**

The marker rests one groove along the rod, and the tray rim stands clear. The move is made.

**Use text (blocked)**

The rod is for the carry lamp on the deck. Use the tally rod on the carry lamp here.

`use glyph tile on tally rod`

You lay the tile beside the rod marks. Its character stands as a binary pattern, groove matching
groove.

The tile's mark stands beside the rod's places, and the number holds. In the racks, the registrar's
file waits for it whole.

Arriving state: The Mark Racks. Room text: default.

The racks hold a shallow tray of tiles, their felt thin at the corners. The air smells of ink and
dry dust. The racks run from the type side to the frame side, their wood worn pale where hands pull
out the trays. The stamp pad lies open in its dented tin at the tray edge, and a chipped glyph tile
sits in the felt beside a spare tile. The capacity rule rests on the shelf above, and the ASCII
sheet is pinned flat at the type end of the tray. The registrar's ruler taps the tray edge, and the
frame glass catches the light. At the type side the character registrar lines tiles up with a neat
little ruler and says, 'Lovely. Every mark gets a number before it can travel.' At the frame side
the mosaic framer kneels by a mosaic frame leaning against the wall, wiping its glass and
apologising to it under her breath. She says a vector outline scales, while a raster grid holds its
pixels, and a coarse grid stays coarse however carefully it is framed. The way west returns to the
hall.

**mosaic framer**

The mosaic framer stands by the mosaic frame in the mark racks, her cloth folded in one hand.

**mosaic framer**

**Action** (How are vector and raster images stored?)

`choose "(How are vector and raster images stored?)"`

**Reply**

She breathes on the frame and polishes the glass with her sleeve until it fogs and clears. 'Forgive
the frame. A vector image is stored with mathematics for its lines and curves, and it scales up
without apparent quality loss. A raster image keeps a colour value as binary in each pixel, and its
grid shows as the picture grows.'

**mosaic framer**

**Action** (What does resolution count?)

`choose "(What does resolution count?)"`

**Reply**

She sets her ruler across the glass and reads the marks at both edges. 'Resolution counts the pixels
across and the pixels down. A higher resolution gives more detail, and a larger file to carry it.'

**mosaic framer**

**Action** (How do colour depth and bit depth differ?)

`choose "(How do colour depth and bit depth differ?)"`

**Reply**

She holds a colour tile up to the light and turns it once. 'Colour depth is the bits per channel.
Bit depth is the bits for the whole pixel. Red, green and blue at 8 bits each give 24 bits per
pixel, and more bits give more colours, finer colour and a larger file.'

**mosaic framer**

**Action** (How do I work out image storage?)

`choose "(How do I work out image storage?)"`

**Reply**

She lays her ruler flat and taps each mark in turn. 'Multiply the pixels by the bits per pixel,
divide by 8 for bytes, and divide by 1024 for kilobytes, since one kilobyte is 1024 bytes. A picture
1920 by 1080 at 24 bits per pixel has 2,073,600 pixels, which makes 49,766,400 bits, then 6,220,800
bytes, then 6,075 KB.'

**mosaic framer**

**Action** (Can we look at the picture again?)

`choose "(Can we look at the picture again?)"`

**Reply variant 1 of 4 · rotating**

She traces a curve in the air, then taps the pixel grid. 'Forgive the frame. A vector stores
mathematics for lines and curves and scales without apparent quality loss, and a raster stores a
binary colour value in each pixel, with its grid showing as it grows. Tell me what each one keeps,
and how each one scales.'

**Reply variant 2 of 4 · rotating**

She measures the glass with her ruler again. 'Resolution counts the pixels across and down, and a
higher count means more detail and a larger file. Tell me what happens to the file when the pixel
count rises.'

**Reply variant 3 of 4 · rotating**

She holds up the colour tile once more. 'Colour depth is bits per channel, and bit depth is bits for
the whole pixel, so red, green and blue at 8 bits each make 24 bits per pixel. Tell me which of the
two counts the channels.'

**Reply variant 4 of 4 · rotating**

She taps the ruler marks in order. 'Pixels times bits per pixel, then divide by 8 for bytes and by
1024 for kilobytes. Talk me through the 1920 by 1080 picture and its 6,075 KB.'

**mosaic framer**

**Action** (Can we check the picture's storage and scaling together?)

`choose "(Can we check the picture's storage and scaling together?)"`

**Reply variant 1 of 2 · rotating**

She traces a curve, then points to the pixel grid. 'Forgive the frame. Show me what each picture
keeps and how it scales.'

**Reply variant 2 of 2 · rotating**

She rests her ruler across the glass. 'Another attempt. Say what the picture keeps before you
answer.'

**Question 1 of 5**

The framer traces a smooth curve on the glass, and the glass fogs under her finger. How is that
curve stored?

1. as a grid of pixels with colour values
2. as samples taken at time intervals
3. using mathematics, such as lines and curves
4. as a sequence of characters

**Explanation**

The framer traces the curve again, and it stays smooth under her finger. A vector uses mathematics
to represent lines and curves, which is why the curve stays smooth. A pixel grid with colour values
is the raster mosaic. Measurements at time intervals belong to sound. A sequence of characters is a
string storing text.

**Question 2 of 5**

The framer says colour depth is measured in bits per channel and an RGB image has a colour depth of
8 bits, counting the channels on her fingers. What does that mean?

1. 8 bits each for red, green and blue
2. 24 bits each for red, green and blue
3. 8 bits for the whole pixel, shared by the channels
4. 1 bit each for red, green and blue

**Explanation**

Colour depth is measured in bits per channel, and the framer holds up three fingers for red, green
and blue. So 8 bit RGB gives eight bits each to red, green and blue, and 8 + 8 + 8 = 24 bits per
pixel across the whole pixel. The 24 bits each option adds the channels into each channel. The
whole-pixel option treats one shared 8 bit total as the depth for all channels, and 1 bit each is
far too shallow.

**Question 3 of 5**

The framer enlarges the curve while the pixel grid beside it grows blocky, and the frame creaks
under her hand. Which statement explains the difference?

1. the raster scales without apparent quality loss
2. the vector scales without apparent quality loss
3. the pixel grid holds no colour values
4. the vector stores one colour per pixel

**Explanation**

The framer watches the curve hold as it grows. A vector can be scaled up without loss of apparent
quality. A raster stores a colour value in each pixel, so its grid shows as it grows. Higher
resolution raises quality and file size, but it does not make a pixel grid scale cleanly. A vector
does not store one colour per pixel.

**Question 4 of 5**

The framer measures an image of 1920 by 1080 pixels with an RGB depth of eight bits per channel, at
24 bits per pixel, her ruler warm from the glass. How many bits does the whole image store?

1. 16,588,800
2. 6,220,800
3. 49,766,400
4. 2,073,600

**Explanation**

The framer sets the ruler along the frame. Resolution gives 2,073,600 pixels. At 24 bits per pixel,
the total is 49,766,400 bits. The figure 16,588,800 uses only the eight bit channel depth. The
figure 6,220,800 is the byte total after dividing by eight. The figure 2,073,600 is the pixel count
on its own.

**Question 5 of 5**

The framer carries the measured image forward, the sheet bending under her thumb. Storage stands at
49,766,400 bits, which is 6,220,800 bytes. How many kilobytes is that?

1. 49,766,400 KB
2. 6,220,800 KB
3. 6,075 KB
4. 777,600 KB

**Explanation**

The framer divides the byte total by 1024, because one kilobyte is 1024 bytes. The result is 6,075
KB. Stopping at the bit total or at the byte total skips that last division. Dividing the bytes by 8
again treats bytes as if they were bits.

**If passed**

The framer wipes the glass and apologises to the frame. Forgive the frame. The curve held its shape,
the pixels kept their places, and the mosaic frame leans against the wall.

**If failed**

The framer sets the ruler down carefully and apologises to the glass. Forgive the frame. The mosaic
is where you left it.

**mosaic framer**

**Action** (What does the frame need first?)

`choose "(What does the frame need first?)"`

**Reply**

She opens the frame catch, and the hinge gives a dry click. 'Forgive the frame. The frame needs a
tile that has been stamped and numbered. Use the glyph tile on the mosaic frame in the mark racks. A
dusty tile will not fit.'

**mosaic framer**

**Action** (What do you trust in a tile?)

`choose "(What do you trust in a tile?)"`

**Reply variant 1 of 2 · rotating**

She dusts the frame lower rail, and the cloth comes away grey. 'Forgive the frame. A stamped tile
sits surer in my frame than a dusty one.'

**Reply variant 2 of 2 · rotating**

She regards the registrar's row with respect, her head tilted to check the line. 'I trust a grid I
can count. A grid I can count tells me where every colour sits.'

**Hint 1**

Start with pixels and channels. Colour depth counts the bits in each channel, not the whole pixel.

**Hint 2**

Work the pixel total from the resolution, then bits to bytes and bytes to kilobytes, and keep each
step in its own units. The frame in the racks keeps the same chain.

Arriving state: The Mark Racks. Room text: default.

The racks hold a shallow tray of tiles, their felt thin at the corners. The air smells of ink and
dry dust. The racks run from the type side to the frame side, their wood worn pale where hands pull
out the trays. The stamp pad lies open in its dented tin at the tray edge, and a chipped glyph tile
sits in the felt beside a spare tile. The capacity rule rests on the shelf above, and the ASCII
sheet is pinned flat at the type end of the tray. The registrar's ruler taps the tray edge, and the
frame glass catches the light. At the type side the character registrar lines tiles up with a neat
little ruler and says, 'Lovely. Every mark gets a number before it can travel.' At the frame side
the mosaic framer kneels by a mosaic frame leaning against the wall, wiping its glass and
apologising to it under her breath. She says a vector outline scales, while a raster grid holds its
pixels, and a coarse grid stays coarse however carefully it is framed. The way west returns to the
hall.

**glyph tile**

**Description**

A small tile bearing one character cut deep enough to catch a fingernail. Its corner is inked and
clean, with no grey dust.

**Use text (success)**

The tile's mark is clean and its corner inked.

**Use text (blocked)**

The frame will not set the mark until the framer's questions have been answered. She waits by the
glass with her ruler.

**mosaic frame**

**Description**

A deep frame propped against the wall, its glass wiped clean by the framer and its lower rail still
dusty where her cloth has not reached. Behind the glass a coarse grid waits for its tiles, each
square no clearer than the bits kept for it. The frame will not take a tile until that tile's code
has been tied on the counting deck.

**Refusal**

The frame is too large to carry. It leans against the wall where the framer set it.

**Use text (success)**

The frame stands steady, its glass bright under the framer's cloth.

**Use text (blocked)**

The chain from the vault is not settled. The auditor's lesson on the ladder comes first.

**character registrar**

The character registrar stands at the type side of the mark racks, her ruler at rest beside the
trays.

**mosaic framer**

The mosaic framer stands by the mosaic frame in the mark racks, her cloth folded in one hand.

**character registrar**

**Action** (Has the stamp pad been used on the glyph tile?)

`choose "(Has the stamp pad been used on the glyph tile?)"`

**Reply**

She dusts her hands on her apron over the stamped tiles, and a little chalk dust hangs in the air.
'Lovely. The tile is stamped and numbered and safe to lift. The framer's frame in the racks files
it. After that is done, every mark is filed and the south arch opens.'

**mosaic framer**

**Action** (What does the frame need first?)

`choose "(What does the frame need first?)"`

**Reply**

She opens the frame catch, and the hinge gives a dry click. 'Forgive the frame. The frame needs a
tile that has been stamped and numbered. Use the glyph tile on the mosaic frame in the mark racks. A
dusty tile will not fit.'

**mosaic framer**

**Action** (What do you trust in a tile?)

`choose "(What do you trust in a tile?)"`

**Reply variant 1 of 2 · rotating**

She dusts the frame lower rail, and the cloth comes away grey. 'Forgive the frame. A stamped tile
sits surer in my frame than a dusty one.'

**Reply variant 2 of 2 · rotating**

She regards the registrar's row with respect, her head tilted to check the line. 'I trust a grid I
can count. A grid I can count tells me where every colour sits.'

**mosaic framer**

**Action** (Is my mosaic framed?)

`choose "(Is my mosaic framed?)"`

**Reply**

She breathes on the last tile and holds the frame steady, and the glass clears around the set tile.
'Forgive the frame. Your picture is whole in its setting at last.'

`use glyph tile on mosaic frame`

You set the stamped tile into the mosaic frame. It settles among the coarse grid squares and holds.

`use mosaic frame`

You read the picture's storage against the ladder chain. Each rung holds 1,024 of the one below,
from the byte upward.

The racks hold a shallow tray of tiles, their felt thin at the corners. The air smells of ink and
dry dust. The shelf wood shows pale where tiles have been lifted. The frame's lower rail is dusted
clean, and its glass catches the room's light. At the type side the character registrar stands with
her ruler at rest, every mark filed in its row. The registrar's row runs straight to the tray edge,
and her ruler lies still. At the frame side the mosaic frame stands set, its glass bright and the
stamped tile held in the completed grid. The frame glass holds a faint handprint near the lower
rail, and the dust there has been wiped away. The trays are tidy, and the shelves are straight. The
room is settled and still, and the way west returns to the hall.

The stamped tile settles into the frame. Forgive the frame. Your picture is whole in its setting at
last.

**Hint 1**

The framer kneels by the leaning frame, wiping its glass until the cloth squeaks. Listen for her
words about pixels and channels. The frame wants a tile that is stamped and numbered.

**Hint 2**

A raster keeps a colour value in every pixel, so the grid is only as clear as the bits kept for each
square. The frame's lower rail is still dusty. The frame wants the tile that already carries both
marks.

**Hint 3**

The mark racks, the framer and the leaning frame all judge a tile by two marks. A raster keeps a
colour value in every pixel, so the glass grid is only as clear as the bits kept for each square.
The tile's marks and the frame's grid must agree before the picture settles.

Arriving state: The Signal Vault. Room text: default.

Labels flake. Shelf labels must be sealed with the capacity rule. The vault sits warmer than the
storeys above, under ladder shelves with peeling labels. The air tastes of dry paper and warm metal.
A sound bench stands on one side with a row of empty slots along its edge, the felt worn smooth. A
capacity ladder leans on the other side, a label at every rung in a small brass clip and the top
labels curling away like dry leaves. A single held tone hums from the bench, so low it is felt in
the teeth.

The wave sampler sits at the bench, barely moving, one hand flat on the metal, and says, 'Noted.'
The capacity auditor walks a pencil along the ladder rungs, stops at a missing label, and says, 'I
already checked. Your file grew on the ladder because each rung was read as a thousand times the
last.' The way north returns to the hall.

**Hazard**

A label lifts at one corner and drifts to the floor. The dry air fills with paper dust. The auditor
stops his pencil above a blank clip and looks at the gap where the label was. Labels flake until the
shelves are sealed, and the capacity rule is the strip that seals them. No life is lost this time.
Fetch the capacity rule from the mark racks and carry it south. With the rule in hand, the vault can
be worked safely. Lay it along the ladder to seal every rung. Come south again without the seal, and
the next entry costs a life. You are back in the relay hall, and the south arch stands open behind
you.

**Hazard**

A label lifts from a shelf and drifts down through the dry air. The shelf beside it looks exactly
the same. Labels on two rungs have flaked away, so nothing on either shelf can be told apart. The
air tastes of dry paper. Bit rot gets in where a label is missing, and this time it follows you out.
You are back in the relay hall, one life lighter. The capacity rule from the mark racks is the strip
that seals every rung. Lay it along the ladder in the vault and the labels will hold.

**wave sampler**

The wave sampler sits at the sound bench in the signal vault, one hand flat on the metal.

**wave sampler**

**Action** (What is a sample rate?)

`choose "(What is a sample rate?)"`

**Reply**

She sets one wedge on the bench, her voice so low it almost joins the held tone. 'Noted. A sample is
one measurement of sound at a point in time. The sample rate counts those samples each second, in Hz
or kHz. More samples each second keep a finer copy, in a larger file.'

**wave sampler**

**Action** (How is bit rate found?)

`choose "(How is bit rate found?)"`

**Reply**

She writes two words on the bench pad and underlines the second. 'Noted. Bit depth is the bits
recorded for each sample, and more bits give finer amplitude detail. Bit rate is the sample rate
multiplied by the bit depth.'

**wave sampler**

**Action** (What do mono and stereo mean?)

`choose "(What do mono and stereo mean?)"`

**Reply**

She taps the bench once with one finger, then twice. 'Noted. Mono has one channel. Stereo has two.'

**wave sampler**

**Action** (How do I work out total sound storage?)

`choose "(How do I work out total sound storage?)"`

**Reply**

She rules one long line under the numbers on her pad. 'Noted. Storage in bits is the sample rate
multiplied by the bit depth, the channels and the duration in seconds. 44,100 times 16 times 2 times
180 makes 254,016,000 bits.'

**wave sampler**

**Action** (Can we go over the sampling again?)

`choose "(Can we go over the sampling again?)"`

**Reply variant 1 of 4 · rotating**

She looks up from her pad. 'Noted. Every second of sound is measured a set number of times, and that
count is the sample rate, in Hz or kHz. Each measurement is one sample. More measurements keep a
finer copy, and the file grows to hold them. Tell me what the rate counts each second.'

**Reply variant 2 of 4 · rotating**

She underlines the second word on her pad. 'Noted. Each sample is recorded with a set number of
bits, and that is the bit depth. The bit rate multiplies the sample rate by the bit depth. Tell me
what the bit rate multiplies together.'

**Reply variant 3 of 4 · rotating**

She sets two wedges side by side on the bench. 'Noted. Mono has one channel and stereo has two. Tell
me how many channels a stereo recording keeps.'

**Reply variant 4 of 4 · rotating**

She squares her pen to the edge of her pad. 'Noted. Storage in bits is the sample rate times the bit
depth, the channels and the duration in seconds. Talk me through the 44,100 recording and its
254,016,000 bits.'

**wave sampler**

**Action** (Can I have my recording checked?)

`choose "(Can I have my recording checked?)"`

**Reply variant 1 of 2 · rotating**

She sets her pen beside the dial. 'Noted. This recording is yours to check.'

**Reply variant 2 of 2 · rotating**

Noted. Name what the recording keeps.

**Question 1 of 5**

The sampler taps the sound bench with one hand, and a held tone answers from the metal. What is a
sample?

1. the number of audio channels in the recording
2. the bits used to record each measurement
3. the data processed per second of sound
4. one measurement of sound taken at a point in time

**Explanation**

The sampler points to the bench. A sample is a single measurement of sound taken at a specific point
in time. Channels, bit depth and bit rate are the settings around it. None of them is the sample
itself.

**Question 2 of 5**

The sampler turns the bench dial marked in samples per second, her pen still, and names bit depth in
words as the bits recorded for each sample. How is the bit rate found?

1. sample rate divided by bit depth
2. bit depth multiplied by channel count
3. sample rate multiplied by bit depth
4. sample rate multiplied by duration

**Explanation**

The sampler lets go of the dial, and it ticks back to rest. Bit rate is the amount of data processed
per second of sound, found by multiplying sample rate by bit depth. Dividing turns the rule upside
down. Channel count and duration belong to the total storage calculation, not to the bit rate.

**Question 3 of 5**

The sampler sets two recordings side by side, one with a single channel and one with two, the reels
clicking at the same speed. Which counts match them?

1. mono = 2, stereo = 1
2. mono = 0, stereo = 2
3. mono = 1, stereo = 4
4. mono = 1, stereo = 2

**Explanation**

The sampler points from one recording to the other. Mono is 1 channel and stereo is 2. Swapping
them, inventing a fourth channel, or giving mono no channel at all break that rule.

**Question 4 of 5**

The sampler reads the bench figures from the scratched dial glass. Stereo, 44.1 kHz, 16 bit depth,
three minutes. How many bits are stored in total?

1. 254,016,000
2. 127,008,000
3. 508,032,000
4. 15,876,000

**Explanation**

The sampler works across the row. 44.1 kHz is 44,100 samples each second. Multiply by 16 bits for
each sample, by 2 channels for stereo, and by 180 seconds: 44,100 × 16 × 2 × 180 = 254,016,000 bits.
The figure 127,008,000 drops the second channel. The figure 508,032,000 counts four channels. The
figure 15,876,000 drops the bit depth.

**Question 5 of 5**

The sampler sets two recordings side by side, the reels turning at different speeds. Both keep 16
bit depth, one channel and the same duration. One is taken at a higher sample rate than the other.
What changes?

1. more measurements each second, a finer copy and a larger file
2. more measurements each second, a coarser copy and a smaller file
3. the same measurements each second, the same copy and the same file
4. fewer measurements each second, a thinner copy and a smaller file

**Explanation**

The sampler taps each row of measurements. The sample rate counts samples each second, so a higher
rate keeps more measurements and a finer copy of the sound. Those extra measurements make the file
larger. Bit depth is the bits for each sample, and it does not rise on its own here.

**If passed**

The sampler stops writing. Noted. A clean sample comes with the sampling wedge seated on the sound
bench.

**If failed**

The sampler caps the pen and says nothing more. Noted. A clean sample comes with the sampling wedge
seated on the sound bench.

**wave sampler**

**Action** (Why must I seat the wedge first?)

`choose "(Why must I seat the wedge first?)"`

**Reply**

She nudges a loose wedge with one finger, and it rings faintly against the bench. 'Noted. Without
the wedge in its slot, the measurement can drift and be measured inaccurately. The bench wants the
wedge seated square before a sample.'

**wave sampler**

**Action** (What does the dial count?)

`choose "(What does the dial count?)"`

**Reply variant 1 of 2 · rotating**

She writes one word and stops, her pen hovering over the page. 'Noted. The dial counts samples each
second, in Hz or kHz.'

**Reply variant 2 of 2 · rotating**

She rests a hand flat on the bench. 'Noise is noise. A measurement is right or it is not, and the
dial does not guess.'

**Hint 1**

Say what a sample is before you read the options. Then say what the rate counts each second.

**Hint 2**

Stored size grows with the rate, the bits kept for each measurement, the channel count and how long
the recording runs, all together. The bench in the vault keeps the dial for the rate and the wedge
for the measurement.

Arriving state: The Signal Vault. Room text: default.

Labels flake. Shelf labels must be sealed with the capacity rule. The vault sits warmer than the
storeys above, under ladder shelves with peeling labels. The air tastes of dry paper and warm metal.
A sound bench stands on one side with a row of empty slots along its edge, the felt worn smooth. A
capacity ladder leans on the other side, a label at every rung in a small brass clip and the top
labels curling away like dry leaves. A single held tone hums from the bench, so low it is felt in
the teeth.

The wave sampler sits at the bench, barely moving, one hand flat on the metal, and says, 'Noted.'
The capacity auditor walks a pencil along the ladder rungs, stops at a missing label, and says, 'I
already checked. Your file grew on the ladder because each rung was read as a thousand times the
last.' The way north returns to the hall.

**sampling wedge**

**Description**

A small wedge of soft metal, its edge machined flat, that fits a slot on the sound bench. A label
tied with waxed thread reads Without the wedge the measurement can drift, meaning it is measured
inaccurately.

**Use text (success)**

The wedge's edge is machined flat, and its label is still legible.

**Use text (blocked)**

The wedge belongs in the slot on the sound bench. Seat it there before a sample is taken.

**sound bench**

**Description**

A bench fixed to the vault floor with a row of slots along its edge, the felt lining worn smooth,
and a dial marked in samples per second, its glass scratched by thumbs. Loose wedges wait beside it
for their slots.

**Refusal**

The sound bench is bolted to the floor. The wedges are the parts you can lift.

**capacity rule**

**Description**

A marked strip of brass, worn smooth at the lower notches. Its notches climb in steps of 1024 from
the byte upward, one set of steps for the ladder in the vault.

**Use text (success)**

The brass strip warms in your hand, its notches climbing in steps of 1024.

**Use text (blocked)**

The bench in the vault has not given a clean sample. The sampler waits there with her wedge.

**wave sampler**

The wave sampler sits at the sound bench in the signal vault, one hand flat on the metal.

**wave sampler**

**Action** (Why must I seat the wedge first?)

`choose "(Why must I seat the wedge first?)"`

**Reply**

She nudges a loose wedge with one finger, and it rings faintly against the bench. 'Noted. Without
the wedge in its slot, the measurement can drift and be measured inaccurately. The bench wants the
wedge seated square before a sample.'

**wave sampler**

**Action** (What does the dial count?)

`choose "(What does the dial count?)"`

**Reply variant 1 of 2 · rotating**

She writes one word and stops, her pen hovering over the page. 'Noted. The dial counts samples each
second, in Hz or kHz.'

**Reply variant 2 of 2 · rotating**

She rests a hand flat on the bench. 'Noise is noise. A measurement is right or it is not, and the
dial does not guess.'

**wave sampler**

**Action** (Has a clean sample been taken?)

`choose "(Has a clean sample been taken?)"`

**Reply**

She sets the wedge down square, and the bench tone dies. 'Noted. A clean sample has been taken with
the wedge seated.'

`use sampling wedge on sound bench`

You seat the wedge in its slot and take the sample. The held tone comes back clean, measurement by
measurement.

The held tone comes back clean from the bench. Noted. The sample stands taken with the wedge seated.

**Hint 1**

The sampler sits at the sound bench and barely moves, her pen still. Look at the row of slots along
the bench edge. The label on the wedge names what happens without it.

**Hint 2**

One sample is one measurement at a point in time. Without the wedge the measurement drifts, so no
reading is trusted. The wedge's label is tied with waxed thread, and the bench metal is warm.

**Hint 3**

The vault bench, the wedge and its label, and the sampler's clue all point at the same trouble. An
unheld measurement drifts, so a clean sample is one measurement taken with the drift held out. The
sampler notes only what the bench can trust.

Arriving state: The Signal Vault. Room text: default.

Labels flake. Shelf labels must be sealed with the capacity rule. The vault sits warmer than the
storeys above, under ladder shelves with peeling labels. The air tastes of dry paper and warm metal.
A sound bench stands on one side with a row of empty slots along its edge, the felt worn smooth. A
capacity ladder leans on the other side, a label at every rung in a small brass clip and the top
labels curling away like dry leaves. A single held tone hums from the bench, so low it is felt in
the teeth.

The wave sampler sits at the bench, barely moving, one hand flat on the metal, and says, 'Noted.'
The capacity auditor walks a pencil along the ladder rungs, stops at a missing label, and says, 'I
already checked. Your file grew on the ladder because each rung was read as a thousand times the
last.' The way north returns to the hall.

**capacity auditor**

The capacity auditor stands by the capacity ladder in the signal vault, pencil in hand.

**capacity auditor**

**Action** (How does the storage chain climb?)

`choose "(How does the storage chain climb?)"`

**Reply variant 1 of 2 · sequence**

He runs a finger along a rung where your file grew, the label lifting under his nail. 'I already
checked. A bit is one binary digit, 0 or 1, four bits make a nibble, and eight bits make a byte. One
kilobyte is 1024 bytes, and megabyte, gigabyte, terabyte and petabyte each hold 1024 of the rung
below. Moving up the chain multiplies by 1024, and moving down divides by 1024.'

**Reply variant 2 of 2 · sequence**

He runs a finger along a label, and the paper curls at his touch. 'I already checked. Each rung from
the byte upward holds 1024 of the one below, which is ten twos multiplied together. Being right is a
form of diligence.'

**Question 1 of 4**

The auditor points to the labels on the capacity ladder with his pencil, the brass tip clicking each
clip. How many bytes are in one kilobyte?

1. 1,000
2. 512
3. 1,024
4. 8

**Explanation**

The auditor points to the ladder labels. One kilobyte holds 1,024 bytes. The figure 1,000 is the
decimal reading the ladder excludes. The figure 8 is the number of bits in a byte. The figure 512 is
half a kilobyte.

**Question 2 of 4**

The auditor sets a foot on the bottom rung, and the ladder creaks. Which sequence matches the
capacity ladder from smallest to largest?

1. bit, nibble, byte, KB, MB, GB, TB, PB
2. bit, byte, nibble, KB, MB, GB, TB, PB
3. bit, nibble, byte, KB, MB, GB, PB, TB
4. byte, nibble, bit, KB, MB, GB, TB, PB

**Explanation**

The auditor rests a foot on the bottom rung. The ladder runs bit, nibble, byte, then kilobyte,
megabyte, gigabyte, terabyte and petabyte. From byte upward, each rung holds 1,024 of the one below.
The other orders swap nibble and byte, swap the last two rungs, or reverse the first three.

**Question 3 of 4**

The auditor nods at a shelf holding 3 KB, its label held in a brass clip. How many bytes is that?

1. 3,000
2. 24
3. 1,024
4. 3,072

**Explanation**

The auditor turns to a fresh page. Each KB holds 1,024 bytes, so 3 KB holds 3 times 1,024, which is
3,072 bytes. The figure 3,000 uses a decimal thousand. The figure 24 mistakes the count for bits,
using three times eight. The figure 1,024 is a single KB, not three.

**Question 4 of 4**

The auditor points to his ladder, pencil tapping a rung. A file is 2 GB. How many MB is that?

1. 2,000
2. 2,048
3. 1,024
4. 16,384

**Explanation**

The auditor points to the ladder labels. One gigabyte holds 1,024 megabytes, so 2 GB holds 2 times
1,024, which is 2,048 MB. The figure 2,000 uses decimal prefixes. The figure 1,024 is only one GB.
The figure 16,384 wrongly brings bits per byte into a byte conversion.

**If passed**

The auditor puts his finger on the ladder rung labels. I already checked. One kilobyte is 1024
bytes.

**If failed**

The auditor runs his finger along the ladder rung labels. I already checked. The ladder has not
moved, and the labels are there when you want them again.

**capacity auditor**

**Action** (How do I seal the shelf labels?)

`choose "(How do I seal the shelf labels?)"`

**Reply**

He pinches a flaking label between two fingers. 'I already checked. Labels flake on the upper
shelves, and bit rot gets in where a label is missing. The capacity rule seals labels like these.
Use the capacity rule on the capacity ladder here in the vault to seal the labels.'

**capacity auditor**

**Action** (Where do I read a picture's size?)

`choose "(Where do I read a picture's size?)"`

**Reply**

He points along the ladder, his pencil tapping a rung. 'I already checked. Go to the mark racks and
use the mosaic frame there to read its picture size against the same 1024 chain from the byte
upward.'

**capacity auditor**

**Action** (What does each rung step multiply by?)

`choose "(What does each rung step multiply by?)"`

**Reply variant 1 of 2 · rotating**

He runs a finger down the ladder, and the rungs are cold under his hand. 'I already checked. Each
rung holds 1024 times the rung below, from the byte upward.'

**Reply variant 2 of 2 · rotating**

He sets a pencil point on a label. 'Labels flake. A sealed label keeps the bit rot out, and the
chain holds.'

Arriving state: The Mark Racks. Room text 2 of 2.

The racks hold a shallow tray of tiles, their felt thin at the corners. The air smells of ink and
dry dust. The shelf wood shows pale where tiles have been lifted. The frame's lower rail is dusted
clean, and its glass catches the room's light. At the type side the character registrar stands with
her ruler at rest, every mark filed in its row. The registrar's row runs straight to the tray edge,
and her ruler lies still. At the frame side the mosaic frame stands set, its glass bright and the
stamped tile held in the completed grid. The frame glass holds a faint handprint near the lower
rail, and the dust there has been wiped away. The trays are tidy, and the shelves are straight. The
room is settled and still, and the way west returns to the hall.

**mosaic frame**

**Description**

A deep frame propped against the wall, its glass bright and its lower rail dusted clean. Behind the
glass the coarse grid is complete, the stamped tile held in its square. After the auditor's lesson,
the mosaic frame reads the picture's size against the ladder chain.

**Refusal**

The frame is too large to carry. It leans against the wall where the framer set it.

**Use text (success)**

The frame stands steady, its glass bright under the framer's cloth.

**Use text (blocked)**

The chain from the vault is not settled. The auditor's lesson on the ladder comes first.

Arriving state: The Signal Vault. Room text: default.

Labels flake. Shelf labels must be sealed with the capacity rule. The vault sits warmer than the
storeys above, under ladder shelves with peeling labels. The air tastes of dry paper and warm metal.
A sound bench stands on one side with a row of empty slots along its edge, the felt worn smooth. A
capacity ladder leans on the other side, a label at every rung in a small brass clip and the top
labels curling away like dry leaves. A single held tone hums from the bench, so low it is felt in
the teeth.

The wave sampler sits at the bench, barely moving, one hand flat on the metal, and says, 'Noted.'
The capacity auditor walks a pencil along the ladder rungs, stops at a missing label, and says, 'I
already checked. Your file grew on the ladder because each rung was read as a thousand times the
last.' The way north returns to the hall.

**capacity rule**

**Description**

A marked strip of brass, worn smooth at the lower notches. Its notches climb in steps of 1024 from
the byte upward, one set of steps for the ladder in the vault.

**Use text (success)**

The brass strip warms in your hand, its notches climbing in steps of 1024.

**Use text (blocked)**

The auditor's lesson on the ladder comes first. He waits by the shelves with the labels flaking
above him.

**capacity ladder**

**Description**

A ladder fixed to the vault racks with a label at every rung, the rungs worn bright where feet have
climbed. The upper labels are flaking away, and a card wired to the foot reads Labels flake on the
upper shelves. Bytes climb in steps of 1024.

**Refusal**

The ladder is fixed to the vault racks, its labels within reach and its feet firm on the floor.

**Use text (success)**

The ladder holds under your hand, its rungs worn bright and its labels within reach.

**Use text (blocked)**

The packer's compression check comes first. Ask him to check your bale before the press takes it,
and hear his ratio review.

**capacity auditor**

The capacity auditor stands by the capacity ladder in the signal vault, pencil in hand.

**capacity auditor**

**Action** (How do I seal the shelf labels?)

`choose "(How do I seal the shelf labels?)"`

**Reply**

He pinches a flaking label between two fingers. 'I already checked. Labels flake on the upper
shelves, and bit rot gets in where a label is missing. The capacity rule seals labels like these.
Use the capacity rule on the capacity ladder here in the vault to seal the labels.'

**capacity auditor**

**Action** (What does each rung step multiply by?)

`choose "(What does each rung step multiply by?)"`

**Reply variant 1 of 2 · rotating**

He runs a finger down the ladder, and the rungs are cold under his hand. 'I already checked. Each
rung holds 1024 times the rung below, from the byte upward.'

**Reply variant 2 of 2 · rotating**

He sets a pencil point on a label. 'Labels flake. A sealed label keeps the bit rot out, and the
chain holds.'

**capacity auditor**

**Action** (Have the shelves been sealed?)

`choose "(Have the shelves been sealed?)"`

**Reply**

He seals the last label with a gloating click, and the paper lies flat. 'I already checked. The
chain holds and the shelves are sealed.'

`use capacity rule on capacity ladder`

You lay the rule along the ladder. Every step holds 1,024 of the one below, and each label seals.

The labels sit sealed under the capacity rule, and the shelves are still. The vault sits warmer than
the storeys above, under ladder shelves whose labels lie flat in their brass clips. The air tastes
of dry paper and warm metal. A sound bench stands on one side with a row of empty slots along its
edge, the felt worn smooth. A capacity ladder leans on the other side, every label sealed and no
corner curling. The brass clips are cold, and the ladder's rungs show pale where feet have climbed.
The held tone has stopped, and the bench metal is cool. The sampler's pen rests on the page, and the
auditor's pencil is still.

The wave sampler sits at the bench with her hand flat and says, 'Noted.' The capacity auditor stands
with his pencil at rest and says, 'I already checked. The chain holds from the byte upward.' The way
north returns to the hall.

`use capacity ladder`

You read the original size against the packed size on the ladder rungs. Both figures stand in the
same units now, ready for the ratio.

The auditor seals the last label with a click. I already checked. The chain holds from the byte
upward.

**Hint 1**

The auditor walks his pencil along the ladder rungs, and the ladder creaks. Several upper labels are
flaking away. Read the labels that remain and the card wired at the foot.

**Hint 2**

From the byte upward each rung holds 1,024 of the one below. A flaking label still reads off its
neighbours, because the chain takes the same step every time and the brass clips hold what remains.

**Hint 3**

In the mark racks, after the auditor's lesson, the mosaic frame's picture size is read against that
same chain. The ladder's step is the only rule there. The frame and the ladder are two readings of
one step.

**Hint 4**

The vault ladder and its flaking labels are two views of one chain, and the capacity rule is the
strip that makes each step hold, its lower notches worn smooth. From the byte upward every rung is
1,024 of the one below. In the vault, the labels are sealed once the picture size and a clean sample
stand. The chain is the principle, and the rule is what keeps each label in its place.

Arriving state: The Archive Loft. Room text: default.

In the gloom a bale press stands bolted to the floor, its flywheel greasy and its handle worn
bright. Paper tape hangs in festoons from the rafters, every strip stamped the same, and the loops
stir in the draught from the west port. The loft smells of hemp, dust and cold iron. A plate on the
press reads The press rejects loose files. The press plate is cold to the touch. A plate beside the
press reads: A failed compression check costs one life and returns you to the Relay Hall. Finished
work stays as it is. A coil of baling cord hangs from a nail beside the press.

The archive packer waits by the press, one hand on the plate, and mutters, 'It will never fit.' A
shelf of rejected bales leans sideways in the gloom, every bale tagged with a ratio the press
refused and every tag curling at the corner. The packer says a smaller file helps only if it still
opens whole. West stands the dark port to the concourse. The way out returns to the hall.

**Exit west**

Shut until the archive is packed

**If blocked**

The west port stays dark. The archive is not packed.

**archive packer**

The archive packer stands by the bale press in the archive loft, one hand resting on the plate.

**archive packer**

**Action** (What is the difference between lossy and lossless?)

`choose "(What is the difference between lossy and lossless?)"`

**Reply**

He holds a cord end up to the light, the hemp frayed at the tip, and the press creaks behind him.
'Wel. Compression makes a file smaller while keeping it usable. Lossless compression keeps the
quality and restores the original form, as in WAV, PNG, BMP and FLAC. Lossy compression removes data
judged less important and lowers the quality, as in MP3, JPEG and MPEG.'

**archive packer**

**Action** (How do I work out and use a compression ratio?)

`choose "(How do I work out and use a compression ratio?)"`

**Reply**

He reads the figures chalked on the press plate and sighs at them. 'Wel. The ratio is the original
size divided by the compressed size. 1000 divided by 200 gives 10:2, and 10 divided by 2 gives the
ratio value of 5. The compressed size is the original size divided by the ratio value, and the
original size is the compressed size multiplied by the ratio value. 2000 KB at 10:2 packs to 400
KB.'

**archive packer**

**Action** (Can you explain the bale and its figures again?)

`choose "(Can you explain the bale and its figures again?)"`

**Reply variant 1 of 2 · rotating**

He pats the press plate and sighs. 'Wel. Smaller only helps while the file still opens whole.
Lossless keeps the quality and gives the original form back, like WAV, PNG, BMP and FLAC, and lossy
drops what it judges less important and lowers the quality, like MP3, JPEG and MPEG. Name me which
side each format sits on.'

**Reply variant 2 of 2 · rotating**

He taps the figures on the press plate. 'Wel. The ratio is the original size divided by the
compressed size, and the ratio value drives both workings. Compressed size is original divided by
the ratio value, and original size is compressed multiplied by it. Talk me through 2000 KB at 10:2.'

**archive packer**

**Action** (Can you check my bale before the press takes it?)

`choose "(Can you check my bale before the press takes it?)"`

**Reply variant 1 of 2 · rotating**

He turns a tag over beside the press. 'Wel. The file and its bale need checking.'

**Reply variant 2 of 2 · rotating**

Wel. Say what changes when the file is packed. The press can wait.

**Question 1 of 5**

The packer names two groups of file formats, a frayed cord end in one hand. Which list gives the
lossy formats?

1. WAV, PNG, FLAC
2. WAV, JPEG, FLAC
3. MP3, PNG, MPEG
4. MP3, JPEG, MPEG

**Explanation**

The packer names the two groups. MP3, JPEG and MPEG are the lossy formats. WAV, PNG and FLAC are
lossless formats. The mixed list MP3, PNG, MPEG swaps PNG, a lossless format, into the lossy group.

**Question 2 of 5**

The packer holds one file in each hand, the paper soft at the corners. What does lossless
compression offer that lossy compression does not?

1. it always shrinks the file further than lossy does
2. it removes detail the user is unlikely to notice
3. it can be uncompressed back to its original form
4. it restores the original only with the same software

**Explanation**

The packer weighs one file in each hand. Lossless keeps the quality and lets you uncompress the file
back to its original form. It does not need the same software, because the format defines the
reversal. Lossy usually shrinks the file more, removes data judged less important, and lowers
quality.

**Question 3 of 5**

The packer taps the press plate with one knuckle. How is the compression ratio worked out?

1. compressed size divided by original size
2. original size divided by compressed size
3. original size minus compressed size
4. original size times compressed size

**Explanation**

Compression ratio is the original data size divided by the compressed data size. Putting the
compressed size on top reverses it. Subtracting gives a difference, and multiplying gives a product.
Neither is a ratio.

**Question 4 of 5**

An original size of 1000 and a compressed size of 200 are written beside the press plate, the chalk
smudged. Which expression gives the compression ratio?

1. 1000 ÷ 200, written 10:2
2. 200 ÷ 1000, written 2:10
3. 1000 − 200, written 800:1
4. 1000 × 200, written 200,000:1

**Explanation**

The ratio is original divided by compressed, so 1000 ÷ 200 gives 10:2. Ten divided by 2 is 5, so the
ratio value is 5. Dividing the other way gives 2:10. Subtracting gives 800 as a difference.
Multiplying gives 200,000 as a product. Only the first follows the stated definition.

**Question 5 of 5**

The packer feeds a 2000 KB file in at a ratio of 10:2 beside the press plate, and the handle sinks.
What is the compressed file size?

1. 10,000 KB
2. 1,000 KB
3. 400 KB
4. 200 KB

**Explanation**

The packer steps back from the press plate. Compressed size is original size divided by the ratio.
The ratio 10:2 is the same as 5. So 2000 divided by 5 gives 400 KB. The figure 10,000 applies the
original size formula backwards. The figure 1,000 just halves the original. The figure 200 divides
by 10 alone and ignores the 2 in the ratio.

**If passed**

The packer checks the method against the file and the figure. The figure is right, which he takes as
no comfort at all. A smaller file still has to open whole.

**If failed**

This attempt costs you one life and sends you back to the Relay Hall. The loose file stays loose. It
will never fit. Ask him to explain the bale and its figures again.

**archive packer**

**Action** (Why does the press reject a loose file?)

`choose "(Why does the press reject a loose file?)"`

**Reply**

He jams a loose file into the press, and it stops with a clang. 'It will never fit loose. The press
rejects loose files and takes a bale tied tight with cord, and a smaller file still has to open
whole.'

**archive packer**

**Action** (Where do I match sizes for a ratio?)

`choose "(Where do I match sizes for a ratio?)"`

**Reply**

He nods towards the vault ladder with a sigh, and the tape festoons stir overhead. 'Wel. Go to the
signal vault and use the capacity ladder there to match the original and packed sizes in the same
units before dividing for the ratio.'

**archive packer**

**Action** (What makes a bale accepted?)

`choose "(What makes a bale accepted?)"`

**Reply variant 1 of 2 · rotating**

He plants a palm on the press plate, and the iron is cold under his hand. 'It will never fit loose.
Cord and a tight tie make the bale hold.'

**Reply variant 2 of 2 · rotating**

He looks at the rejected bales, their tags curling. 'Those leaned because their ratios were refused.
Smaller only helps if the file still opens whole.'

Arriving state: The Signal Vault. Room text 1 of 1.

The labels sit sealed under the capacity rule, and the shelves are still. The vault sits warmer than
the storeys above, under ladder shelves whose labels lie flat in their brass clips. The air tastes
of dry paper and warm metal. A sound bench stands on one side with a row of empty slots along its
edge, the felt worn smooth. A capacity ladder leans on the other side, every label sealed and no
corner curling. The brass clips are cold, and the ladder's rungs show pale where feet have climbed.
The held tone has stopped, and the bench metal is cool. The sampler's pen rests on the page, and the
auditor's pencil is still.

The wave sampler sits at the bench with her hand flat and says, 'Noted.' The capacity auditor stands
with his pencil at rest and says, 'I already checked. The chain holds from the byte upward.' The way
north returns to the hall.

**capacity ladder**

**Description**

A ladder fixed to the vault racks with a label at every rung, the rungs worn bright where feet have
climbed. Every label lies flat in its brass clip, and the card at the foot reads Bytes climb in
steps of 1024.

**Refusal**

The ladder is fixed to the vault racks, its labels within reach and its feet firm on the floor.

**Use text (success)**

The ladder holds under your hand, its rungs worn bright and its labels within reach.

**Use text (blocked)**

The packer's compression check comes first. Ask him to check your bale before the press takes it,
and hear his ratio review.

Chains may be completed in any order.

Arriving state: The Relay Dock. Room text 2 of 2.

Heat haze off the racks and faster clicks from above. The bay smells of warm dust and old cable.
Behind a brass rail a goods lift stands shut and parked, its gate breathing warm air through a gap
in the mesh. The paper tape loops along the wall in a loose run, its newest strip headed CROESO, a
welcome for anyone who arrives. Below the greeting your own name is printed, and halfway through it
the letters crowd and stop, as if the feed gave up on you. A bench stands under the bay arch, its
wood worn pale where hands have rested. A steel interface plaque is bolted under the arch on four
rusted bolts, one corner painted over so often the paint stands proud.

The stair up climbs to the switch gallery, where the relay clicks run faster. West goes back to the
concourse. Covered here: 1.2.1 Data types, including representation, storage and compression.

**interface plaque**

**Description**

A steel interface plaque is bolted beneath the bay arch, its four bolts furred with rust and a thin
seam of dust along its upper edge. Raised lettering across its face reads ASSISTANCE WARD
CALIBRATION IS OPTIONAL. THE ROUTE BACK TO THE NETWORK HUB REMAINS OPEN. The words name a
calibration port for the Assistance Ward, marked optional.

**Refusal**

You tug at the interface plaque, but its rusted bolts hold it fast to the arch. The warning stays
where it is, with a thin seam of dust along its upper edge.

Arriving state: The Archive Loft. Room text: default.

In the gloom a bale press stands bolted to the floor, its flywheel greasy and its handle worn
bright. Paper tape hangs in festoons from the rafters, every strip stamped the same, and the loops
stir in the draught from the west port. The loft smells of hemp, dust and cold iron. A plate on the
press reads The press rejects loose files. The press plate is cold to the touch. A plate beside the
press reads: A failed compression check costs one life and returns you to the Relay Hall. Finished
work stays as it is. A coil of baling cord hangs from a nail beside the press.

The archive packer waits by the press, one hand on the plate, and mutters, 'It will never fit.' A
shelf of rejected bales leans sideways in the gloom, every bale tagged with a ratio the press
refused and every tag curling at the corner. The packer says a smaller file helps only if it still
opens whole. West stands the dark port to the concourse. The way out returns to the hall.

**Exit west**

Shut until the archive is packed

**If blocked**

The west port stays dark. The archive is not packed.

**baling cord**

**Description**

A coil of rough cord, frayed where a hand has pulled it tight.

**Use text (success)**

The cord runs through your fingers, rough and dry.

**Use text (blocked)**

The packer's compression check comes first. Ask him to check your bale before the press takes it,
and hear his ratio review.

**bale press**

**Description**

An iron press bolted to the loft floor, its metal cold and its base ringed with old rust. A plate on
its front reads The press rejects loose files. A shelf of rejected bales leans beside it.

**Refusal**

The press is bolted down. Its plate reads clearly from where you stand.

**rejected bales**

**Description**

A shelf of rejected bales leans beside the press, each bale tagged in a cramped hand with a ratio
the press would not accept, every tag crossed through. The whole shelf leans sideways in the gloom.

**Refusal**

The rejected bales lean on their shelf beside the press. Each bale keeps its tag where the packer
left it.

**archive packer**

The archive packer stands by the bale press in the archive loft, one hand resting on the plate.

**archive packer**

**Action** (Why does the press reject a loose file?)

`choose "(Why does the press reject a loose file?)"`

**Reply**

He jams a loose file into the press, and it stops with a clang. 'It will never fit loose. The press
rejects loose files and takes a bale tied tight with cord, and a smaller file still has to open
whole.'

**archive packer**

**Action** (What makes a bale accepted?)

`choose "(What makes a bale accepted?)"`

**Reply variant 1 of 2 · rotating**

He plants a palm on the press plate, and the iron is cold under his hand. 'It will never fit loose.
Cord and a tight tie make the bale hold.'

**Reply variant 2 of 2 · rotating**

He looks at the rejected bales, their tags curling. 'Those leaned because their ratios were refused.
Smaller only helps if the file still opens whole.'

**archive packer**

**Action** (Is my bale tied?)

`choose "(Is my bale tied?)"`

**Reply**

He sighs at the finished bale and pats the tight cord, and the press settles with a last creak. 'It
fit. The bale is tied, the press has taken it, and the archive packs whole. The hall and the dock
tape are below.'

`use baling cord on bale press`

The cord tightens and the press takes the bale. The archive packs whole, with every entry kept.

The bale sits tied beneath the bale press, and the press has settled with its handle down. Paper
tape hangs in festoons from the rafters, every strip stamped the same, and the loops hang still in
the draught from the west port. The loft smells of hemp, dust and cold iron. The press plate is
cold, and the tied bale sighs as the cord settles. A plate on the press reads The press rejects
loose files. The rejected tags curl in the draught. The loft is still and cold.

The archive packer stands over the tied bale and mutters, 'It fit.' A shelf of rejected bales still
leans in the gloom, every tag curling at the corner. The packer says the archive packs whole now.
West the port stands open to the concourse. The way out returns to the hall.

`use baling cord on rejected bales`

The rejected bales gape where their old ties slipped. A bale that will not open whole is no fit, and
the cord will not close it.

`use bale press`

The press rejects loose files. Tie the bale tight first: use the baling cord on the bale press.

The cord tightens and the press takes the bale. It fit. The archive packs whole and the west port
stands open.

**Hint 1**

The packer waits by the press in the loft, one hand on the cold plate. Read the plate on its front.
Listen to their words about a file that still opens whole.

**Hint 2**

The ratio is original size over compressed size. This archive packs losslessly, so every entry
returns whole. A smaller file that will not open is no saving, and the cord smells of tar.

**Hint 3**

The ladder in the vault gives the size side, both figures in the same units, before the ratio is
worked. Its rungs are worn bright and hold the step that keeps the two sizes comparable.

**Hint 4**

The loft press and the packer's clue both judge a bale by whether it opens whole, and the press
handle is worn bright. The cord is the means, and a tight bale that still unpacks is the only fit. A
smaller file that cannot open is no saving.

Arriving state: The Relay Hall. Room text 1 of 9.

An old stencilled word on the lift door reads Tŵr, tower. Five type bins stand open in a row under
the shaft, each bin labelled on a flaking shelf. The bins smell of ink and warm dust. The shelf wood
is pale where labels have lifted, and a draft turns one loose corner. The samples sit sorted under
their kinds, and your file sits under its true type. A notice on the wall calls unauthorised font
use a breach. A floor diagram inlaid in the floor shows five ways out, its brass names worn smooth
at the edges.

Beside the north arch a shallow tray holds a pinned strip of old tape. Beside the south arch a
notice reads Labels flake. Shelf labels must be sealed with the capacity rule. Bit's coat pocket
hangs empty. Bit stands by the bench, watching the bins. Beside the bins the bin warden watches the
sorted samples and says, 'Right bin, right sample.' The stair down to the switch gallery stands open
behind you.

**Exit east**

**If blocked**

The east arch stays shut. The carry and the marker's last move are not both settled.

**Exit south**

**If blocked**

The south arch stays shut. The marks are not filed yet.

**Exit in**

**If blocked**

The lift door stays shut. The signals from the vault are not settled yet.

**Bit**

Bit stands by the hall bench, watching the room.

**Bit**

**Action** (Who are you?)

`choose "(Who are you?)"`

**Reply variant 1 of 2 · rotating**

He pats his coat pocket, and the pocket lies still under his hand. He smiles properly, the way
someone smiles when the words arrive whole. 'I was the pupil who came before you, and I am glad you
arrived. Duck, definitely duck.'

**Reply variant 2 of 2 · rotating**

He spreads his empty hands quite steadily, and his voice stays his own. 'I was the pupil who came
before you. Each storey filed your file wrongly, and now the archive packs truly. Duck, definitely
duck.'

Arriving state: The Relay Dock. Room text 1 of 2.

The racks have cooled, and the clicks from above have settled. The bay smells of cool metal and
clean paper, and a faint draft turns the tape's loose end. Behind a brass rail a goods lift stands
shut and parked, its gate breathing cool air through a gap in the mesh. The paper tape loops along
the wall in a loose run, its newest strip headed CROESO, a welcome for anyone who arrives. This time
the arrival line finishes whole. Your entry reads entire beside Bit's restored entry, printed under
his real name Rhys, and the paper smells of fresh ink instead of hot dust. A bench stands under the
bay arch, its wood worn pale where hands have rested, and a steel interface plaque stays bolted on
four rusted bolts.

The stair up climbs to the switch gallery. West goes back to the concourse. Covered here: 1.2.1 Data
types, including representation, storage and compression.

**paper tape**

**Description**

A strip of paper tape threads the wall in a loose loop, and every storey has copied your pupil file
truly. The loop hangs slack and stopped, and the paper is warm from the feed. Its newest length is
headed CROESO, a welcome printed for anyone who arrives. The arrival line has finished whole this
time. Your entry reads entire beside Bit's restored entry, printed under his real name Rhys, and the
words that were never his have gone.

**Refusal**

The tape is threaded through a brass eyelet in the wall and will not come free. You can examine it
where it runs and leave the rest of the loop in place.
