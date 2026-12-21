import { describe, expect, it } from "vitest";
import { canonicalJson, custodyEventHash, findBrokenLink } from "../src/lib/hash.js";

function buildChain(n: number) {
  let prevHash: string | null = null;
  return Array.from({ length: n }, (_, i) => {
    const payload = { assetId: "a1", sequence: i + 1, eventType: "received", occurredAt: new Date(Date.UTC(2026, 0, i + 1)) };
    const hash = custodyEventHash(prevHash, payload);
    const event = { ...payload, prevHash, hash };
    prevHash = hash;
    return event;
  });
}

describe("canonicalJson", () => {
  it("is independent of key order", () => {
    expect(canonicalJson({ b: 1, a: { d: 2, c: 3 } })).toBe(canonicalJson({ a: { c: 3, d: 2 }, b: 1 }));
  });
});

describe("custody hash chain", () => {
  it("accepts an untouched chain", () => {
    expect(findBrokenLink(buildChain(5))).toBe(-1);
  });

  it("detects a modified event", () => {
    const chain = buildChain(5);
    chain[2]!.eventType = "recycled";
    expect(findBrokenLink(chain)).toBe(2);
  });

  it("detects a deleted event", () => {
    const chain = buildChain(5);
    chain.splice(1, 1);
    expect(findBrokenLink(chain)).toBe(1);
  });
});
