---
paths:
  - "public/**/*.{html,css,js}"
  - "src/**/*.css"
---
# UI verification
A UI change is not done until it has been checked in a real browser.
- Use the `playwright-cli` skill (Bash) against http://localhost:3001. It returns a text summary only.
- Run `npm run css` first so new classes are in the stylesheet.
- Desktop first: check at 1280px. A mobile (375px) check is optional.
- Screenshot only for visual bugs, once after the edit. Never to confirm a click or navigation.
- Read state with `playwright-cli find` or `eval`. Snapshot only when no ref is known.
- Record the checks and results in the PR body and an issue comment.
