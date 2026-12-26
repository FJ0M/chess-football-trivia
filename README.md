# They Think It's Checkmate…

A chess game where football trivia (the Premier League from 2000/01, plus questions about the club you support) earns you Form to spend on power-ups. Play the ten ladder bots, a league season, pass and play on one device, or a mate online. Built as an installable web app (PWA) for phone, tablet and computer.

- [Game design](docs/game-design.md)
- [Research: existing chess x trivia games](https://claude.ai/artifact/288D72mj429RgxhCALFLa8)
- [Visual style, sound and music](docs/visual-style.md)
- [Bots, their ratings and the playtest](docs/bots.md)
- [Online play](docs/online.md)

## Run it

```sh
npm install
npm run dev     # local dev server
npm test        # unit tests
npm run build   # production build in dist/
```

Pushes to `main` deploy to GitHub Pages through `.github/workflows/deploy.yml` (turn on Pages with "GitHub Actions" as the source in the repo settings).


### Online play

The online server lives in `server/` (a Cloudflare Worker with a Durable Object per match). To run both locally:

```sh
cd server && npm install && npx wrangler dev   # http://127.0.0.1:8787
npm run dev                                    # the app finds the local server in dev
```

On every push to `main` the deploy workflow also deploys the server, once the repo has the `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` secrets. See [docs/online.md](docs/online.md).
