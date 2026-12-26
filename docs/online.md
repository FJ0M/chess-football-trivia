# Online play

Two people play on their own phones. One taps **Play → Play online → Invite a mate**, picks the rules and sends the link. Whoever opens the link types a name, picks a club and joins: no accounts or passwords. The link only works once; after that, each phone keeps a private token for its seat (in `localStorage`, `cft.online.v1`).

## Two ways to play

- **Live**: both at once, with a chess clock if you like. If a phone locks, loses signal or leaves the match, the clocks and question timers stop until it's back ("Waiting for Ryan to come back").
- **Taking turns**: no chess clock. Make a move whenever you're free; the match waits. **Play online** lists your matches with "Your move" first. Timers only run while the player whose turn it is has the match open.

Online only, a "Who am I?" has a timer again: a new clue every 15 seconds (`ONLINE_CLUE_MS` in `src/game/match.ts`), and after the fifth it's a knight. Otherwise one player could hold the other up for ever.

## How it works

- `server/src/index.ts`: the Cloudflare Worker and the `Room` Durable Object (one per match). It keeps the match in Durable Object storage and talks to both phones over WebSockets. It sleeps between moves to stay inside Cloudflare's free plan: the sockets use WebSocket hibernation, the phones' pings are answered without waking it, and instead of ticking the clocks it sets an alarm for the next moment something is due (a flag falling, a question running out, the next clue, the countdown seconds; see `Host.nextDue`). It only saves when the match changes. During a live match it also wakes every 20 seconds to drop phones that have gone quiet, so the clocks stop. Matches untouched for 45 days are deleted.
- `src/online/host.ts`: the match as the server runs it (no Cloudflare code, so it's unit tested in `host.test.ts`). It runs the same match engine as every other game (`step()` in `match.ts`), checks every action is from the player whose turn it is, and handles pausing.
- `src/online/protocol.ts`: the messages, and `redact()`: each phone gets the match **without the right answer** while a question, penalty or "Who am I?" is open, and without clues not yet read out. The server deals the questions and checks the answers, so nobody can peek.
- `src/online/useOnlineGame.ts`: the app side, with the same shape as `useGame`, so the match screen (`MatchView` in `GameScreen.tsx`) is shared. It reconnects by itself (ping every 10 seconds; a line silent for 30 seconds is dropped and reopened).
- Manager's Tip and Scout Report need the chess engine, which runs on the phone of whoever used them: the server asks that phone and waits.
- Questions you've already had on your phone are sent when you make or join a match, so they don't come up again.

## Your-move notifications

**Play online → Your-move alerts → Turn on.** The server sends a notification when it becomes your move (or your kick, or your question), when your mate joins, offers a draw or asks for a rematch, and at full time, but only while you don't have the match open. Tapping it opens the match.

- iPhone and iPad: web apps only get notifications from the Home Screen (iOS 16.4 or later). In Safari the app says so: Share → Add to Home Screen, then open it from there and turn alerts on. The Home Screen app keeps its own storage, so matches started in Safari stay in Safari.
- The messages are encrypted for the phone (RFC 8291) and signed with the server's VAPID key (RFC 8292), all with WebCrypto in `src/online/webpush.ts`. The encryption test is the RFC's own worked example. The keys are made once and kept by the `Ledger` Durable Object.
- Each seat keeps up to four phones' subscriptions; one the push service says has gone is dropped.

## Draws and rematches

- **Offer draw** asks your mate on their phone (Accept / No thanks). The offer lapses when a move is made. With trivia on, an agreed draw goes to a Penalty Shootout, as in Pass and Play.
- At full time, **Rematch**: once both ask, a new match starts with the same rules and colours swapped (a new Chess960 position if it's Chess960), and both phones go straight to it.

## Head to head

The server keeps a running score for each pair of players, by **name** (capitals, accents and spaces don't matter): wins each and draws, across every online match, live or taking turns. It shows at full time and on Play online. Because there are no accounts, names are what tie matches together: play under the same names and it carries on, whichever phone or browser you use (Safari or the Home Screen app). A different name starts a new score, and anyone else playing under the same two names would add to it.

Online games go in Game history with their replay. They don't change your ratings or badges (those are for games against the bots).

## Hosting

Cloudflare's free plan covers it (Durable Objects on the SQLite backend). The deploy workflow (`.github/workflows/deploy.yml`) deploys the server first, reads its `workers.dev` address from the deploy, and builds the app with it as `VITE_ONLINE_URL`. Without the two secrets the server step is skipped and **Play online** says it isn't switched on yet.

One-off setup in Cloudflare: open Workers & Pages once (and pick a `workers.dev` subdomain if asked), create an API token from the **Edit Cloudflare Workers** template, and add it plus the account ID as the repo's Actions secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.

