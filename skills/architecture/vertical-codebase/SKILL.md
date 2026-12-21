---
name: vertical-codebase
description: Structure a frontend codebase in verticals, grouped by what the code does instead of by technical layer (components, hooks, utils, types). Use when starting a project, adding a feature, deciding where a file belongs, splitting up a shared folder, or reviewing a pull request that adds to a top-level components, hooks, utils, types or constants directory.
metadata:
  category: architecture
  tags: architecture, structure, react, typescript, boundaries, colocation
  source: https://tkdodo.eu/blog/the-vertical-codebase
---

# Vertical codebase

Group code by what it does, not by what it is. The idea and the terms come from Dominik Dorfmeister's article [The Vertical Codebase](https://tkdodo.eu/blog/the-vertical-codebase). Read it once; this skill is the working version.

A horizontal split puts `useTheme` next to `useTodo` and far from `ThemeProvider`. The only thing files in `components/` share is that they are components. A vertical is a folder that holds everything one piece of functionality needs: its components, hooks, state, types, constants, styles, data and tests, side by side.

## When to use

- Starting a project or adding a feature.
- A change to one feature means opening four folders.
- Someone is about to add a file to a top-level `components/`, `hooks/`, `utils/`, `types/`, `lib/` or `constants/` directory.
- A "shared" folder has grown files that only one feature uses.

## The rules

1. **Code that changes together lives together.** A component's props, its query options, its state machine and its styles sit next to it, not in a folder named after their file type.
2. **Name folders for what the code does.** `src/navigation/`, `src/practice-areas/`, `src/billing/`. Never `src/components/`, `src/hooks/`, `src/utils/`, `src/types/`.
3. **Start from routes and pages.** A `/dashboard` page is a vertical. If its widgets grow, or another route starts using them, `widgets` becomes its own vertical.
4. **Shared code is its own vertical.** Something used by several verticals is not "shared utils"; it is a thing with a name. A page-filter bar used on five pages is the `page-filters` vertical.
5. **Reusable UI with no domain knowledge goes in the design system.** One top-level `design-system/` vertical holds tokens, primitives and patterns. It never imports from a product vertical.
6. **Every vertical has a public interface.** One `index.ts` exports what other verticals may use. Everything else is private. Deep imports across verticals are an error.
7. **Enforce the boundaries with tooling.** Rules that live only in a document decay. Use lint rules (`no-restricted-imports`, `eslint-plugin-boundaries`, or the `import` plugin's `no-internal-modules`), or give each vertical its own workspace package with an `exports` field.

## Layout

```
src/
  app/                  entry, routing, providers; depends on verticals, nothing depends on it
  design-system/        tokens, primitives; no product knowledge
  navigation/
    index.ts            public interface
    header.tsx
    mobile-menu.tsx
    menu-machine.ts
    menu-machine.tla.ts
    navigation-items.ts
  practice-areas/
    index.ts
    practice-area-grid.tsx
    practice-areas.ts
  contact/
    index.ts
    contact-links.ts
```

Inside a vertical, keep files flat until there are enough of them to need grouping, then group by sub-feature, never by file type.

## Deciding where a file goes

Ask these in order and stop at the first yes.

1. Does only one vertical use it? It goes in that vertical, private.
2. Is it generic UI with no product meaning (button, badge, token)? `design-system/`.
3. Do several verticals use it and does it have a name a product person would recognise? It is its own vertical.
4. Do several verticals use it and it has no such name? Look again. It is usually two things that happen to look alike; duplicate it in both verticals until the real shape shows.

A `utils` folder is a sign that step 3 or 4 was skipped.

## Dependency direction

- `app` may import from any vertical's `index.ts`.
- A product vertical may import from `design-system` and from another product vertical's `index.ts`.
- `design-system` imports nothing from product verticals.
- No cycles between verticals. If two verticals need each other, the shared part is a third vertical.

## Migrating a horizontal codebase

1. List the routes. Each one is a candidate vertical.
2. For every file in `components/`, `hooks/`, `utils/` and `types/`, find its importers. One importing area means it moves there.
3. Delete what nothing imports. Generated component kits usually leave many unused files.
4. Move one vertical at a time, add its `index.ts`, and turn on the boundary lint rule for it before starting the next.
5. Remove the empty horizontal folders so nobody adds to them again.

## Trade-offs to state out loud

- Choosing the vertical is a judgement call, not a lookup. Expect to move things as the product changes.
- Private code can be reimplemented by another team. That is cheaper than accidental coupling, but it needs people to talk.

## Checklist

- [ ] No top-level folder is named after a file type.
- [ ] Every vertical has one `index.ts`, and cross-vertical imports go through it.
- [ ] A lint rule or package boundary fails the build on a deep import.
- [ ] `design-system` has no import from a product vertical.
- [ ] Nothing is exported that no other vertical uses.
- [ ] Tests, models and styles sit beside the code they cover.
