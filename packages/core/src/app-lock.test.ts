import { describe, expect, it } from "vitest";

import { LOCK_GRACE_MINUTES, lockAsksAgain } from "./app-lock";

const LEFT = Date.UTC(2026, 11, 28, 10, 0, 0);
const GRACE = LOCK_GRACE_MINUTES * 60_000;

describe("lockAsksAgain", () => {
  it("leaves a short absence alone", () => {
    expect(lockAsksAgain(LEFT, LEFT)).toBe(false);
    expect(lockAsksAgain(LEFT, LEFT + GRACE - 1)).toBe(false);
  });

  it("asks once the grace has run out", () => {
    expect(lockAsksAgain(LEFT, LEFT + GRACE)).toBe(true);
  });

  it("asks when the clock was set back", () => {
    expect(lockAsksAgain(LEFT, LEFT - 1)).toBe(true);
  });
});
