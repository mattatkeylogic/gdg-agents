# gdg-agents: ticket-driven Claude subagents demo

A tiny orders app (Express + SQLite + Tailwind) with three planted problems. Claude plans, the `ticketer` agent files GitHub issues, and specialist agents fix them and open PRs. Everything runs locally; GitHub holds the tickets.

## 1. Setup (follow along)
Prereqs: Node 22+, git, [Claude Code](https://claude.com/claude-code), the GitHub CLI (`gh`), and `playwright-cli` for the UI checks.

The repo must be on GitHub and `gh` logged in, because tickets are issues and fixes are PRs:

```bash
gh auth login
gh repo fork mattatkeylogic/gdg-agents --clone && cd gdg-agents   # your own copy; tickets and PRs go there
gh repo set-default                                         # pick your repo
npm install
npm run seed          # 50k orders into data/orders.db
npm run dev:log       # builds CSS, then http://localhost:3001; logs also go to server.log
```

Note: during the demo the agents commit and push, but only on `fix/*` branches. They never touch `main` and never merge.

### Repo agents vs global agents
- **Repo agents** live in `.claude/agents/` and only load when Claude Code runs in this repo. They ship with the code: `ticketer`, `log-reader`, `ui-designer`.
- **Global agents** live in `~/.claude/agents/` and load in every project. `sqlite-optimizer` is deliberately not in this repo: it's a global agent, so it works on any SQLite project. You need it in your `~/.claude/agents/`.
- Both load together. Nothing is overwritten. If two agents share a name, the repo agent wins inside this repo.

### Repo rules and skills
- **Rules** in `.claude/rules/` load automatically when matching files are touched (set by `paths` in their frontmatter): `tailwind` (frontend standards, mobile first, theme tokens; copied from my global `~/.claude/rules/`) and `ui-verification` (check UI changes in a real browser).
- **Skills** in `.claude/skills/<name>/SKILL.md` are procedures loaded on demand, by `/<name>` or when an agent needs them: `playwright-cli` (copied from my global `~/.claude/skills/`) drives a real browser to check the UI at desktop and mobile widths (app runs at http://localhost:3001).

In a second terminal, open Claude Code in this repo:

```bash
cd gdg-agents
claude
```

Run `/agents` to confirm you see `ticketer`, `sqlite-optimizer`, `log-reader` and `ui-designer` (`sqlite-optimizer` comes from your global agents).

## 2. Demo script
Open http://localhost:3001, search "Smith", click a few "Summary" buttons, shrink the browser to phone width. Then paste this into Claude Code:

> Our demo shop has three customer complaints. Searching orders by customer name takes way too long. Clicking "Summary" on some orders shows an error instead of text. And the orders table is unusable on a phone, with no loading or empty state while a search runs. Use the ticketer agent to file one GitHub issue per problem, labeled with the agent that should own it (sqlite-optimizer, log-reader, ui-designer). Then work through the issues one at a time using the owner agent for each: fix it on a fix/ branch, verify it, and open a PR for each once verified. Tell me which agent did what.

Expected GitHub issues (label `owner:<agent>`), each ending in a PR with `Fixes #N`:

| Issue | Owner agent | What the agent finds |
|-------|-------------|----------------------|
| Speed up customer search | `sqlite-optimizer` | `EXPLAIN QUERY PLAN` shows a full SCAN; a leading-wildcard `LIKE` and a per-row count query (N+1) in `GET /api/orders` |
| Fix 500 on order summary | `log-reader` | Stack trace in `server.log`: `notes` is NULL for some orders (try id 37) |
| Make orders table usable on mobile | `ui-designer` (spec, then builds), verified with `playwright-cli` | Fixed-width table clipped on phones, no loading, empty or error state |

Wrap up: ask "which agents ran and what did each one change?" and show the issues, PRs and their evidence comments. Merge the PRs yourself.

## 3. Reset the demo
```bash
git switch main
gh pr list --state open                    # close each: gh pr close <n> --delete-branch
gh issue list --state open                 # close each: gh issue close <n>
git branch --list 'fix/*'                  # delete: git branch -D <name>
git checkout . && git pull                 # drop local changes, sync main
npm run seed                               # wipe and re-seed the database
rm -f server.log
```
If you already merged the fixes, revert the merge commits (or re-fork) to bring the bugs back.
