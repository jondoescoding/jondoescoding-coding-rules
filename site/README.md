# Skills catalogue site

The website for the skills in `../skills`. Static HTML rendered at build time from React and StyleX, with small scripts for search, the mobile menu, copy buttons and tabs. The Insights tab is the only part that runs React in the browser, and it loads when the tab is opened.

## Commands

```bash
npm ci
npm run dev            # dev server
npm run build          # dist/ and .vercel/output/
npm run preview        # serve the build with the API on http://localhost:4173
npm run preview:worst  # worst-case, one-skill and empty catalogues on http://localhost:4174
npm run check          # skills, typecheck, lint, source rules, models, build
npm run lighthouse     # 100 in every category, mobile and desktop
```

The build reads every `SKILL.md`, embeds it with a small sentence model to work out related skills and keywords, and writes the pages, the search index and three API functions.

## Install counts

`/api/install`, `/api/view` and `/api/insights` are Vercel Functions that keep counters in Upstash Redis. They read `KV_REST_API_URL` and `KV_REST_API_TOKEN` (or `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`). Without them the site still works and the Insights tab says counting is off.

Stored per skill: installs per day, installs per agent, installs per package version, page views per day, and the first and last install time. No IP address or other personal data is stored or logged. Each request writes one JSON line to stdout.

## Rules the checks enforce

- Styles use StyleX tokens. Numbers live only in `*.stylex.ts`, `*.tokens.ts` and `*.tla.ts` files.
- No comments. Code is grouped by feature under `src/<name>` and imported through `#name`.
- Each piece of stateful browser logic is a state machine with a tla-ts model beside it (`*.tla.ts`).
