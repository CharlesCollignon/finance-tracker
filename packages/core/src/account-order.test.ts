import { describe, expect, it } from "vitest";
import {
  cellAfterDrag,
  DEFAULT_ACCOUNT_ORDER,
  moveAccount,
  orderAccounts,
  parseAccountOrder,
} from "./account-order";

describe("DEFAULT_ACCOUNT_ORDER", () => {
  it("puts the CTO, the PEA and crypto first, then the rest as they were", () => {
    expect(DEFAULT_ACCOUNT_ORDER).toEqual([
      "cto",
      "pea",
      "crypto",
      "livret_a",
      "ldds",
      "lep",
      "cel",
      "pel",
      "livret",
      "av",
      "per",
    ]);
  });
});

describe("orderAccounts", () => {
  it("follows the default order when nothing is saved", () => {
    expect(
      orderAccounts(["livret_a", "pea", "av", "crypto", "cto"], null),
    ).toEqual(["cto", "pea", "crypto", "livret_a", "av"]);
  });

  it("follows a saved order, and puts what it does not name after it", () => {
    expect(
      orderAccounts(["livret_a", "pea", "av", "crypto", "cto"], ["av", "pea"]),
    ).toEqual(["av", "pea", "cto", "crypto", "livret_a"]);
  });

  it("skips saved accounts no longer kept", () => {
    expect(orderAccounts(["pea", "cto"], ["ldds", "pea", "per"])).toEqual([
      "pea",
      "cto",
    ]);
  });
});

describe("parseAccountOrder", () => {
  it("keeps known ids, once each", () => {
    expect(parseAccountOrder(["pea", "nope", "pea", 3, "ldds"])).toEqual([
      "pea",
      "ldds",
    ]);
  });

  it("reads anything but a list as nothing saved", () => {
    expect(parseAccountOrder(null)).toBeNull();
    expect(parseAccountOrder("pea")).toBeNull();
  });
});

describe("moveAccount", () => {
  it("moves one account and keeps the others in order", () => {
    expect(moveAccount(["a", "b", "c", "d"], 0, 2)).toEqual([
      "b",
      "c",
      "a",
      "d",
    ]);
    expect(moveAccount(["a", "b", "c", "d"], 3, 0)).toEqual([
      "d",
      "a",
      "b",
      "c",
    ]);
  });

  it("leaves the order alone for a move to the same place or from nowhere", () => {
    expect(moveAccount(["a", "b"], 1, 1)).toEqual(["a", "b"]);
    expect(moveAccount(["a", "b"], 5, 0)).toEqual(["a", "b"]);
  });
});

describe("cellAfterDrag", () => {
  const grid = {
    count: 5,
    columns: 2,
    cell: { width: 160, height: 76 },
    gap: 8,
  };

  it("stays put until it is over a neighbour", () => {
    expect(cellAfterDrag(0, { dx: 0, dy: 0 }, grid)).toBe(0);
    expect(cellAfterDrag(0, { dx: 80, dy: 40 }, grid)).toBe(0);
  });

  it("goes across, down, and both", () => {
    expect(cellAfterDrag(0, { dx: 90, dy: 0 }, grid)).toBe(1);
    expect(cellAfterDrag(0, { dx: 0, dy: 84 }, grid)).toBe(2);
    expect(cellAfterDrag(3, { dx: -168, dy: -84 }, grid)).toBe(0);
  });

  it("stops at the sides, at the top and at the last one", () => {
    expect(cellAfterDrag(1, { dx: 400, dy: 0 }, grid)).toBe(1);
    expect(cellAfterDrag(1, { dx: 0, dy: -400 }, grid)).toBe(1);
    expect(cellAfterDrag(3, { dx: 0, dy: 400 }, grid)).toBe(4);
  });
});
