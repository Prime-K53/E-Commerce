import { beforeEach, describe, expect, it } from "vitest";
import { rateLimit, resetRateLimits } from "@/lib/rate-limit";

beforeEach(() => resetRateLimits());

describe("rate limit", () => {
  it("allows up to the limit and then blocks", () => {
    expect(rateLimit("test", 2, 60_000).allowed).toBe(true);
    expect(rateLimit("test", 2, 60_000).allowed).toBe(true);
    const blocked = rateLimit("test", 2, 60_000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterMs).toBeGreaterThan(0);
  });

  it("resets", () => {
    rateLimit("test", 1, 60_000);
    resetRateLimits();
    expect(rateLimit("test", 1, 60_000).allowed).toBe(true);
  });
});