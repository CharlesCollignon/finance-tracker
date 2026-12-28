import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { DESIGN_PALETTES } from "./design-palettes";

/**
 * The web and the phone keep their design tokens in three places — the web's
 * `globals.css`, the phone's `global.css` (channels, for Tailwind's alpha
 * modifiers) and the phone's `theme/tokens.ts` (for call sites a class cannot
 * reach). They had drifted apart before; this fails the moment one of them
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

const web = cssVars(webCss);
const phone = cssVars(phoneCss);
const tokens = tokenColors(phoneTokens);

describe("design tokens, web against phone", () => {
  it("finds the palettes it compares", () => {
    expect(phone.size).toBeGreaterThan(20);
    expect(tokens.size).toBeGreaterThan(20);
  });

  it("gives every colour the phone defines the web's value", () => {
    for (const [name, value] of phone) {
      expect(web.has(name), `--${name} is missing on the web`).toBe(true);
      expect(value, `--${name}`).toBe(channels(web.get(name)!));
    }
  });

  it("keeps tokens.ts in step with the same palette", () => {
    for (const [name, value] of tokens) {
      expect(web.has(name), `${name} is missing on the web`).toBe(true);
      expect(channels(value), name).toBe(channels(web.get(name)!));
    }
  });

  it("uses the same radii and spacing", () => {
    // « Nuit »'s corners; `--radius-card` and `--radius-shell` read them, so
    // the other designs can restate them.
    expect(web.get("radius-card")).toBe("var(--card-radius)");
    expect(web.get("radius-shell")).toBe("var(--shell-radius)");
    expect(web.get("card-radius")).toBe("20px");
    expect(web.get("shell-radius")).toBe("26px");
    expect(web.get("spacing-card")).toBe("20px");
    expect(web.get("spacing-row")).toBe("12px");
  });

  it("states the phone's own radii the same way twice", () => {
    // « Le mix » rounds more than the web does; what must agree is the class
    // and the token, which neither file can import from the other.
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

/** One design's block on the web, `:root[data-design="…"]`, as a map. */
function designBlock(design: string): Map<string, string> {
  const start = webCss.indexOf(`:root[data-design="${design}"]`);
  const end = webCss.indexOf("}", start);
  return cssVars(start < 0 ? "" : webCss.slice(start, end));
}

describe("design tokens, per design, web against phone", () => {
  for (const [design, palette] of Object.entries(DESIGN_PALETTES)) {
    it(`gives « ${design} » the same colours on both`, () => {
      const block = designBlock(design);
      expect(block.size, `no block for ${design} on the web`).toBeGreaterThan(
        10,
      );
      for (const [key, value] of Object.entries(palette)) {
        const name = key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
        // What the block does not restate, it takes from « Nuit ».
        const onWeb = block.get(name) ?? web.get(name);
        expect(onWeb, `--${name} in ${design}`).toBeDefined();
        expect(channels(value), `${design} ${name}`).toBe(channels(onWeb!));
        if (value.startsWith("rgba")) {
          expect(onWeb!.replace(/\s+/g, ""), `${design} ${name} alpha`).toMatch(
            /,0\.1(6|0?)\)$/,
          );
        }
      }
    });
  }
});
