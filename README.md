# gdg-agents: ticket-driven Claude subagents demo

A tiny orders app (Express + SQLite + Tailwind) with three planted problems, used as a live demo. Claude plans, the `ticketer` agent files GitHub issues, and specialist agents fix them and open PRs.

## Dependencies
- Node 22+, Express 5, better-sqlite3, Tailwind CSS v4
- [Claude Code](https://claude.com/claude-code)
- GitHub CLI (`gh`)
- `playwright-cli`

## What's inside
- **Repo agents** (`.claude/agents/`, load only in this repo): `ticketer`, `log-reader`, `ui-designer`.
- **Global agent** (`~/.claude/agents/`, loads in every project): `sqlite-optimizer`. It is deliberately not in this repo. If a repo agent and a global agent share a name, the repo one wins here.
- **Rules** (`.claude/rules/`): `tailwind`, `ui-verification`.
- **Skill** (`.claude/skills/`): `playwright-cli`.

## Demo prompt
> Our demo shop has three customer complaints. Searching orders by customer name takes way too long. Clicking "Summary" on some orders shows an error instead of text. And the orders table is a mess: the header covers the first rows, columns overlap, and the Summary buttons are barely visible. Use the ticketer agent to file one GitHub issue per problem, labeled with the agent that should own it (sqlite-optimizer, log-reader, ui-designer). Then work through the issues one at a time using the owner agent for each: fix it on a fix/ branch, verify it, and open a PR for each once verified. Tell me which agent did what.

| Issue | Owner agent |
|-------|-------------|
| Speed up customer search | `sqlite-optimizer` |
| Fix 500 on order summary | `log-reader` |
| Fix broken orders table layout | `ui-designer` |
