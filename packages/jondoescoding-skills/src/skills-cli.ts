import { spawn } from "node:child_process";

export type Launch = { readonly tag: "ready"; readonly file: string; readonly args: readonly string[]; readonly shell: boolean } | { readonly tag: "refused"; readonly reason: string };

export const repository = "jondoescoding/jondoescoding-coding-rules";

const unsafeForCmd = /["%^\u0026\|<>!\r\n]/v;

const quoted = (value: string) => `"${value}"`;

export const launchFor = (platform: string, skill: string, passthrough: readonly string[]): Launch => {
  const args = ["--yes", "skills", "add", repository, "--skill", skill, ...passthrough];
  if (platform !== "win32") return { tag: "ready", file: "npx", args, shell: false };
  const unsafe = args.find((value) => unsafeForCmd.test(value));
  if (unsafe !== undefined) return { tag: "refused", reason: `this argument cannot be passed through on Windows: ${unsafe}` };
  return { tag: "ready", file: ["npx.cmd", ...args.map((value) => quoted(value))].join(" "), args: [], shell: true };
};

export const run = async (launch: Extract<Launch, { tag: "ready" }>): Promise<number> => {
  const { promise, resolve, reject } = Promise.withResolvers<number>();
  const child = spawn(launch.file, [...launch.args], { stdio: "inherit", shell: launch.shell });
  child.on("error", reject);
  child.on("close", (code) => {
    resolve(code ?? 1);
  });
  const exitCode = await promise;
  return exitCode;
};
