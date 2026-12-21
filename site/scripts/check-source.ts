import { glob, readFile } from "node:fs/promises";
import path from "node:path";
import { Data, Effect } from "effect";
import { parseSync, Visitor } from "oxc-parser";

class SourceError extends Data.TaggedError("SourceError")<{
  readonly file: string;
  readonly cause: unknown;
}> {}

type Violation = {
  readonly file: string;
  readonly offset: number;
  readonly rule: string;
  readonly message: string;
};

type Source = {
  readonly file: string;
  readonly text: string;
};

type Report = (offset: number, rule: string, message: string) => void;

const root = path.join(import.meta.dirname, "..");
const sourceRoot = "src";
const tokenImport = "../design-system/tokens.stylex.ts";
const designSystem = "design-system";
const app = "app";
const tokenFile = /\.(?:stylex|tokens|tla)\.ts$/v;
const digit = /\d/v;
const styleFactories = new Set(["create", "keyframes"]);
const styleValueMessage = "style values with numbers belong in a token file";

const verticalOf = (file: string): string | undefined => {
  const [first, second, third] = file.replaceAll("\\", "/").split("/");
  return first === sourceRoot && third !== undefined ? second : undefined;
};

const lineOf = (text: string, offset: number) => text.slice(0, offset).split("\n").length;

const importProblem = (vertical: string, verticals: ReadonlySet<string>, specifier: string): string | undefined => {
  if (specifier.startsWith("./") || specifier === tokenImport) return undefined;
  if (specifier.startsWith("../")) return "reach another vertical through its index, as #name";
  if (!specifier.startsWith("#")) return undefined;
  const target = specifier.slice("#".length);
  if (target === vertical) return "import files of the same vertical with a relative path";
  if (target === app) return "nothing may depend on the app vertical";
  if (vertical === designSystem) return "the design system may not depend on a product vertical";
  return verticals.has(target) ? undefined : `there is no vertical named ${target}`;
};

const isStyleFactory = (callee: unknown): boolean => {
  if (typeof callee !== "object" || callee === null) return false;
  if (!("type" in callee) || callee.type !== "MemberExpression") return false;
  if (!("property" in callee) || typeof callee.property !== "object" || callee.property === null) return false;
  return "name" in callee.property && typeof callee.property.name === "string" && styleFactories.has(callee.property.name);
};

const boundaryVisitor = (vertical: string, verticals: ReadonlySet<string>, report: Report) => {
  const check = (offset: number, specifier: string) => {
    const problem = importProblem(vertical, verticals, specifier);
    if (problem !== undefined) report(offset, "vertical-boundary", `${specifier}: ${problem}`);
  };
  return new Visitor({
    ImportDeclaration(node) {
      check(node.start, node.source.value);
    },
    ExportNamedDeclaration(node) {
      if (node.source) check(node.start, node.source.value);
    },
    ExportAllDeclaration(node) {
      check(node.start, node.source.value);
    },
  });
};

const numberVisitor = (report: Report) => {
  let styleDepth = 0;
  return new Visitor({
    CallExpression(node) {
      if (isStyleFactory(node.callee)) styleDepth += 1;
    },
    "CallExpression:exit"(node) {
      if (isStyleFactory(node.callee)) styleDepth -= 1;
    },
    Literal(node) {
      if (typeof node.value === "number" || typeof node.value === "bigint") {
        report(node.start, "no-hardcoded-numbers", "move the number into a token file");
      }
    },
    Property(node) {
      if (styleDepth === 0) return;
      const { value } = node;
      const literal = value.type === "Literal" && typeof value.value === "string" && digit.test(value.value);
      const template = value.type === "TemplateLiteral" && value.quasis.some((quasi) => digit.test(quasi.value.raw));
      if (literal || template) report(value.start, "no-hardcoded-style-values", styleValueMessage);
    },
  });
};

const inspect = ({ file, text }: Source, verticals: ReadonlySet<string>): readonly Violation[] => {
  const parsed = parseSync(file, text);
  const vertical = verticalOf(file);
  const found: Violation[] = [];
  const report: Report = (offset, rule, message) => {
    found.push({ file, offset, rule, message });
  };

  for (const error of parsed.errors) report(0, "parse", error.message);
  for (const comment of parsed.comments) report(comment.start, "no-comments", "remove the comment and say it in the code");
  if (vertical === undefined) return found;

  boundaryVisitor(vertical, verticals, report).visit(parsed.program);
  if (!tokenFile.test(file)) numberVisitor(report).visit(parsed.program);
  return found;
};

const inspectStylesheet = ({ file, text }: Source): readonly Violation[] => {
  const offset = text.indexOf("/*");
  return offset === -1 ? [] : [{ file, offset, rule: "no-comments", message: "remove the comment" }];
};

const listFiles = (pattern: string) =>
  Effect.tryPromise({
    try: async () => {
      const files = await Array.fromAsync(glob(pattern, { cwd: root }));
      return files.toSorted();
    },
    catch: (cause) => new SourceError({ file: pattern, cause }),
  });

const load = (file: string) =>
  Effect.tryPromise({
    try: async (): Promise<Source> => ({ file, text: await readFile(path.join(root, file), "utf8") }),
    catch: (cause) => new SourceError({ file, cause }),
  });

const loadAll = (pattern: string) =>
  Effect.flatMap(listFiles(pattern), (files) => Effect.all(files.map((file) => load(file))));

const describe = (sources: readonly Source[], violation: Violation) => {
  const text = sources.find((source) => source.file === violation.file)?.text ?? "";
  return `${violation.file}:${String(lineOf(text, violation.offset))} ${violation.rule} ${violation.message}`;
};

const program = Effect.gen(function* checkSource() {
  const scripts = yield* loadAll("{src,scripts}/**/*.{ts,tsx}");
  const configs = yield* loadAll("*.config.ts");
  const stylesheets = yield* loadAll("src/**/*.css");
  const sources = [...scripts, ...configs];
  const everything = [...sources, ...stylesheets];
  const verticals = new Set(sources.map((source) => verticalOf(source.file)).filter((name) => name !== undefined));
  const violations = [
    ...sources.flatMap((source) => inspect(source, verticals)),
    ...stylesheets.flatMap((stylesheet) => inspectStylesheet(stylesheet)),
  ];

  yield* Effect.all(violations.map((violation) => Effect.logError(describe(everything, violation))));
  yield* Effect.logInfo(`${String(everything.length)} files checked, ${String(violations.length)} violations`);
  return violations.length;
});

const violationCount = await Effect.runPromise(program);
if (violationCount > 0) process.exitCode = 1;
