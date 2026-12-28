import { describe, expect, it } from "vitest";
import {
  backFrom,
  isSharedPath,
  PAGES,
  pageAt,
  pageOf,
} from "@/lib/navigation";

describe("the three pages", () => {
  it("are three, and each screen is behind exactly one", () => {
    expect(PAGES).toHaveLength(3);
    const screens = PAGES.flatMap((page) =>
      page.behind.map((screen) => screen.href),
    );
    expect(new Set(screens).size).toBe(screens.length);
  });

  it("knows a page from a screen behind it", () => {
    expect(pageAt("/bearing")?.name).toBe("month");
    expect(pageAt("/calendar")).toBeNull();
    expect(pageOf("/calendar")?.name).toBe("month");
    expect(pageOf("/investments/analysis")?.name).toBe("wealth");
    expect(pageOf("/recurring")?.name).toBe("ahead");
    expect(pageOf("/profile")).toBeNull();
    // A shared beginning is not a shared page.
    expect(pageOf("/planner")).toBeNull();
  });

  it("leads back to the list first, then to the page", () => {
    expect(backFrom("/property/abc")).toBe("/property");
    expect(backFrom("/property")).toBe("/wealth");
    expect(backFrom("/import")).toBe("/transactions");
    expect(backFrom("/rules")).toBe("/categories");
    expect(backFrom("/plan")).toBe("/ahead");
    expect(backFrom("/profile")).toBe("/bearing");
  });

  it("offers the switch where a space has something to show", () => {
    expect(isSharedPath("/bearing")).toBe(true);
    expect(isSharedPath("/ahead")).toBe(true);
    expect(isSharedPath("/investments")).toBe(false);
    expect(isSharedPath("/plan")).toBe(false);
  });
});
