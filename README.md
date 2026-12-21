# Jon's agent skills

Skills I use with coding agents. Each one is a folder with a `SKILL.md` that an agent loads when the task matches. They work with any agent the [skills CLI](https://skills.sh) supports, such as Claude Code, OpenCode, Codex and Cursor.

## Install

Browse them at https://jondoescoding-skills.vercel.app.

One skill:

```bash
npx jondoescoding-skills add <name>
```

That command runs the skills CLI for you and sends one anonymous install count (see [packages/jondoescoding-skills](packages/jondoescoding-skills)). It is not on npm yet. The plain skills CLI works today:

```bash
npx skills add jondoescoding/jondoescoding-coding-rules --skill <name>
```

All of them:

```bash
npx skills add jondoescoding/jondoescoding-coding-rules --skill '*'
```

Add `-g` to install for your user instead of the current project. To see what is in the repo without installing anything:

```bash
npx skills add jondoescoding/jondoescoding-coding-rules --list
```

## Skills

Skills live in `skills/<category>/<skill-name>/SKILL.md`.

| Category | Skill | What it does |
| --- | --- | --- |
| architecture | [vertical-codebase](skills/architecture/vertical-codebase) | Structure a frontend codebase by what the code does instead of by technical layer. |
| design | [unslop](skills/design/unslop) | Turn AI-looking UI into a designed interface with its own character. |
| loading-states | [skullet](skills/loading-states/skullet) | Build skeleton loading states that match the real content, so nothing shifts when data arrives. |
| mobile | [mobile-native](skills/mobile/mobile-native) | Make a web app feel native on a phone with small CSS and meta-tag fixes. |
| motion | [animation-performance](skills/motion/animation-performance) | Keep web animations inside the frame budget and find the cause of dropped frames. |
| motion | [gestures](skills/motion/gestures) | Build drag, swipe and sheet interactions that track the finger and stay interruptible. |
| motion | [interrupt-ui](skills/motion/interrupt-ui) | Find animations that jump, restart or block input when interrupted, and fix them. |
| ui-audits | [break-ui](skills/ui-audits/break-ui) | Stress-test a piece of UI with worst-case data and report what broke. |
| ui-audits | [fix-layout-shift](skills/ui-audits/fix-layout-shift) | Find and fix every layout shift in an app, on load and after interaction. |
| verification | [tla-ts](skills/verification/tla-ts) | Model check TypeScript state machines and stateful logic with tla-ts. |

## Credits

Some of these skills are other people's work, copied here with their licence. Others are written by me around someone else's library or article.

- [Emil Kowalski](https://github.com/emilkowalski/skills) wrote `gestures`, `animation-performance`, `interrupt-ui`, `mobile-native`, `fix-layout-shift` and `break-ui`. MIT licence.
- [Damir Sokolovsky](https://github.com/heydamir/unslop) wrote `unslop`. CC BY 4.0 licence.
- [Lochie Axon](https://github.com/lochie/skullet) made Skullet, the library the `skullet` skill is about.
- [Dominik Dorfmeister](https://tkdodo.eu/blog/the-vertical-codebase) wrote The Vertical Codebase, the article the `vertical-codebase` skill is based on.
- [Aiden Bai](https://github.com/aidenybai/tla-ts) made tla-ts, the tool the `tla-ts` skill is about.

The full licence texts and attributions are in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). The only change made to the copied skills is added `metadata` in the frontmatter of each `SKILL.md`.

## Website and install command

- [site/](site) is the catalogue website. It is built from the `skills/` folder, so merging a skill updates the site. See [site/README.md](site/README.md).
- [packages/jondoescoding-skills](packages/jondoescoding-skills) is the `jondoescoding-skills` npm package behind the install command.

Every `SKILL.md` needs `name` (matching its folder), `description` and a `metadata` map of strings. CI checks this.

## Archive

[archive/](archive) holds the previous command-line tool, jondoescoding-coding-rules v3. It is kept for reference and is not maintained.

## Licence

My own work in this repo is under the [LICENSE](LICENSE) file. The copied skills keep their original licences.
