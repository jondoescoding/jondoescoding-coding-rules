import { once } from "node:events";
import { existsSync, readFileSync, statSync } from "node:fs";
import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { brotliCompressSync } from "node:zlib";

const ok = 200;
const notFound = 404;
const indexFile = "index.html";
const missingFile = "404.html";
const fallbackType = "application/octet-stream";
const apiPrefix = "/api/";

type ApiHandler = (request: IncomingMessage, response: ServerResponse) => void;

const contentTypes: Readonly<Record<string, string>> = {
  ".html": "text/html; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
};

const candidates = (directory: string, pathname: string): readonly string[] => {
  const relative = path.normalize(decodeURIComponent(pathname)).replace(/^(?:\\|\/)+/v, "");
  if (relative === "" || relative === ".") return [path.join(directory, indexFile)];
  if (relative.startsWith("..")) return [];
  return [path.join(directory, relative), path.join(directory, `${relative}.html`)];
};

const isFile = (file: string) => existsSync(file) && statSync(file).isFile();

const send = (status: number, file: string) => {
  const type = contentTypes[path.extname(file)] ?? fallbackType;
  const body = readFileSync(file);
  const compressible = type.startsWith("text/") || type.startsWith("application/") || type === "image/svg+xml";
  if (!compressible) return { status, headers: { "content-type": type }, body };
  return { status, headers: { "content-type": type, "content-encoding": "br" }, body: brotliCompressSync(body) };
};

const respond = (directory: string, url: string) => {
  const { pathname } = new URL(url, "http://localhost");
  const file = candidates(directory, pathname).find((candidate) => isFile(candidate));
  if (file !== undefined) return send(ok, file);
  const missing = path.join(directory, missingFile);
  return isFile(missing) ? send(notFound, missing) : { status: notFound, headers: { "content-type": "text/plain; charset=utf-8" }, body: Buffer.from("Not found") };
};

const isHandler = (value: unknown): value is ApiHandler => typeof value === "function";

const loadHandler = async (functionsDirectory: string, name: string): Promise<ApiHandler | undefined> => {
  const file = path.join(functionsDirectory, `${name}.func`, "index.mjs");
  if (!isFile(file)) return undefined;
  const loaded: unknown = await import(pathToFileURL(file).href);
  const handler: unknown = typeof loaded === "object" && loaded !== null && "default" in loaded ? loaded.default : undefined;
  return isHandler(handler) ? handler : undefined;
};

export type RunningServer = {
  readonly origin: string;
  readonly server: Server;
};

export type ServerOptions = {
  readonly directory: string;
  readonly functionsDirectory: string;
  readonly functionNames: readonly string[];
  readonly port: number;
};

export const startServer = async ({ directory, functionsDirectory, functionNames, port }: ServerOptions): Promise<RunningServer> => {
  const loaded = await Promise.all(functionNames.map(async (name) => [name, await loadHandler(functionsDirectory, name)] as const));
  const handlers = new Map(loaded);
  const server = createServer((request, response) => {
    const { pathname } = new URL(request.url ?? "/", "http://localhost");
    const handler = pathname.startsWith(apiPrefix) ? handlers.get(pathname.slice(apiPrefix.length)) : undefined;
    if (handler !== undefined) {
      handler(request, response);
      return;
    }
    const result = respond(directory, request.url ?? "/");
    response.writeHead(result.status, result.headers);
    response.end(result.body);
  });
  server.listen(port);
  await once(server, "listening");
  const address = server.address();
  const boundPort = typeof address === "object" && address !== null ? address.port : port;
  return { origin: `http://localhost:${String(boundPort)}`, server };
};
