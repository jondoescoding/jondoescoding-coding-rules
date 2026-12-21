import { Effect } from "effect";
import { loadSkillFiles, type SkillFileError } from "./skill-files.ts";

const describe = (error: SkillFileError) => error.problems.map((problem) => `${error.file}: ${problem}`);

const program = Effect.matchEffect(loadSkillFiles, {
  onSuccess: (skills) => Effect.as(Effect.logInfo(`${String(skills.length)} skills are valid: ${skills.map((skill) => skill.name).join(", ")}`), true),
  onFailure: (errors) =>
    Effect.as(
      Effect.all([errors].flat().flatMap((failure) => describe(failure)).map((line) => Effect.logError(line))),
      false,
    ),
});

const valid = await Effect.runPromise(program);
if (!valid) process.exitCode = 1;
