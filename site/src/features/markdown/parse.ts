import { lexer } from "marked";
import { noOthers } from "./markdown.tokens.ts";

export type Inline =
  | { readonly tag: "text"; readonly text: string }
  | { readonly tag: "strong"; readonly children: readonly Inline[] }
  | { readonly tag: "emphasis"; readonly children: readonly Inline[] }
  | { readonly tag: "code"; readonly text: string }
  | { readonly tag: "link"; readonly href: string; readonly children: readonly Inline[] }
  | { readonly tag: "break" };

export type Block =
  | { readonly tag: "heading"; readonly depth: number; readonly children: readonly Inline[] }
  | { readonly tag: "paragraph"; readonly children: readonly Inline[] }
  | { readonly tag: "code"; readonly text: string }
  | { readonly tag: "quote"; readonly children: readonly Block[] }
  | { readonly tag: "list"; readonly ordered: boolean; readonly items: readonly (readonly Block[])[] }
  | { readonly tag: "table"; readonly header: readonly (readonly Inline[])[]; readonly rows: readonly (readonly (readonly Inline[])[])[] }
  | { readonly tag: "rule" };

type Raw = Readonly<Record<string, unknown>>;

const isRaw = (value: unknown): value is Raw => typeof value === "object" && value !== null;

const rawList = (value: unknown): readonly Raw[] => (Array.isArray(value) ? value.filter((entry) => isRaw(entry)) : []);

const textOf = (value: unknown): string => (typeof value === "string" ? value : "");

const entities: Readonly<Record<string, string>> = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'" };

const decoded = (text: string): string => text.replaceAll(/&(?:amp|lt|gt|quot|#39);/gv, (entity) => entities[entity] ?? entity);

const bareAddress = (href: string): string => href.replace(/^https?:\/\//v, "").replace(/\/$/v, "");

const linkText = (href: string, children: readonly Inline[]): readonly Inline[] => {
  const [only, ...others] = children;
  const isAddress = others.length === noOthers && only?.tag === "text" && only.text === href;
  return isAddress ? [{ tag: "text", text: bareAddress(href) }] : children;
};

const inlineOf = (token: Raw): readonly Inline[] => {
  const children = (): readonly Inline[] => rawList(token["tokens"]).flatMap((child) => inlineOf(child));
  switch (token["type"]) {
    case "strong":
      return [{ tag: "strong", children: children() }];
    case "em":
      return [{ tag: "emphasis", children: children() }];
    case "codespan":
      return [{ tag: "code", text: decoded(textOf(token["text"])) }];
    case "link":
      return [{ tag: "link", href: textOf(token["href"]), children: linkText(textOf(token["href"]), children()) }];
    case "br":
      return [{ tag: "break" }];
    case "text":
      return Array.isArray(token["tokens"]) ? children() : [{ tag: "text", text: decoded(textOf(token["text"])) }];
    default:
      return [{ tag: "text", text: decoded(textOf(token["text"] ?? token["raw"])) }];
  }
};

const inlines = (token: Raw): readonly Inline[] => rawList(token["tokens"]).flatMap((child) => inlineOf(child));

const cells = (value: unknown): readonly (readonly Inline[])[] => rawList(value).map((cell) => inlines(cell));

const tableOf = (token: Raw): Block => ({
  tag: "table",
  header: cells(token["header"]),
  rows: Array.isArray(token["rows"]) ? token["rows"].map((row) => cells(row)) : [],
});

const blockOf = (token: Raw): readonly Block[] => {
  switch (token["type"]) {
    case "heading":
      return [{ tag: "heading", depth: typeof token["depth"] === "number" ? token["depth"] : Number.NaN, children: inlines(token) }];
    case "paragraph":
      return [{ tag: "paragraph", children: inlines(token) }];
    case "text":
      return [{ tag: "paragraph", children: inlineOf(token) }];
    case "code":
      return [{ tag: "code", text: textOf(token["text"]) }];
    case "blockquote":
      return [{ tag: "quote", children: blocksOf(token["tokens"]) }];
    case "list":
      return [{ tag: "list", ordered: token["ordered"] === true, items: rawList(token["items"]).map((item) => blocksOf(item["tokens"])) }];
    case "table":
      return [tableOf(token)];
    case "hr":
      return [{ tag: "rule" }];
    case "html":
      return [{ tag: "code", text: textOf(token["text"]).trim() }];
    default:
      return [];
  }
};

const blocksOf = (tokens: unknown): readonly Block[] => rawList(tokens).flatMap((token) => blockOf(token));

export const parseMarkdown = (source: string): readonly Block[] => blocksOf(lexer(source));
