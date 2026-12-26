# They Think It's Checkmate: Game Design

Nov 4, 2026 · Freddie Martin

> Living version: [Claude Doc](https://claude.ai/artifact/241R9Ua8TD4wYkUo9GEswQ). This file is a snapshot of it.

## Summary

Chess is played normally, and football questions pop up along the way. A right answer earns **Form**, which you spend on power-ups and chess hints. A wrong answer can cost you, and how much depends on the question you picked: easy questions are safe, hard ones pay more but can freeze a piece or cost a turn.

This builds on the [research doc](https://claude.ai/artifact/288D72mj429RgxhCALFLa8) and Freddie's answers to the planning questions:

| Decision | Choice |
| --- | --- |
| When trivia comes up | A mix: a regular cadence, captures, and special squares |
| Wrong answers | Penalty scales with the difficulty you chose |
| Modes | vs bots, and two players on one device, each with an optional Chess960 start |
| Questions | Premier League from 2000/01, plus questions on the club you pick (all 92 league clubs) |
| Power-ups | Chess-style and football-themed |
| Bots | An Elo ladder of 7 made-up characters (400 to 1600 chess Elo); every bot has a style and trash talk |
| Tech | Installable web app (PWA), one link for phone, tablet and computer |

All numbers below (Form costs, timers, bot accuracy) are first guesses to tune in playtesting.

## Modes and winning

There are two ways to play, and both use the same rules.

- **vs Bot.** Pick a bot from the Elo ladder (400 to 1600). You answer questions yourself; the bot "answers" using its trivia profile and talks trash throughout.
- **Pass and Play.** Two people on one device. Whoever triggered the question answers it, and the other player hands over the device without peeking (honour system, as at the pub). The screen faces whoever is up. Settings has two views, each with a picture. **Flat on the table** (the default, on phones, tablets and computers) turns the whole game round 180 degrees on Black's turn, so the board, question card and power-ups all face them with the device flat on the table. The layout is symmetric about the board (the same space on each side, each side scrolling on its own, side by side in landscape), so the turn leaves the board exactly where it was: it never jumps between moves (playtest, 2026-11-08). Cards, questions and results sit over the board in this view, since each side is too small for them. **Pass the phone** flips only the board, for handing the device across. (The old Face to face and Off views were removed in playtest round 3; saved settings move to Flat on the table and Pass the phone.) **Handicap** (Pass and Play setup): pick who gets the help, then piece odds from the other player (the f-pawn, the queenside knight, the queenside rook with its castling right, or the queen; Chess960 back ranks too) and a Form boost on the weaker player's right answers (x1.25, x1.5 or x2, with fractions carried to the next answer). Enter both chess ratings for a suggestion: the biggest piece the rating gap covers (pawn ~150, knight ~350, rook ~550, queen ~900 Elo), then a Form boost for what's left (x1.25 ~50, x1.5 ~100, x2 ~200). These values are first guesses to tune in playtesting. Odds count as already given, so the player who gave them doesn't get the material catch-up bonus just for that.

Each game also has a **Plain Chess** toggle (no trivia) and a **Timed** toggle (3, 5, 10, 15 or 30 minutes each, shown on stadium-style scoreboard clocks), so it works for a quick game or a serious one. In a timed game the clock of whoever has to act runs while choosing a move, picking a card, answering and while the engine thinks for a power-up. It **stops on the result screen** (Freddie, 2026-11-22: reading the answer used to cost about 70 seconds of a 3-minute game), which moves on by itself after 5 seconds, or 1.5 for a bot, or straight away with Play on. It also stops for a "Who am I?", the Penalty Shootout and the pause menu. Every move adds **3 seconds** to the mover's clock.

**Winning.** Checkmate wins, as normal. Running out of time loses, unless the other side has nothing left to mate with (a lone king, or king and knight or bishop), which is a draw, as in normal chess. Resigning is allowed. Stalemate is a plain draw (Freddie, 2026-11-22). Any other draw (repetition, 50 moves, not enough pieces, agreement) goes to a **Penalty Shootout**: five questions each, alternating, best score wins, sudden death if level. Rules that only exist because of power-ups are listed with each power-up below; nothing can capture or remove a king or queen directly.

**The scoreline** at the top counts one goal per piece taken (Freddie, 2026-11-14), so scores look like real matches (2-1, 4-3). The material lead in points (+3 and so on) stays on the player bars.

## League season

Freddie picked this as the first bigger addition (2026-11-14). **Play > Season** starts in League Two and climbs four divisions (`src/game/season.ts`, `src/components/SeasonScreen.tsx`):

| Division | Bots | Format |
| --- | --- | --- |
| League Two | Pawny, Lenny, Eezy | Each twice (once as White, once as Black), 6 matches |
| League One | Chillwall, Sal, Gambit Gary | Each twice, 6 matches |
| Championship | Mo Mate, Barry, Knightingale | Each twice, 6 matches |
| Premier League | Gambit Gary, Mo Mate, Barry, Knightingale, Rookland | Each twice, 10 matches (from 2026-11-22; before that all seven, once each, and nobody rated 900-1500 could go down) |

With ten bots (2026-11-23) the three lower divisions no longer share bots. A season started before 2026-11-22 keeps the bots it began with.

- Win 3 points, draw 1. The scoreline is pieces taken, nudged so it agrees with the result (the winner gets the winning goal if they weren't ahead; a draw is level).
- The top two go up and the bottom one goes down (not below League Two or above the Premier League).
- The bots' own fixtures are simulated from their combined ratings.
- **Cup run:** three ties (quarter-final, semi-final, final) slot in between league matches, against bots drawn from the bottom, middle and top of the ladder. A Cup tie needs a winner, so a draw is a defeat (a trivia game that ends level goes to the Penalty Shootout, whose winner wins the tie).
- Season matches always have trivia on, no clock and the standard start position. They count for high scores, history and trophies like any other bot game.
- The season is saved on the device, and a result only counts against the match that was due, so restarting a finished match can't record it twice.
- **Honours board** (audit, 2026-11-22): every finished season is kept (`cft.honours.v1`) and shown on a Season honours shelf in the trophy cabinet: titles, promotions, relegations and Cups. Four season badges: Champions, Cup Winners, The Double and Top Flight (promoted to the Premier League).

## Pawn promotion: "Who am I?"

When a pawn reaches the last rank, you earn your new piece with a **"Who am I?"** about a footballer (Freddie, Nov 4, 2026). Five clues appear one at a time, hardest first, and you get **one guess**, typed in (playtest round 3). The board is hidden and both chess clocks stop while it's on. There is no timer (Freddie, 2026-12-26): the next clue shows only when you tap Next clue, so take as long as you like. Capitals and accents don't matter (Paquetá, Ødegaard), the surname alone is enough, a typo or two is allowed (none for names of 3 letters or fewer, 1 up to 6, then 2), and each set lists extra accepted names (`aliases`, e.g. "Kun" for Agüero). Typing another footballer's name exactly is always wrong, so "Kane" doesn't pass for Kanté. Bots still pick from four names with their usual odds.

| Guess right after | Piece |
| --- | --- |
| Clue 1 or 2 | Queen |
| Clue 3 | Rook |
| Clue 4 | Bishop |
| Clue 5 | Knight |

A right guess earns that piece, and you may take it **or any lower piece** (Freddie, 2026-11-14), for example a rook when a queen would stalemate. The picker marks any piece that would stalemate. Bots take the best piece that doesn't stalemate.

A wrong guess, or giving up after the fifth clue, gives you a knight **and your opponent +2 Form**. That way a blind early guess is a real gamble. The question replaces any other trigger on that move, and it restarts the Set piece count. About half of all "Who am I?"s are a player from your own club, where your club has clue sets.

Clue sets live in `data/whoami.json`, built by `tools/build_whoami.py`: 30 Premier League players from 2000 onwards, 10 West Ham and 8 Brighton. Every clue was checked against the player's Wikipedia page on 2026-11-04. Bots aim for a piece (good quizzers a queen, poor ones a bishop or knight) and guess with their usual trivia accuracy.

**Chess960.** A toggle on the setup screen, in every mode. The back rank starts in one of 960 arrangements (numbered with the standard scheme; 518 is normal chess), shown on screen with a Reroll button. Castling follows Chess960 rules: king and rook end on the usual squares (tap the king, then the rook). Formation Change on an unmoved rook removes castling on that side.

## Picking your club

Before each game every player picks the club they support from all 92 Premier League and EFL clubs (or none). About one deal in three swaps a card for a club card at the same difficulty. About one deal in five also swaps another card for an **Away day** card about a different club: the opponent's, or one extra club picked at random for the match (audit, 2026-11-22: only 1,043 of the 6,963 questions are general, and before this a player only ever saw their own club's share of the rest, so Groundhopper was out of reach). A club with fewer than 10 questions at a difficulty falls back to general questions. Bots have clubs too (see the ladder table).

## Menus

The game opens on a **main menu** in the Tactics Board style: Play a bot (pick one of the ten ladder bots), Pass and Play, High scores, Game history, How to play and Settings. The setup screen then takes clubs (one A to Z list of all 92 with a search box, not grouped by division, so it doesn't date when clubs go up or down), colour, and the Trivia, Timed and Chess960 toggles. During a game the **Menu** button (or the title bar) pauses everything, including clocks, question timers and bots, with Resume, Restart, Settings and Quit to menu. High scores keep your record (played, won, drawn, lost, best winning run) against each bot at each level, plus Pass and Play wins by name, on the device. The top of the page shows your **best win** (the bot with the highest combined chess + trivia rating you have beaten) (a win where you used Manager's Tip or VAR Review still counts, but is marked "Assisted" there and in Game history; Freddie, 2026-11-14) and your **trivia Elo**, which moves with your answers against bots and tops out at the title Elite Ball Knowledge (docs/bots.md). Above both sits **your rating** (audit, 2026-11-22): a chess performance Elo (starts at 1200, moves after every bot game against the bot's chess Elo) combined with your trivia Elo the same way as the bots', with a line of your last 10 and the change over them. Pass and Play shows a **head-to-head** card for each pair of names (W/D/L, each side's trivia %, last five results), built from Game history. Pieces move by tap-tap or by dragging. **Game history** lists the last 100 finished games, newest first: date, opponent and level, result and how it ended, moves, Form earned and trivia score (right/asked, including Who am I? and shootout kicks). The last 20 also keep a **replay** (Freddie, 2026-12-26), opened from Game history or "Watch the replay" at full time: step through every moment (moves, power-ups, questions with their answers, Who am I?, penalties) with each side's Form, a line of who was on top (the engine's read of each position, the material count until it has looked) and up to four **turning points**, the moments that swung the chance of winning by 15 points or more (a shootout's winning kick is always one). Matches started before replays existed have none.

## When trivia comes up

A question appears straight after a move that triggers one, and the player who made that move answers it. There is at most one question per move, which works out to roughly one every two or three of your moves.

| Trigger | Fires when | Question type |
| --- | --- | --- |
| Hot Spot | You land on one of 2 marked squares (a football icon) | Normal pick of three cards from the whole bank |
| Capture | You take a piece | Normal pick of three cards |
| Set piece | Every 5th move you make with no other question (Freddie, 2026-11-14; it was "Kick-off", every 4th) | Normal pick of three cards |

If a move hits two triggers, the higher one in the table wins. The Set piece counter resets whenever you get a question, so captures don't stack extra questions on top.

**Hot Spots.** Two Hot Spots come onto the board once each side has made 3 moves (Freddie, 2026-11-14), so no opening move is rewarded: one empty square on each half of the board, preferring squares no piece can reach on the very next move. They stay put until someone lands on one. A used Hot Spot jumps to a new random empty square in the same half, again preferring a square no piece can reach next move, so claiming one takes a little planning.

**A turn, step by step:**

1. Optionally spend Form on one power-up.
2. Make your chess move.
3. If the move triggers a question, pick a card and answer it (10 second timer; your chess clock keeps running until the result shows).
4. Form is added, or the penalty is applied, and play passes to the opponent.

## Choosing a question: risk and reward

You pick your own question, and the harder it is, the more you win and the more you risk. Each trigger deals three face-down cards showing only a topic and a difficulty, for example "Managers · Tap-in", "Transfers · Highlight", "West Ham · Screamer". One card of each difficulty is dealt, with random topics. A **Go for a Puskás** button turns the Screamer card into a Puskás. The names are kinds of goal, so they can't be mistaken for topics or leagues.

| Difficulty | Timer | Right answer | Wrong answer or time out |
| --- | --- | --- | --- |
| Tap-in (easy) | 10 s | +1 Form | Nothing, you just miss out |
| Highlight (medium) | 10 s | +2 Form | Opponent gets +2 Form ("scored on the break") |
| Screamer (hard) | 10 s | +3 Form | **Booked**: the piece you just moved is frozen for your next turn |
| Puskás (hard) | 8 s | +5 Form | **Booked and -2 Form**: the piece you just moved is frozen for your next turn and you lose 2 Form (Freddie, 2026-11-14; it used to be a sending off and a lost turn). Off a Hot Spot it's free |

**Extras on top:**

- **Quick answer:** +1 Form if you answer a Screamer or Puskás correctly in under 5 seconds.
- **Hat-trick:** three right in a row earns +2 Form and a commentary line.
- **Catch-up:** if you're behind on material (pawn 1, knight and bishop 3, rook 5, queen 9), every right answer earns +1 Form more.
- **Comeback pricing** (Freddie, 2026-11-09, so the leader can't run away with it; trimmed 2026-11-14 to this and catch-up Form only, dropping faster cooldowns and dearer prices for the leader): 3 or more points down on material, every power-up costs 1 Form less (never below 1). Handicap odds count as already given, as for catch-up. The power-up drawer says when it applies.
- **Yellow card:** two wrong in a row is a yellow (a warning). Four wrong in a row is a red, which takes 3 Form off you (Freddie, 2026-11-14; it used to double your next power-up's price). A missed Puskás off a Hot Spot doesn't count towards either.
- **Hot Spots** deal from the whole bank like any other trigger, and the Puskás on a Hot Spot is a **free shot** (Freddie, 2026-11-14). Since the 2026-11-22 audit a Hot Spot goes **straight to that Puskás** (the three cards were never the right pick) and pays **+4 Form** (+5 for a Puskás you risk a booking on), so chasing Hot Spots doesn't double your Form: +4 if right, and no booking, Form loss or step towards a card if wrong. They used to be a Club Bonus Round on your club, but with 30 questions a club those came round often enough to memorise (Freddie, 2026-11-08). Double Form was already dropped on 2026-11-07 so chasing Hot Spots doesn't farm Form.

**Penalty safety rules,** so trivia never decides a game on its own:

- A frozen piece is unfrozen if you are in check and it is needed to get out, or if freezing it leaves you no legal move.
- Form is capped at 12, so nobody can hoard a game-winning stack.

## Form, power-ups and chess hints

Form is spent on one power-up per turn, before you move. (Trivia hints during a question, 50:50, Ask the Crowd and Phone Ollie, were removed on 2026-11-08 as too complicated.) The target is about 1.2 Form per move for a strong quizzer, so cheap items come often and big ones a few times a game. `tools/playtest/formsim.ts` measures it with the real rules (playtest round 3, 300 games per row, 40 moves a side):

| Player | Before round 3 | Now | Now, chasing every Hot Spot |
| --- | --- | --- | --- |
| Strong (85%), always Screamer | 1.9 (7.3 chasing) | 1.3 | 2.4 |
| Strong, always Puskás | 2.1 | 1.6 | 2.4 |
| Average (65%), always Screamer | 1.4 | 0.9 | 1.7 |
| Weak, always Tap-in | 0.5 | 0.4 | 0.8 |

Each power-up shows a **value of 1 to 5 stars**: roughly how much it swings the board (about a star per half-pawn to a pawn of advantage). The bar always shows every power-up; ones you can't afford, or that are cooling down, are faded.

**Power-ups** (one per turn, used before your move). Each has a cooldown: once used, it is locked for that many of your own moves, and every power-up starts the game locked for half its cooldown (rounded up), so the cheaper ones come in early. The button shows when it's ready, and a Form meter above the buttons shows how much you have to spend. Tapping a power-up opens a card with its cost and effect; nothing is spent until you tap Confirm, and once confirmed it can't be cancelled (so targeted power-ups only offer Confirm when there is a valid target).

**No own goals.** A power-up should never hurt the player who uses it: Extra Time's second move is optional (and is skipped if the piece has no quiet move), engine hints (Manager's Tip, Scout Report) cost nothing if the engine can't answer, Scout Report can't be used in check, and freezes or Park the Bus are lifted if they would leave the opponent with no legal move (so they can't force a stalemate). **No capture that turn** (Freddie, 2026-11-09): after Formation Change, Tactical Foul, Super-Sub, Back from Injury or Deadline Day your move can't capture, which stops the swap-then-take, freeze-the-defender, new-knight-forks-at-once and returned-pawn-takes-at-once combos; the power-up is refused if it would leave you only captures.

| Power-up | Style | Cost | Cooldown (your moves) | Value | Effect | Balance rule |
| --- | --- | --- | --- | --- | --- | --- |
| Fergie Time | Football | 2 | 8 | ★★ | Adds a tenth of the starting clock: 20s (3 min), 30s (5), 1:00 (10), 1:30 (15), 3:00 (30) | Timed games only |
| Tactical Foul | Football | 5 | 10 | ★★ | Freeze one enemy piece for their next turn | Not the king, the queen, or a piece giving check; your move that turn can't capture |
| Park the Bus | Football | 2 | 6 | ★ | Your pieces on your own back two ranks can't be captured next turn | Not while in check |
| VAR Review | Chess | 6 | 15 | ★★★★★ | Undo your last move and the opponent's reply | Form, cooldowns, streaks and freezes roll back too (clocks don't); the cost comes out of the Form you had before that move |
| Counter-Attack | Chess | 3 | 8 | ★ | One pawn may move two squares from anywhere this turn | Path must be clear; can't reach the 7th rank, or skip past a square an enemy pawn covers (it would dodge en passant) |
| Back from Injury (was Substitution, renamed 2026-11-14) | Chess | 4 | 12 | ★★★ | Bring one captured pawn back on your second rank | Your move that turn can't capture |
| Golden Boot (reworked 2026-11-23) | Football | 2 | 8 | ★ | Your next right answer earns double Form | Only the question's own Form is doubled (1/2/3/5, or 4 for a Hot Spot Puskás), not the quick, hat-trick or catch-up bonuses. It lasts until you get one right, and can't be bought again while it's on. It used to pay +2 Form a capture for 3 moves, which made it the most-bought power-up by far (50 buys in 6 Pawny games) while doing nothing on the board |
| Formation Change | Chess | 6 | 12 | ★★ | Swap two of your own pieces (not the king) | Not while in check, not a frozen piece, a pawn can only land on its 2nd to 5th rank; can't give check; your move that turn can't capture |
| Super-Sub | Football | 7 | 15 | ★★★★ | Upgrade a pawn to a knight | Your move that turn can't capture |
| Deadline Day (added 2026-12-26) | Football | 10 | 20 | ★★★★★ | Sign a brand-new knight onto an empty square on your own back rank | It can't land giving check; your move that turn can't capture; the longest cooldown in the game. A knight rather than a bigger piece: Super-Sub is 7 Form for about +2 pawns of material, so 10 Form for +3 fits, while a rook would decide too many games |
| Red Card | Football | 5 | 15 | ★★★ | Send off one enemy pawn (removed) | Not a pawn on its 6th or 7th rank |
| Extra Time (reworked 2026-11-23) | Chess | 6 | 14 | ★★★ | The piece you move gets a second move this turn | Neither move can capture; the second must be by the same piece, can't give check, and can be skipped. It used to be any two moves for 10 Form and a 25-move cooldown, and was used once in 18 games |

**Chess hints** (count as your power-up for the turn):

| Hint | Cost | Cooldown | Value | Effect |
| --- | --- | --- | --- | --- |
| Video Analysis (was Assistant's Flag, renamed 2026-11-14) | 1 | 3 | ★ | Highlights every square the opponent attacks |
| Scout Report | 2 | 4 | ★ | Shows the piece the opponent will most likely move next |
| Manager's Tip | 4 | 10 | ★★ | Shows the engine's best move |

## Bots

The original three bots, Freddie, Ryan and Ollie (each with Easy, Medium and Hard), were retired on 2026-11-09 at Freddie's request, leaving the Elo ladder bots below. Their names stay in game history, and any of their cups already won stay in the trophy cabinet. A saved setup that still names one of them plays Gambit Gary.

Every bot runs on Stockfish with its strength capped, then picks among the engine's top moves with its own style and mistake rate. Each has 3 to 5 trash-talk lines for each moment (game start, capture, losing a piece, opponent's wrong answer, own right and wrong answers, power-up, Hot Spot, win and loss), shown in a speech bubble at most once every two moves.

**Downloads.** The bots and the question bank are separate downloads. If one fails, the game tries again, and if it still fails it reloads the page once (the usual cause is a page left open from before a deploy, whose files no longer exist). It never quietly plays on without them: while they're missing it says so and keeps trying. (Playtest 2026-11-09: a failed download used to swap in three stand-in bots and skip every question, so Hot Spots seemed broken.) `npm run smoke` plays the built app in a real browser and checks the bot list, a bot reply, a Hot Spot question and this recovery; CI runs it on every pull request.

## The Elo ladder

Playtest round 3 (Freddie, 7 Nov 2026) added one bot at each of 400, 600, 800, 1000, 1200, 1400 and 1600 chess Elo, so there is always a next rung to beat. Each is a made-up character with a pun name; four are loosely inspired by footballers known for loving chess (Eze, Chilwell, Salah and Haaland), with no real names. Ladder bots have one strength each, so there is no level picker (the code for Easy, Medium and Hard levels was removed on 2026-11-21; games are still filed under the old "medium" key so high scores add up). Their trivia varies on purpose, so the combined rating doesn't just follow the chess.

Three more joined on 2026-11-23 (audit 2: the combined rating jumped about +300 from Pawny to Eezy and from Chillwall to Gary, and +215 from Mo to Florence). Lenny (500), Sal (900) and Barry (1300) sit in those gaps, so every step on the ladder is now about 105 to 155 combined.

| Elo | Bot | Club | Style | Trivia | Spends Form on |
| --- | --- | --- | --- | --- | --- |
| 400 | Pawny Dribbles | Stockport County | Chaotic Sunday-leaguer | 52% | Golden Boot, Counter-Attack |
| 500 | Lenny Longball | Stoke City | Balanced long-ball centre-half | 65% | Counter-Attack, Red Card, Park the Bus |
| 600 | Eezy Peasy | Crystal Palace | Chaotic flair player | 78%, goes for Screamers | Counter-Attack, Golden Boot, Manager's Tip |
| 800 | Billy Chillwall | Chelsea | Positional, parks the bus | 61% | Park the Bus, Tactical Foul, Red Card |
| 900 | Sal Safehands | Brighton & Hove Albion | Positional keeper, castles early | 73% | Park the Bus, VAR Review, Tactical Foul |
| 1000 | Gambit Gary | Leicester City | Balanced pundit | 84%, goes for Screamers | Manager's Tip, Golden Boot, Red Card |
| 1200 | Mo Mate | Liverpool | Balanced finisher | 68% | Tactical Foul, Golden Boot, Super-Sub |
| 1300 | Barry Bubbles | West Ham United | Chaotic superfan, throws everyone forward | 69%, 95% on West Ham | Counter-Attack, Golden Boot, Tactical Foul |
| 1400 | Florence Knightingale | Everton | Positional playmaker | 72% | Saves for Super-Sub and Extra Time |
| 1600 | Ragnar Rookland | Manchester City | Balanced goal machine | 47% | Saves for Extra Time and Super-Sub |

Every bot (ladder and originals) also plays the game around the chess (review bug 10 and "easy bots"):

- **It sees the evaluation.** Before deciding on a power-up, the bot takes a quick look at the position with the engine (depth 8 at most). So Park the Bus fires when it's losing, VAR Review fires when the score has swung against it since its last move, and it picks safer cards when it's well ahead.
- **It chases Hot Spots.** A move onto a Hot Spot gets a bonus worth up to 0.45 of a pawn, scaled by the bot's Puskás accuracy (a Hot Spot offers a free Puskás), so good quizzers go for them and poor ones mostly don't. On a Hot Spot every bot with a fair chance takes the free Puskás.
- **It plans power-ups with the engine** (Freddie, 2026-11-09: "the bots don't really know how to make the best of the power-ups"). The game lists every valid way to use each power-up in the real rules (`src/game/botPowers.ts`: every Red Card pawn, Super-Sub pawn, Back from Injury square, Tactical Foul target, Counter-Attack dash, the 16 most promising Formation Change swaps, Park the Bus, Extra Time, VAR). The bot plays each one out (`src/bots/planner.ts`): its best move after the power-up, a second move for Extra Time, then the engine's view of the opponent's reply with any freezes or Park the Bus in force. The same is done with no power-up, and the difference is the gain. A point of Form is worth 0.3 of a pawn (half that at 10+ Form, since the cap wastes it), so it buys the power-up with the best gain for its cost, or nothing. Everything gets a quick depth-3 look, then the best four a proper one at the bot's own depth (3 to 8), so weaker bots judge worse. Favourites get a small nudge and savers still save. Manager's Tip is worth what the bot would risk missing (how much better the top move is than the second, times the bot's mistake rate), Golden Boot the Form it expects from its next question (its accuracy times each card's Form, by how often it picks each card: about 0.8 for Rookland and Pawny up to 1.9 for Gambit Gary), and Fergie Time still fires under a minute. In `tools/playtest/powerduel.ts` (real rules, trivia included, 30 games each, planner vs old rules of thumb, same bot both sides) the planner scored 73% (Pawny), 82% (Billy Chillwall), 97% (Ryan medium, since retired), 87% (Mo Mate) and 95% (Freddie hard, since retired), taking 20 to 50 ms a turn on average. The old rules of thumb froze pieces most turns, which the no-capture rule now makes much weaker, and never used Formation Change or Back from Injury.
- **Golden Boot suits good quizzers.** It is worth about one question's Form to the bot, so only strong quizzers (Gambit Gary, Eezy Peasy) find it close to its cost of 2, and mostly buy it when it's a favourite and nothing better is on.

## Tech stack and deployment

The game is a static web app with no server: everything, including the bots, runs on the player's device, and it works offline once installed. That makes it free to host and as easy as possible to deploy. A service worker (`public/sw.js`) keeps the game, Stockfish and the fonts cached after the first visit, so it opens and plays with no signal. The question bank is split at build time (`vite.config.ts`) into the general questions plus one small file per club, so a game downloads about 170 kB of questions instead of 1.3 MB, and each look loads only its own fonts (`src/theme/fonts.ts`).

| Part | Choice | Why |
| --- | --- | --- |
| App framework | Vite + React + TypeScript | Fast to build, easy to deploy as static files |
| Chess rules | chessops | Lichess's rules library: legal moves, check, mate, draws and Chess960 castling |
| Board | Our own tap-to-move board | Each of the ten styles in themes.css dresses the same squares and pieces |
| Power-up rules | Our own layer on top of chessops (`src/game/rules.ts`) | Filters legal moves (frozen pieces), edits the board (Red Card, Super-Sub), flips turns (Extra Time, Free Kick) |
| Match engine | One reducer, `step(match, action, env)` in `src/game/match.ts` | Runs the whole match (turns, Form, power-ups, questions, Who am I?, clocks, shootout, save points) as plain data in, plain data out, so it can be tested without a browser. `useGame.ts` is only the React shell: timers, downloads, bots and sounds |
| Engine | Stockfish single-threaded WebAssembly in a Web Worker | Runs the bots and the chess hints on the device; the single-threaded build needs no special server headers |
| Install and offline | vite-plugin-pwa (manifest, icons, service worker) | "Add to Home Screen" on iPhone, an install button on Android and computers |
| Questions | JSON file bundled with the app | Works offline; the question bank thread fills it |
| Saved data | Browser storage | Settings, seen questions (so they don't repeat) and stats; no accounts |
| Tests | Vitest, plus a Playwright smoke test of the built app | Mostly the power-up rules and the match engine, which are the easiest parts to break |
| Hosting | GitHub Pages with a GitHub Action | Free and deploys on every push. Needs a public repo; for a private one, Netlify or Cloudflare Pages are free alternatives |

**Question format** the game expects, one entry per question:

```json
{
  "id": "whu-0042",
  "question": "Who scored West Ham's winner in the 2023 Europa Conference League final?",
  "options": ["Jarrod Bowen", "Michail Antonio", "Said Benrahma", "Lucas Paquetá"],
  "answer": 0,
  "difficulty": "easy",
  "topic": "West Ham moments",
  "club": "west-ham",
  "verified": true
}
```

`difficulty` is easy, medium or hard (a Puskás reuses hard questions; the data keeps the keys easy/medium/hard, which the game shows as Tap-in/Highlight/Screamer). `topic` drives the card labels, and `club` (a club id, or null for general questions) decides which club cards a player can be dealt. Only `verified` questions are shown in the game.

## Build order and open questions

Each step ends with something playable on a phone, so the game can be tested with mates from the first milestone.

1. **Playable chess.** Board, rules, Pass and Play, installable and hosted.
2. **Trivia and Form.** Triggers, the three-card pick, rewards, penalties and Hot Spots, using the question bank.
3. **Power-ups and chess hints.** The tables above, with tests for every rule.
4. **Bots.** Stockfish in the browser, then the three personalities and their trash talk.
5. **Theme and polish.** Claret-and-blue board, commentary, sounds, Penalty Shootout.

**Open questions for Freddie, Ryan and Ollie:**

- [x] ~~chess.com or Lichess usernames and catchphrases for their bots~~ (their bots were retired on 2026-11-09)
- [x] Question timer: 10 seconds, with the chess clock running (playtest round 3); the clock stops on the result screen (2026-11-22)
- [x] Bot questions show as a one-line summary under the board, never a cover over it (audit 2026-11-22)
- [x] Hot Spot bonus rounds use each player's own club
