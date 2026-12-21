import { createHash, randomBytes } from "node:crypto";

export function sha256Hex(data: string | Buffer): string {
  return createHash("sha256").update(data).digest("hex");
}

/** JSON with sorted keys, so the same object always hashes to the same value. */
export function canonicalJson(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (value instanceof Date) return JSON.stringify(value.toISOString());
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(",")}]`;
  const entries = Object.entries(value as Record<string, unknown>)
    .filter(([, v]) => v !== undefined)
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${canonicalJson(v)}`).join(",")}}`;
}

export interface CustodyEventPayload {
  assetId: string;
  sequence: number;
  eventType: string;
  occurredAt: Date | string;
  location?: string | null;
  actorUserId?: string | null;
  notes?: string | null;
}

/** Hash of one chain-of-custody event, linked to the previous event's hash. */
export function custodyEventHash(prevHash: string | null, event: CustodyEventPayload): string {
  return sha256Hex(`${prevHash ?? ""}|${canonicalJson(event)}`);
}

/** Returns the index of the first broken link, or -1 if the whole chain is intact. */
export function findBrokenLink(
  events: Array<CustodyEventPayload & { prevHash: string | null; hash: string }>,
): number {
  let prev: string | null = null;
  for (let i = 0; i < events.length; i++) {
    const e = events[i]!;
    const { prevHash, hash, ...payload } = e;
    if (prevHash !== prev || custodyEventHash(prev, payload) !== hash) return i;
    prev = hash;
  }
  return -1;
}

/** Unguessable public code used in certificate verification URLs / QR codes. */
export function newVerificationCode(): string {
  return randomBytes(16).toString("base64url");
}
