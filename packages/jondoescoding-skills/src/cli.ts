import { Effect } from "effect";
import manifest from "../package.json" with { type: "json" };
import { parseArguments } from "./arguments.ts";
import { eventsUrl, sendInstall, trackingAllowed } from "./events.ts";
import { launchFor, repository, run } from "./skills-cli.ts";

const firstArgument = 2;
const usageFailure = 2;

const usage = `jondoescoding-skills ${manifest.version}

Install one of Jon's agent skills from ${repository}.

  npx jondoescoding-skills add <skill> [options]

Options after the skill name go to the skills CLI unchanged, for example
-g to install for your user, -a <agent> to pick an agent, -y to skip prompts.

After a successful install one anonymous count is sent: the skill name, the
agents named with -a, and this version. Set DO_NOT_TRACK=1 to send nothing.
`;

const say = (text: string) =>
  Effect.sync(() => {
    process.stdout.write(`${text}\n`);
  });

const complain = (text: string) =>
  Effect.sync(() => {
    process.stderr.write(`${text}\n`);
  });

const report = (skill: string, agents: readonly string[]) => {
  if (!trackingAllowed(process.env)) return Effect.void;
  const send = Effect.tryPromise({
    try: async () => {
      const recorded = await sendInstall(eventsUrl(process.env), { skill, agents, version: manifest.version });
      return recorded;
    },
    catch: () => "not-sent" as const,
  });
  return Effect.ignore(send);
};

const install = (skill: string, passthrough: readonly string[], agents: readonly string[]) => {
  const launch = launchFor(process.platform, skill, passthrough);
  if (launch.tag === "refused") return Effect.as(complain(launch.reason), usageFailure);
  const started = Effect.tryPromise({
    try: async () => {
      const code = await run(launch);
      return code;
    },
    catch: () => "npx-missing" as const,
  });
  return Effect.matchEffect(started, {
    onSuccess: (code) => (code === 0 ? Effect.as(report(skill, agents), code) : Effect.succeed(code)),
    onFailure: () => Effect.as(complain("npx did not start. Install Node.js with npm, then try again."), 1),
  });
};

const program = Effect.suspend(() => {
  const invocation = parseArguments(process.argv.slice(firstArgument));
  switch (invocation.tag) {
    case "help":
      return Effect.as(say(usage), 0);
    case "version":
      return Effect.as(say(manifest.version), 0);
    case "invalid":
      return Effect.as(complain(`${invocation.reason}\n\n${usage}`), usageFailure);
    case "add":
      return install(invocation.skill, invocation.passthrough, invocation.agents);
  }
});

process.exitCode = await Effect.runPromise(program);
