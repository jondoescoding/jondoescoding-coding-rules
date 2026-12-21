---
name: tla-ts
description: Formally verify TypeScript state machines and stateful logic with tla-ts, which transpiles TypeScript to TLA+ and model checks every reachable state. Use when writing or changing a reducer, a state machine, a workflow, a retry or queue, or any code with more than one state variable; when a bug only shows up in a certain order of events; and when wiring model checks into pre-commit hooks or CI.
metadata:
  category: verification
  tags: formal-verification, tla-plus, typescript, state-machines, testing, ci
  source: https://github.com/aidenybai/tla-ts
---

# tla-ts

[tla-ts](https://github.com/aidenybai/tla-ts) (npm package `tla`) turns a TypeScript file into a TLA+ module and model checks it. It calls every action from every reachable state with every value its parameter types allow, and stops at the first state that breaks a rule, printing the calls that got there.

The rules of what tla-ts checks change between versions. Before writing a model, read `https://tla-ts.com/llms.txt` and the pages it links. The upstream project also ships its own skill: `npx skills add aidenybai/tla-ts --skill tla`. This skill covers how to design code so it can be checked, and how to keep the check running.

## When to use

- A reducer, state machine or workflow is being written or changed.
- State has more than one variable and some combinations must never happen.
- A bug depends on the order of events: double submit, close while opening, edit during save.
- The project needs model checks in hooks and CI.

## How tla-ts reads a file

| In the file | Meaning |
| --- | --- |
| Top-level `let` | A state variable. With a value it starts there; without one it starts at every value of its type. |
| Exported function that assigns to state | An action. Called from every state with every argument its types allow. |
| Early `return` at the top of an action | A guard. A call that changes nothing is not a step. |
| Exported function, no parameters, returns `boolean` | An invariant. Must return `true` in every state. |
| Exported function returning anything else | A check. Must not throw in any state. |
| Function that is not exported | A helper. Runs only when an exported function calls it. |

Parameter types are the bounds: a union of literals takes each literal, `boolean` takes both values, `number` takes -3 to 3, `string` takes `""`, `"a"` and `"b"`. Put the boundary values of the real code into the types as literals.

## Design code so it can be checked

1. **Write state as a discriminated union.** One `tag` field, one variant per state. Impossible combinations cannot be built.
2. **Write the transition as a pure function.** `transition(state, event): State`, with an exhaustive `switch` and no I/O. The component calls it; the model calls the same function.
3. **Keep effects out.** Timers, fetches and DOM calls happen in the shell around the machine, driven by the state it returns.
4. **Split at every point another event can arrive.** An `async` function runs as one step in the model. Model it as `begin` and `finish` actions so an event can land in between.

## Write the model

Put the model next to the code as `[name].tla.ts`. It holds the state in top-level `let`s, imports the real transition function, and exports one action plus the invariants.

```ts
import { initialMenu, transition, type MenuEvent, type MenuState } from "./menu-machine.ts";

let menu: MenuState = initialMenu;
let last: MenuEvent | null = null;

export const send = (event: MenuEvent) => {
  menu = transition(menu, event);
  last = event;
};

export const navigateCloses = () => last !== "navigate" || menu.tag === "closed";
```

Keep the state in the model file. State held in a `let` inside an imported file is still explored, but the trace prints it as `heap = 995` instead of naming it.

## Run it

```sh
npx tla "src/**/*.tla.ts" -noTE
```

- `-noTE` stops it writing trace-exploration files into the repo.
- Exit status 0 is a pass; 12 is an invariant violation; any other non-zero status is a failure too.
- A pass ends with `Model checking completed. No error has been found.` and a count of distinct states. Read the count: a model with one distinct state checked nothing.
- A parse error, a skipped export or an unfinished search is not a pass.

### Setup that the docs leave implicit

- The package needs ES modules. Set `"type": "module"` in `package.json`, or the run fails with `SyntaxError: Unexpected token 'export'`.
- Imports need the `.ts` extension, or a `tsconfig.json` with `"moduleResolution": "bundler"`. With extensions in imports, set `"allowImportingTsExtensions": true`.
- As of version 0.0.24 the CLI fails on Windows paths (`TlaStackLimitError` or `Can't read C:\...`). Run it on Linux, macOS or WSL. For a Windows machine, wrap the command so hooks call it through `wsl`.

## Read a failure

```text
Error: Invariant noOverdraft is violated.
State 1: <Initial predicate>
State 2: <transfer("bob","alice",1) ...>
State 3: <transfer("bob","alice",2) ...>
```

The first line names the rule. Each state names the call that produced it, with arguments. Map every call back to the code, then decide which of three things is wrong: the code, the model, or the rule. Fix the code and add a regression test for the trace.

## Keep it honest

- Never weaken an invariant, narrow a type or add a guard to the model to make a run pass.
- A pass covers the explored bounds only. Say which bounds were used.
- State must stay finite. A counter with no ceiling is rejected; bound it in the code, not just the model.
- Rendering code, styling and anything without state is outside what a model checker says anything about. Cover those with types, lint and visual checks, and say so.

## Hooks and CI

```yaml
# lefthook.yml
pre-push:
  commands:
    models:
      run: npm run verify:models
```

```yaml
# .github/workflows/ci.yml
- run: npx tla "src/**/*.tla.ts" -noTE
```

The command exits non-zero on the first failing file, which fails the hook and the job.

## Checklist

- [ ] Every state machine has a pure `transition` function and a `[name].tla.ts` beside it.
- [ ] The model imports the real function; it does not reimplement it.
- [ ] Each invariant is a rule someone could state in a sentence.
- [ ] The run reports more than one distinct state and no skipped exports.
- [ ] The check runs in a hook and in CI, on Linux or WSL.
- [ ] The report says what the bounds were and what the model leaves out.
