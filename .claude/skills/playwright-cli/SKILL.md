---
name: playwright-cli
description: Drive a real browser with playwright-cli via Bash. Use for UI checks, bug repro, flow exploration. Replaces the Playwright MCP.
allowed-tools: Bash(playwright-cli:*)
---
- `playwright-cli open <url>`, `goto <url>`, `close`. Headless by default; `-s=name` for a named session.
- Find before snapshot: `find <text>` or `find --regex <re>` returns matching nodes with refs. `snapshot --depth=N` or `snapshot <ref>` only when `find` is not enough.
- Act by ref: `click <ref>`, `fill <ref> <text> [--submit]`, `type <text>`, `press <key>`, `select <ref> <val>`, `check <ref>`, `hover <ref>`.
- Read state: `eval <js> [ref]`. Never dump the page.
- Screenshot only for visual bugs: `screenshot --filename=<path>`. Never to confirm a click.
- Fixed flows: write a Playwright test, run `npx playwright test`, read pass/fail only.
- Full command list: `playwright-cli --help`.
