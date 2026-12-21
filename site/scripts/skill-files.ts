import { glob, readFile } from "node:fs/promises";
import path from "node:path";
import { Data, Effect } from "effect";
import { parse } from "yaml";

export class SkillFileError extends Data.TaggedError("SkillFileError")<{
  readonly file: string;
  readonly problems: readonly string[];
}> {}

export type SkillFile = {
  readonly file: string;
  readonly folder: string;
  readonly category: string;
  readonly name: string;
  readonly description: string;
  readonly license: string | null;
  readonly metadata: Readonly<Record<string, string>>;
  readonly body: string;
};

type Parsed = { readonly tag: "valid"; readonly skill: SkillFile } | { readonly tag: "invalid"; readonly problems: readonly string[] };

export const repositoryRoot = path.join(import.meta.dirname, "..", "..");
const skillsDirectory = "skills";
const pattern = `${skillsDirectory}/*/*/SKILL.md`;
const frontmatter = /^---\r?\n(?<yaml>[\s\S]*?)\r?\n---\r?\n(?<body>[\s\S]*)$/v;
const kebab = /^[a-z0-9]+(?:-[a-z0-9]+)*$/v;
const licenceFile = "LICENSE";
const bannedFolders = `${skillsDirectory}/**/references`;
const mitText = ["MIT License", "Copyright (c)", "Permission is hereby granted"];

const isRecord = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isStringMap = (value: unknown): value is Readonly<Record<string, string>> =>
  isRecord(value) && Object.values(value).every((entry) => typeof entry === "string");

const textOf = (value: unknown): string | undefined => (typeof value === "string" && value.trim() !== "" ? value.trim() : undefined);

const readFrontmatter = (text: string): { readonly data: unknown; readonly body: string } | undefined => {
  const match = frontmatter.exec(text);
  const yaml = match?.groups?.["yaml"];
  const body = match?.groups?.["body"];
  if (yaml === undefined || body === undefined) return undefined;
  try {
    const data: unknown = parse(yaml);
    return { data, body };
  } catch {
    return undefined;
  }
};

const problemsOf = (data: Readonly<Record<string, unknown>>, folderName: string): readonly string[] => {
  const name = textOf(data["name"]);
  const { metadata } = data;
  return [
    name === undefined ? "frontmatter needs a name" : undefined,
    name !== undefined && !kebab.test(name) ? `name "${name}" must be lowercase words joined by hyphens` : undefined,
    name !== undefined && name !== folderName ? `name "${name}" must match its folder "${folderName}"` : undefined,
    textOf(data["description"]) === undefined ? "frontmatter needs a description" : undefined,
    metadata === undefined ? "frontmatter needs metadata" : undefined,
    metadata !== undefined && !isStringMap(metadata) ? "metadata must be a map of string keys to string values" : undefined,
  ].filter((problem) => problem !== undefined);
};

const parseSkill = (file: string, text: string): Parsed => {
  const [, category = "", folderName = ""] = file.replaceAll("\\", "/").split("/");
  const front = readFrontmatter(text);
  if (front === undefined || !isRecord(front.data)) return { tag: "invalid", problems: ["the file needs YAML frontmatter between --- lines"] };
  const problems = problemsOf(front.data, folderName);
  const name = textOf(front.data["name"]);
  const description = textOf(front.data["description"]);
  const { metadata } = front.data;
  if (problems.length > 0 || name === undefined || description === undefined || !isStringMap(metadata)) return { tag: "invalid", problems };
  return {
    tag: "valid",
    skill: {
      file,
      folder: path.posix.dirname(file.replaceAll("\\", "/")),
      category,
      name,
      description,
      license: textOf(front.data["license"]) ?? metadata["license"] ?? null,
      metadata,
      body: front.body,
    },
  };
};

const readLicence = async (folder: string): Promise<string> => {
  try {
    const text = await readFile(path.join(repositoryRoot, folder, licenceFile), "utf8");
    return text;
  } catch {
    return "";
  }
};

const creditProblems = (skill: SkillFile, licence: string): readonly string[] => {
  const { author } = skill.metadata;
  if (author === undefined) return [];
  const needsText = skill.license === "MIT" && !mitText.every((part) => licence.includes(part));
  const needsCredit = skill.license?.startsWith("CC-BY") === true && !skill.body.includes(author);
  return [
    skill.license === null ? "a skill with an author must name its licence" : undefined,
    skill.metadata["source"] === undefined ? "a skill with an author must name its source" : undefined,
    needsText ? `an MIT skill by ${author} must keep the full licence text in a ${licenceFile} file beside SKILL.md` : undefined,
    needsCredit ? `a Creative Commons skill must credit ${author} in SKILL.md` : undefined,
  ].filter((problem) => problem !== undefined);
};

const checkCredit = (skill: SkillFile) =>
  Effect.flatMap(
    Effect.promise(async () => {
      const licence = await readLicence(skill.folder);
      return licence;
    }),
    (licence) => {
      const problems = creditProblems(skill, licence);
      return problems.length === 0 ? Effect.succeed(skill) : Effect.fail(new SkillFileError({ file: skill.file, problems }));
    },
  );

const listBannedFolders = Effect.promise(async () => {
  const folders = await Array.fromAsync(glob(bannedFolders, { cwd: repositoryRoot }));
  return folders.map((folder) => new SkillFileError({ file: folder.replaceAll("\\", "/"), problems: ["skills may not have a references folder; name it guides"] }));
});

const listSkillFiles = Effect.tryPromise({
  try: async () => {
    const files = await Array.fromAsync(glob(pattern, { cwd: repositoryRoot }));
    return files.toSorted();
  },
  catch: () => new SkillFileError({ file: pattern, problems: ["could not list the skill files"] }),
});

const loadSkill = (file: string) =>
  Effect.flatMap(
    Effect.tryPromise({
      try: async () => {
        const text = await readFile(path.join(repositoryRoot, file), "utf8");
        return text;
      },
      catch: () => new SkillFileError({ file, problems: ["could not read the file"] }),
    }),
    (text) => {
      const parsed = parseSkill(file, text);
      return parsed.tag === "valid" ? checkCredit(parsed.skill) : Effect.fail(new SkillFileError({ file, problems: parsed.problems }));
    },
  );

const duplicateNames = (skills: readonly SkillFile[]): readonly string[] => {
  const names = skills.map((skill) => skill.name);
  return [...new Set(names.filter((name, index) => names.indexOf(name) !== index))];
};

const collect = (files: readonly string[]) =>
  Effect.all(
    files.map((file) => Effect.result(loadSkill(file))),
    { concurrency: "unbounded" },
  );

export const loadSkillFiles = Effect.gen(function* loadSkillFiles() {
  const files = yield* listSkillFiles;
  if (files.length === 0) return yield* Effect.fail([new SkillFileError({ file: pattern, problems: ["no skills were found"] })]);
  const results = yield* collect(files);
  const failures = results.flatMap((result) => (result._tag === "Failure" ? [result.failure] : []));
  const skills = results.flatMap((result) => (result._tag === "Success" ? [result.success] : []));
  const duplicates = duplicateNames(skills).map((name) => new SkillFileError({ file: pattern, problems: [`two skills are named "${name}"`] }));
  const banned = yield* listBannedFolders;
  const errors = [...failures, ...duplicates, ...banned];
  return errors.length > 0 ? yield* Effect.fail(errors) : skills;
});
