# Skills catalogue site

The website for the skills in `../skills`. Static HTML rendered at build time from React and StyleX, with small scripts for search, the mobile menu, copy buttons and tabs. The Insights tab is the only part that runs React in the browser, and it loads when the tab is opened.

## Commands

```bash
npm ci
npm run dev            # dev server
npm run build          # dist/ and .vercel/output/
npm run preview        # serve the build with the API on http://localhost:4173
npm run preview:worst  # worst-case, one-skill and empty catalogues on http://localhost:4174
npm run check          # skills, typecheck (tsgo), lint, source rules, tests, models, build
npm test               # rate limit tests against a fake Redis
npm run lighthouse     # 100 in every category, mobile and desktop
```

The build reads every `SKILL.md`, embeds it with a small sentence model to work out related skills and keywords, and writes the pages, the search index and three API functions.

## Install counts

`/api/install`, `/api/view` and `/api/insights` are Vercel Functions that keep counters in Upstash Redis. They read `KV_REST_API_URL` and `KV_REST_API_TOKEN` (or `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`). Without them the site still works and the Insights tab says counting is off.

Installs and page views are capped per skill: 20 installs a minute and 2,000 a day, 120 views a minute and 20,000 a day. One caller is also capped per skill: 3 installs a minute and 10 a day, 10 views a minute and 100 a day. A request past a cap gets a 429 and is not counted.

Stored per skill: installs per day, installs per agent, installs per package version, page views per day, and the first and last install time. No IP address is stored or logged. To cap one caller, the API makes a keyed hash (HMAC-SHA-256 with a server secret) of the calling address and the date, keeps the first 16 characters as a counter name, and lets that counter expire within two days. The hash changes every day and is never written to the logs. Each request writes one JSON line to stdout.

## Rules the checks enforce

- Styles use StyleX `defineVars` tokens. `defineConsts` is allowed for media queries only. Numbers live only in `*.stylex.ts`, `*.tokens.ts` and `*.tla.ts` files.
- Code is grouped by feature under `src/features/<name>` and imported through `#features/<name>`. Code used by every feature is in `src/shared` and may not import a feature. `src/app` puts the pages together.
- No comments, no `any`, no `as` casts other than `as const`, no non-null `!`.
- Each state machine ends its `switch` with a `never` check, and has a tla-ts model beside it (`*.tla.ts`). Search ranking, glyph drawing, event validation, counting and the rate limit have models too.
- A skill by another author must name its licence and source; an MIT one must carry its `LICENSE` file. No skill may have a `references` folder.
