import { createHmac } from "node:crypto";
import { isoDayOf } from "#features/install-stats";
import { rate, unknownClient } from "./events.tokens.ts";

type Header = string | readonly string[] | undefined;

export const addressOf = (header: Header): string => {
  const joined = typeof header === "string" ? header : (header ?? []).join(",");
  const [first = ""] = joined.split(",");
  const address = first.trim();
  return address === "" ? unknownClient : address;
};

export const clientKeyOf = (address: string, secret: string, now: Date): string =>
  createHmac("sha256", secret).update(`${isoDayOf(now)}:${address}`).digest("hex").slice(rate.first, rate.clientKeyLength);