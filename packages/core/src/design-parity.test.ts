import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { PHONE_PALETTE } from "./phone-palettes";

/**
 * The phone states its palette twice — `global.css` (channels, for Tailwind's
 * alpha modifiers) and `theme/tokens.ts` (for call sites a class cannot
 * reach) — and shares with the web's `globals.css` the colours that mean
 * something. They had drifted apart before; this fails the moment one of them
 * moves without the others, value by value.
 */

const ROOT = join(__dirname, "..", "..", "..");
const read = (path: string) => readFileSync(join(ROOT, path), "utf8");

const webCss = read("apps/web/app/globals.css");
const phoneCss = read("apps/mobile/src/global.css");
const phoneTokens = read("apps/mobile/src/theme/tokens.ts");

/** `--name: value;` declarations, first one wins (the dark `:root` block). */
function cssVars(css: string): Map<string, string> {
  const vars = new Map<string, string>();
  for (const match of css.matchAll(/--([a-z0-9-]+):\s*([^;]+);/g)) {
    if (!vars.has(match[1]!)) {
      vars.set(match[1]!, match[2]!.trim());
    }
  }
  return vars;
}

/** "#fa9842" or "rgba(236, 236, 241, 0.1)" as "250 152 66". */
function channels(value: string): string {
  const hex = /^#([0-9a-f]{6})$/i.exec(value);
  if (hex) {
    const n = parseInt(hex[1]!, 16);
    return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
  }
  const rgba = /^rgba?\(([^)]+)\)$/.exec(value.replace(/\s+/g, ""));
  if (rgba) {
    return rgba[1]!.split(",").slice(0, 3).join(" ");
  }
  return value;
}

/** The `COLORS` object of `theme/tokens.ts`, keyed in the CSS's kebab-case. */
function tokenColors(source: string): Map<string, string> {
  const block = /export const COLORS = \{([\s\S]*?)\} as const;/.exec(source);
  const colors = new Map<string, string>();
  for (const match of block?.[1]?.matchAll(/(\w+):\s*"([^"]+)"/g) ?? []) {
    const kebab = match[1]!.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
    colors.set(kebab, match[2]!);
  }
  return colors;
}

/** What the web's `.ground-<name>` states, over every rule that names it. */
function groundVars(name: string): Map<string, string> {
  const vars = new Map<string, string>();
  for (const [, selectors, body] of webCss.matchAll(
    /((?:\s*\.ground-[a-z]+,?)+)\s*\{([^}]*)\}/g,
  )) {
    if (selectors!.split(",").some((one) => one.trim() === `.ground-${name}`)) {
      for (const [key, value] of cssVars(body!)) {
        vars.set(key, value);
      }
    }
  }
  return vars;
}

const web = cssVars(webCss);
const phone = cssVars(phoneCss);
const tokens = tokenColors(phoneTokens);

describe("design tokens, web against phone", () => {
  it("finds the palettes it compares", () => {
    expect(phone.size).toBeGreaterThan(20);
    expect(tokens.size).toBeGreaterThan(20);
  });

  it("states the phone's palette the same way twice", () => {
    expect([...tokens.keys()].sort()).toEqual([...phone.keys()].sort());
    for (const [name, value] of tokens) {
      expect(channels(value), name).toBe(phone.get(name));
    }
  });

  it("gives a colour that means something the web's value", () => {
    for (const name of ["success", "info", "destructive", "warning"]) {
      expect(web.has(name), `--${name} is missing on the web`).toBe(true);
      expect(phone.get(name), `--${name}`).toBe(channels(web.get(name)!));
    }
  });

  it("uses the same radii and spacing", () => {
    const radius =
      /export const RADIUS = \{([\s\S]*?)\}/.exec(phoneTokens)?.[1] ?? "";
    const phoneRadius = (role: string) =>
      `${new RegExp(`\\b${role}: (\\d+),`).exec(radius)?.[1]}px`;
    expect(web.get("radius-card")).toBe("var(--card-radius)");
    expect(web.get("radius-shell")).toBe("var(--shell-radius)");
    expect(web.get("card-radius")).toBe(phoneRadius("card"));
    expect(web.get("shell-radius")).toBe(phoneRadius("sheet"));
    expect(web.get("spacing-card")).toBe("20px");
    expect(web.get("spacing-row")).toBe("12px");
  });

  it("lays the web's pages on the phone's grounds", () => {
    for (const name of [
      "month",
      "wealth",
      "ahead",
      "sheet",
      "savings",
      "property",
      "investments",
    ] as const) {
      const surface = PHONE_PALETTE[name];
      const stated = groundVars(name);
      expect(stated.get("background"), name).toBe(surface.ground);
      expect(stated.get("foreground"), name).toBe(surface.ink);
      expect(stated.get("muted-foreground"), name).toBe(surface.soft);
    }
  });

  it("states the phone's own radii the same way twice", () => {
    // The class and the token, which neither file can import from the other.
    const radius =
      /export const RADIUS = \{([\s\S]*?)\}/.exec(phoneTokens)?.[1] ?? "";
    const classes = read("apps/mobile/tailwind.config.js");
    for (const role of ["control", "card", "sheet"]) {
      const token = new RegExp(`\\b${role}: (\\d+),`).exec(radius)?.[1];
      const named = new RegExp(`\\b${role}: "(\\d+)px",`, "g");
      const values = [...classes.matchAll(named)].map((match) => match[1]);
      expect(token, role).toBeDefined();
      expect(values, role).toContain(token);
    }
  });
});
