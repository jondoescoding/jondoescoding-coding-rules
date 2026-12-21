---
name: skullet
description: Build loading states with Skullet, which measures the real content and draws a skeleton in exactly that shape so nothing moves when data arrives. Use when adding a loading state, a skeleton, a Suspense fallback, a refetch indicator, or an empty or error state to a React, Vue, Svelte or plain HTML interface, and when a loading state causes layout shift.
metadata:
  category: loading-states
  tags: loading, skeleton, suspense, layout-shift, react, vue, svelte
  source: https://github.com/lochie/skullet
---

# Skullet

[Skullet](https://skullet.lochie.me/) (npm package `skullet`, MIT, by Lochie Axon) renders your content from sample data out of sight, measures every line of text, image and control, and draws a skeleton over that exact shape. Because the skeleton takes the space the content will, the page does not shift when the data lands.

The library is young and its API moves. Check the installed version's README before writing code against it.

## When to use

- Any view that waits on data: a fetch, a lazy chunk, a streamed promise.
- Replacing hand-drawn skeleton components that drift from the real layout.
- A loading state that causes layout shift.
- Not for static content. A page with no async data has no loading state; do not add one.

## Install

```sh
npm i skullet
```

Entry points: `skullet/react`, `skullet/vue`, `skullet/svelte`, `skullet/element` (web component), `skullet` (vanilla `Reveal`), and `skullet/styles.css`.

## React

Pass the data and render from it. It is loading while `data` is `null` or `undefined`.

```tsx
import { Skeleton } from "skullet/react";

<Skeleton data={user} sample={SAMPLE_USER} id="profile" label="Loading profile">
  {(user) => <Card user={user} />}
</Skeleton>;
```

| Prop | Use |
| --- | --- |
| `data` | Loading while empty; passed to `children` once present. |
| `sample` | Stands in for `data` to draw the first skeleton. Always give one for data-driven content. |
| `loading` | Forces the skeleton over existing data, for a refetch. |
| `id` | Remembers the skeleton's shape across visits. Give every skeleton a stable one. |
| `label` | Read to screen readers while loading. |
| `error` / `empty` / `emptyMessage` | The other two states; set them so every state has a view. |
| `onReveal` | Called once content has replaced the skeleton. |

With Suspense, use `SkeletonSuspense` and pass the sample-rendered component as `skeleton`.

## Rules

1. **One component, two renders.** The skeleton is the real component rendered with sample data. Never write a second "skeleton version" of a component.
2. **Sample data matches real data in shape and length.** Same number of rows, similar string lengths. In development Skullet logs a sample to paste when one is missing.
3. **Model the request as a union.** `idle | loading | ready | empty | failed`, and map each variant to a prop. No boolean pairs like `isLoading && !error`.
4. **Let fast loads skip the skeleton.** The default `smart` reveal holds a skeleton back for 150ms, so a quick response never flashes one. Do not add your own delay timers.
5. **Theme with tokens.** Set `--skullet-base`, `--skullet-highlight` and `--skullet-radius` from the design system's tokens, through `SkulletProvider` or plain CSS.
6. **Load it with the feature.** Import Skullet inside the lazily loaded part of the page that needs it, so pages without loading states do not pay for it.

## Provider

```tsx
import { SkulletProvider } from "skullet/react";

<SkulletProvider mode="dark" theme={theme} reveal="smart" nonce={nonce}>
  <App />
</SkulletProvider>;
```

`nonce` goes on the inline script and styles for a Content Security Policy. `reveal` is `smart`, `together`, `sequence` or `sweep`.

## Accessibility

A loading region is `aria-busy`, and its skeleton is hidden from screen readers and `inert`. Pass `label` so something is announced. Animation stops under `prefers-reduced-motion` without extra work.

## Verify

- Add `?skullet-debug` to the URL, or pass `debug` to the provider. Each reveal is outlined and reports whether content moved when it arrived.
- Throttle the network and record layout shift across the load. The target is zero shift from the skeleton to the content.
- Check the error and empty states by forcing them, not by waiting for a real failure.

## Checklist

- [ ] Every async view is wrapped once, with `sample`, `id` and `label`.
- [ ] No hand-written skeleton components remain.
- [ ] Loading, ready, empty and failed each render something deliberate.
- [ ] Skeleton colours and radius come from design tokens.
- [ ] Layout shift between skeleton and content measures zero.
