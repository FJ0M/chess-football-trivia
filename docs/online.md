# Online play

Two people play on their own phones. One taps **Play → Play online → Invite a mate**, picks the rules and sends the link. Whoever opens the link types a name, picks a club and joins: no accounts or passwords. The link only works once; after that, each phone keeps a private token for its seat (in `localStorage`, `cft.online.v1`).

## Two ways to play

- **Live**: both at once, with a chess clock if you like. If a phone locks, loses signal or leaves the match, the clocks and question timers stop until it's back ("Waiting for Ryan to come back").
- **Taking turns**: no chess clock. Make a move whenever you're free; the match waits. **Play online** lists your matches with "Your move" first. Timers only run while the player whose turn it is has the match open.

Online only, a "Who am I?" has a timer again: a new clue every 15 seconds (`ONLINE_CLUE_MS` in `src/game/match.ts`), and after the fifth it's a knight. Otherwise one player could hold the other up for ever.

## How it works

- `server/src/index.ts`: the Cloudflare Worker and the `Room` Durable Object (one per match). It keeps the match in Durable Object storage, ticks the clocks four times a second while they run, and talks to both phones over WebSockets. Matches untouched for 45 days are deleted.
- `src/online/host.ts`: the match as the server runs it (no Cloudflare code, so it's unit tested in `host.test.ts`). It runs the same match engine as every other game (`step()` in `match.ts`), checks every action is from the player whose turn it is, and handles pausing.
- `src/online/protocol.ts`: the messages, and `redact()`: each phone gets the match **without the right answer** while a question, penalty or "Who am I?" is open, and without clues not yet read out. The server deals the questions and checks the answers, so nobody can peek.
- `src/online/useOnlineGame.ts`: the app side, with the same shape as `useGame`, so the match screen (`MatchView` in `GameScreen.tsx`) is shared. It reconnects by itself (ping every 10 seconds; a line silent for 30 seconds is dropped and reopened).
- Manager's Tip and Scout Report need the chess engine, which runs on the phone of whoever used them: the server asks that phone and waits.
- Questions you've already had on your phone are sent when you make or join a match, so they don't come up again.

Online games go in Game history with their replay. They don't change your ratings or badges (those are for games against the bots).

## Hosting

Cloudflare's free plan covers it (Durable Objects on the SQLite backend). The deploy workflow (`.github/workflows/deploy.yml`) deploys the server first, reads its `workers.dev` address from the deploy, and builds the app with it as `VITE_ONLINE_URL`. Without the two secrets the server step is skipped and **Play online** says it isn't switched on yet.

One-off setup in Cloudflare: open Workers & Pages once (and pick a `workers.dev` subdomain if asked), create an API token from the **Edit Cloudflare Workers** template, and add it plus the account ID as the repo's Actions secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.

## Not yet

- A notification when it's your move in a taking-turns match (Web Push; on iPhone it needs the app added to the Home Screen).
- Offering a draw online, and a rematch button.
