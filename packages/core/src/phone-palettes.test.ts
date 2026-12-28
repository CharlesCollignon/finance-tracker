import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { DESIGN_PALETTES } from "./design-palettes";
import { DESIGNS } from "./designs";
import { PHONE_NEUTRALS, PHONE_PALETTES, type Surface } from "./phone-palettes";

/** WCAG 2.2 relative luminance and contrast. */
function luminance(hex: string): number {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
}

/** An ink laid faintly over a ground, as `bg-well` does. */
function wash(ink: string, ground: string, alpha: number): string {
  const at = (hex: string, i: number) => parseInt(hex.slice(i, i + 2), 16);
  return `#${[1, 3, 5]
    .map((i) =>
      Math.round(at(ink, i) * alpha + at(ground, i) * (1 - alpha))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
}

/** What a design has before the phone's neutrals are laid over it. */
function webPalette(design: (typeof DESIGNS)[number]): Record<string, string> {
  if (design !== "nuit") {
    return { ...DESIGN_PALETTES[design] };
  }
  const tokens = readFileSync(
    new URL("../../../apps/mobile/src/theme/tokens.ts", import.meta.url),
    "utf8",
  );
  return Object.fromEntries(
    [...tokens.matchAll(/^ {2}(\w+): "(#[0-9a-f]{6})",$/gm)].map((m) => [
      m[1]!,
      m[2]!,
    ]),
  );
}

const AA = 4.5;

describe("the phone's colours", () => {
  for (const design of DESIGNS) {
    const palette = PHONE_PALETTES[design];
    const surfaces: [string, Surface][] = [
      ["month", palette.month],
      ["wealth", palette.wealth],
      ["ahead", palette.ahead],
      ["sheet", palette.sheet],
      ["savings", palette.savings],
      ["property", palette.property],
      ["investments", palette.investments],
    ];

    it(`${design}: words read on every ground`, () => {
      for (const [name, { ground, ink, soft }] of surfaces) {
        expect(contrast(ink, ground), `${name} ink`).toBeGreaterThan(AA);
        expect(contrast(soft, ground), `${name} soft`).toBeGreaterThan(AA);
      }
      expect(contrast(palette.sheet.ink, palette.raised)).toBeGreaterThan(AA);
      for (const pair of [palette.action, palette.danger]) {
        expect(contrast(pair.ink, pair.ground)).toBeGreaterThan(AA);
      }
    });

    it(`${design}: the pages, and the cards of the pile, tell apart`, () => {
      const pages = [palette.month, palette.wealth, palette.ahead];
      const cards = [
        palette.wealth,
        palette.savings,
        palette.property,
        palette.investments,
      ];
      for (const group of [pages, cards]) {
        const grounds = group.map(({ ground }) => ground);
        expect(new Set(grounds).size).toBe(grounds.length);
      }
    });

    it(`${design}: the parts of « Reste chaque mois » tell apart`, () => {
      const parts = [
        palette.raised,
        palette.savings.ground,
        palette.investments.ground,
        palette.sheet.soft,
      ].map((hex) =>
        [1, 3, 5].map((at) => Number.parseInt(hex.slice(at, at + 2), 16)),
      );
      parts.forEach((part, index) => {
        for (const other of parts.slice(index + 1)) {
          const apart = Math.hypot(...part.map((v, at) => v - other[at]!));
          expect(apart).toBeGreaterThan(36);
        }
      });
    });
  }

  for (const design of DESIGNS) {
    const neutrals = { ...webPalette(design), ...PHONE_NEUTRALS[design] };

    it(`${design}: words read on the screens behind the pages`, () => {
      const { background, card, foreground, secondary } = neutrals;
      const well = wash(foreground!, card!, 0.07);
      const button = wash(foreground!, card!, 0.1);
      for (const ground of [background!, card!, secondary!, well, button]) {
        expect(contrast(foreground!, ground)).toBeGreaterThan(AA);
        expect(contrast(neutrals.mutedForeground!, ground)).toBeGreaterThan(AA);
        expect(contrast(neutrals.primaryInk!, ground)).toBeGreaterThan(AA);
      }
      for (const [ink, ground] of [
        [neutrals.primaryForeground!, neutrals.primary!],
        [neutrals.destructiveForeground!, neutrals.destructive!],
      ]) {
        expect(contrast(ink!, ground!)).toBeGreaterThan(AA);
      }
    });

    it(`${design}: a card shows without an edge`, () => {
      expect(contrast(neutrals.card!, neutrals.background!)).toBeGreaterThan(
        1.1,
      );
    });
  }
});
