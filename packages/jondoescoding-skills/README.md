# jondoescoding-skills

Install one of [Jon's agent skills](https://jondoescoding-skills.vercel.app) with one command.

```bash
npx jondoescoding-skills add <skill>
```

This runs `npx skills add jondoescoding/jondoescoding-coding-rules --skill <skill>` for you. Anything after the skill name goes to the [skills CLI](https://skills.sh) unchanged:

```bash
npx jondoescoding-skills add gestures -g -a claude-code -y
```

## What it sends

After a successful install it sends one anonymous count to the catalogue site: the skill name, the agents you named with `-a`, and the version of this package. It sends no user name, path or project detail, and the site stores no IP address. To stop one caller from inflating a count, the site keeps a short keyed hash of the calling address as a rate-limit counter; the hash changes every day and expires within two days.

To send nothing:

```bash
DO_NOT_TRACK=1 npx jondoescoding-skills add <skill>
```

## Licence

MIT
