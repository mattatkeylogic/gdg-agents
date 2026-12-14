# gdg-agents demo
Tiny orders app for a Claude Code subagent demo. Keep it small and readable.

## Stack
- Node 22+, Express, better-sqlite3 (SQLite), Tailwind v4 (CLI build), plain HTML/JS in `public/` (no framework)
- CSS source: `src/input.css` (theme tokens in `@theme`) builds to `public/style.css` (generated, gitignored)
- DB file: `./data/orders.db` (created by `npm run seed`, or on first start if missing)
- Logs: one JSON line per request; errors print a stack trace. The server always appends them to `./server.log` (and prints them), however it is started
- DB tables: `orders` (50k rows; `notes` is NULL on every 5th order) and `order_items` (~4.3M rows, no index on `order_id`)

## Commands
- Install: `npm install`
- Seed (50k orders + ~4.3M order items, deterministic, wipes db, ~2s): `npm run seed`
- Run (demo default): `npm run dev:log` (builds CSS first) then http://localhost:3001
- Rebuild CSS after changing classes: `npm run css` (or `npm run css:watch`)

## Agents
- Repo agents in `.claude/agents/`: `ticketer`, `log-reader`, `ui-designer`.
- Global agent in `~/.claude/agents/`: `sqlite-optimizer`

## Rules and skills
- Repo rules in `.claude/rules/`: `tailwind` (frontend files) and `ui-verification` (path-scoped to `public/`, `src/`).
- Repo skill in `.claude/skills/playwright-cli/`: browser checks at http://localhost:3001.
- UI work is done only after a browser check; put the results in the PR and issue comment.

## Ticket workflow
- Work is ticket-driven. Tickets are GitHub issues in this repo (`gh`). No ticket files.
- Only `ticketer` creates issues: one per problem, label `owner:<agent>`.
- Route each issue to its owner agent. The owner works on `fix/<issue#>-slug`, verifies (`curl`, `EXPLAIN QUERY PLAN` or `playwright-cli`), then opens a PR with `gh pr create` (body has `Fixes #N`) and comments the evidence on the issue.
- Smallest change that fixes the issue.

## Git
- Commit and push only on `fix/*` branches, and only while working an issue. Never commit to main, never force-push, never merge PRs; the user merges.
- `.claude/settings.json` allows only commits, new `fix/*` branches, pushes to `fix/*`, opening PRs, and filing or commenting on issues. Pushing to main, force-push, merge, close and delete are denied; the user does those.
