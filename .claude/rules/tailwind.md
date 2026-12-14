---
paths:
  - "**/*.{vue,html,css,tsx,jsx}"
  - "**/tailwind.config.*"
---
# Tailwind
- Use the project's theme tokens (colors, spacing, fonts in the Tailwind config or `@theme`). No arbitrary values like `w-[37px]` or hex colors unless no token fits; then add a token.
- Mobile first: base classes for small screens, `sm:`/`md:`/`lg:` to widen.
- Repeated class groups become a component, not `@apply` everywhere.
- Keep the class order the repo uses (prettier-plugin-tailwindcss if installed).
- Check the Tailwind major version before using syntax (v3 config vs v4 CSS-first); use context7 if unsure.
