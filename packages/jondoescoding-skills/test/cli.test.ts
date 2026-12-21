import assert from "node:assert/strict";
import { test } from "node:test";
import { agentsIn, parseArguments } from "../src/arguments.ts";
import { eventsUrl, trackingAllowed } from "../src/events.ts";
import { launchFor } from "../src/skills-cli.ts";

await test("add keeps the flags that follow the skill name", () => {
  assert.deepEqual(parseArguments(["add", "gestures", "-g", "-a", "claude-code", "codex", "-y"]), {
    tag: "add",
    skill: "gestures",
    passthrough: ["-g", "-a", "claude-code", "codex", "-y"],
    agents: ["claude-code", "codex"],
  });
});

await test("agents are read from every spelling of the flag", () => {
  assert.deepEqual(agentsIn(["--agent=cursor", "--agent", "codex", "-a", "*"]), ["cursor", "codex", "*"]);
  assert.deepEqual(agentsIn(["-g"]), []);
  assert.deepEqual(agentsIn(["-a", "Not A Name"]), []);
});

await test("bad input is refused before anything runs", () => {
  assert.equal(parseArguments([]).tag, "help");
  assert.equal(parseArguments(["remove", "gestures"]).tag, "invalid");
  assert.equal(parseArguments(["add"]).tag, "invalid");
  assert.equal(parseArguments(["add", "Bad Name"]).tag, "invalid");
  assert.equal(parseArguments(["add", "gestures;rm"]).tag, "invalid");
});

await test("the skills CLI is called with the repository and the skill", () => {
  assert.deepEqual(launchFor("linux", "gestures", ["-g"]), {
    tag: "ready",
    file: "npx",
    args: ["--yes", "skills", "add", "jondoescoding/jondoescoding-coding-rules", "--skill", "gestures", "-g"],
    shell: false,
  });
  assert.equal(launchFor("win32", "gestures", ["-a", "a&b"]).tag, "refused");
});

await test("DO_NOT_TRACK turns the install count off", () => {
  assert.equal(trackingAllowed({}), true);
  assert.equal(trackingAllowed({ DO_NOT_TRACK: "0" }), true);
  assert.equal(trackingAllowed({ DO_NOT_TRACK: "1" }), false);
  assert.equal(trackingAllowed({ DO_NOT_TRACK: "true" }), false);
});

await test("the events address can be overridden", () => {
  assert.equal(eventsUrl({ JONDOESCODING_SKILLS_EVENTS_URL: "http://localhost:4173/api/install" }), "http://localhost:4173/api/install");
  assert.equal(eventsUrl({}).endsWith("/api/install"), true);
});
