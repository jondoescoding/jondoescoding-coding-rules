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
const tokenImport = "shared/design-system/tokens.stylex.ts";
const tokenSheet = "src/shared/design-system/tokens.stylex.ts";
const paletteFile = "src/shared/design-system/palette.tokens.ts";
const shared = "shared/";
const features = "features/";
const app = "app";
const groups = new Set(["features", "shared"]);
const hexColor = /#[0-9a-f]{6}\b/giv;
const mediaQuery = "@media";
const tokenFile = /\.(?:stylex|tokens|tla)\.ts$/v;
const machineFile = "-machine.ts";
const neverCheck = /:\s*never\s*=/v;
const digit = /\d/v;
const styleFactories = new Set(["create", "keyframes"]);
const styleValueMessage = "style values with numbers belong in a token file";

const verticalOf = (file: string): string | undefined => {
  const [first, second, third, fourth] = file.replaceAll("\\", "/").split("/");
  if (first !== sourceRoot || second === undefined || third === undefined) return undefined;
  if (!groups.has(second)) return second === app ? app : `${second} (not in app, features or shared)`;
  return fourth === undefined ? undefined : `${second}/${third}`;
};

const lineOf = (text: string, offset: number) => text.slice(0, offset).split("\n").length;

const importProblem = (vertical: string, verticals: ReadonlySet<string>, specifier: string): string | undefined => {
  if (specifier.startsWith("./")) return undefined;
  if (specifier.startsWith("../")) return specifier.endsWith(tokenImport) ? undefined : "reach another vertical through its index, as #features/name or #shared/name";
  if (!specifier.startsWith("#")) return undefined;
  const target = specifier.slice("#".length);
  if (target === vertical) return "import files of the same vertical with a relative path";
  if (target === app) return "nothing may depend on the app";
  if (vertical.startsWith(shared) && target.startsWith(features)) return "shared code may not depend on a feature";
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

const isMediaQuery = (property: unknown): boolean => {
  if (typeof property !== "object" || property === null || !("value" in property)) return false;
  const { value } = property;
  if (typeof value !== "object" || value === null || !("value" in value)) return false;
  return typeof value.value === "string" && value.value.startsWith(mediaQuery);
};

const isConstsCall = (callee: unknown): boolean => {
  if (typeof callee !== "object" || callee === null || !("property" in callee)) return false;
  const { property } = callee;
  return typeof property === "object" && property !== null && "name" in property && property.name === "defineConsts";
};

const typeVisitor = (report: Report) =>
  new Visitor({
    TSAsExpression(node) {
      const constant = node.typeAnnotation.type === "TSTypeReference" && node.typeAnnotation.typeName.type === "Identifier" && node.typeAnnotation.typeName.name === "const";
      if (!constant) report(node.start, "no-casts", "narrow the value instead of casting it with as");
    },
    TSNonNullExpression(node) {
      report(node.start, "no-non-null", "handle the missing value instead of asserting with !");
    },
    TSAnyKeyword(node) {
      report(node.start, "no-any", "use unknown and narrow it");
    },
    CallExpression(node) {
      if (!isConstsCall(node.callee)) return;
      const [values] = node.arguments;
      const allMedia = values?.type === "ObjectExpression" && values.properties.every((property) => isMediaQuery(property));
      if (!allMedia) report(node.start, "tokens-are-variables", "use defineVars; defineConsts is only for media queries");
    },
  });

const machineVisitor = (text: string, report: Report) =>
  new Visitor({
    SwitchStatement(node) {
      const fallback = node.cases.find((option) => option.test === null);
      const exhaustive = fallback !== undefined && neverCheck.test(text.slice(fallback.start, fallback.end));
      if (!exhaustive) report(node.start, "exhaustive-machines", "end the switch with a default branch that assigns the value to never");
    },
  });

const inspect = ({ file, text }: Source, verticals: ReadonlySet<string>): readonly Violation[] => {
  const parsed = parseSync(file, text);
  const vertical = verticalOf(file);
  const found: Violation[] = [];
  const report: Report = (offset, rule, message) => {
    found.push({ file, offset, rule, message });
  };

  for (const error of parsed.errors) report(0, "parse", error.message);
  for (const comment of parsed.comments) report(comment.start, "no-comments", "remove the comment and say it in the code");
  const everywhere = [typeVisitor(report), ...(file.endsWith(machineFile) ? [machineVisitor(text, report)] : [])];
  const visitors = vertical === undefined ? everywhere : [...everywhere, boundaryVisitor(vertical, verticals, report), ...(tokenFile.test(file) ? [] : [numberVisitor(report)])];
  for (const visitor of visitors) visitor.visit(parsed.program);
  return found;
};

const inspectPalette = (sources: readonly Source[]): readonly Violation[] => {
  const palette = sources.find((source) => source.file.replaceAll("\\", "/") === paletteFile);
  const sheet = sources.find((source) => source.file.replaceAll("\\", "/") === tokenSheet);
  if (palette === undefined || sheet === undefined) return [{ file: paletteFile, offset: 0, rule: "palette", message: "the palette and the token sheet must both exist" }];
  return [...palette.text.matchAll(hexColor)]
    .filter((match) => !sheet.text.toLowerCase().includes(match[0].toLowerCase()))
    .map((match) => ({ file: palette.file, offset: match.index, rule: "palette", message: `${match[0]} is not a colour in the token sheet` }));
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
  const scripts = yield* loadAll("{src,scripts,test}/**/*.{ts,tsx}");
  const configs = yield* loadAll("*.config.ts");
  const stylesheets = yield* loadAll("src/**/*.css");
  const sources = [...scripts, ...configs];
  const everything = [...sources, ...stylesheets];
  const verticals = new Set(sources.map((source) => verticalOf(source.file)).filter((name) => name !== undefined));
  const violations = [
    ...sources.flatMap((source) => inspect(source, verticals)),
    ...inspectPalette(sources),
    ...stylesheets.flatMap((stylesheet) => inspectStylesheet(stylesheet)),
  ];

  yield* Effect.all(violations.map((violation) => Effect.logError(describe(everything, violation))));
  yield* Effect.logInfo(`${String(everything.length)} files checked, ${String(violations.length)} violations`);
  return violations.length;
});

const violationCount = await Effect.runPromise(program);
if (violationCount > 0) process.exitCode = 1;
