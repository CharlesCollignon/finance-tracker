import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import {
  leftFace,
  monthFace,
  parseWidgetMonth,
  parseWidgetWealth,
  wealthFace,
  type WidgetMonthRead,
  type WidgetSetting,
  type WidgetWealthRead,
} from "./widget-faces";

const MONTH: WidgetMonthRead = {
  readOn: "2026-10-09",
  left: { amount: 412.3, payDay: "2026-10-28", perDay: 21.68 },
  month: {
    basis: "balance",
    today: 1684.2,
    end: 2650,
    lastDay: "2026-10-31",
    points: [1900, 1684.2, 2650],
    known: 1,
  },
};

const WEALTH: WidgetWealthRead = {
  readOn: "2026-10-09",
  net: 108884,
  account: 1684,
  savings: 18400,
  property: 61500,
  investments: 27300,
};

const SETTING: WidgetSetting = {
  today: "2026-10-09",
  hidden: false,
  reading: false,
  locale: "fr",
  currency: "EUR",
};

/** `formatCurrency` separates thousands and the sign with no-break spaces. */
const plain = (value: unknown): unknown =>
  JSON.parse(JSON.stringify(value).replace(/[\u00a0\u202f]/g, " "));

const FACES = [
  ["left", (setting: WidgetSetting) => leftFace(MONTH, setting)],
  ["month", (setting: WidgetSetting) => monthFace(MONTH, setting)],
  ["wealth", (setting: WidgetSetting) => wealthFace(WEALTH, setting)],
] as const;

describe("every widget", () => {
  it.each(FACES)("%s: yesterday's figure is not shown", (_, face) => {
    expect(face({ ...SETTING, today: "2026-10-10" }).kind).toBe("note");
  });

  it("says to open the app when nothing was read", () => {
    for (const face of [
      leftFace(null, SETTING),
      monthFace(null, SETTING),
      wealthFace(null, SETTING),
    ]) {
      expect(face).toMatchObject({
        kind: "note",
        note: expect.stringContaining("Ouvrez Pluclair"),
      });
    }
  });

  it.each(FACES)("%s: while it is read, it asks for a moment", (_, face) => {
    expect(
      face({ ...SETTING, today: "2026-10-10", reading: true }),
    ).toMatchObject({ kind: "note", note: "Un instant…" });
    // A figure already there stays meanwhile.
    expect(face({ ...SETTING, reading: true }).kind).toBe("figure");
  });

  it.each(FACES)("%s: hidden, it holds none of the amounts", (_, face) => {
    const shown = face({ ...SETTING, hidden: true });
    expect(shown).toMatchObject({ kind: "figure", hidden: true });
    expect(plain(shown)).toMatchObject({ amount: "8 888 €" });
    const { points: _points, ...said } = shown as { points?: number[] };
    expect(JSON.stringify(plain(said))).not.toMatch(
      /412|21 €|22 €|1 684|2 650|108|18 4|61 5|27 3/,
    );
    expect(shown.spoken).toContain("Montants masqués");
  });
});

describe("leftFace", () => {
  it("says what is left, until when, and what that is a day", () => {
    expect(plain(leftFace(MONTH, SETTING))).toEqual({
      kind: "figure",
      hidden: false,
      title: "Il vous reste",
      amount: "412 €",
      until: "jusqu'au 28 oct.",
      aside: { amount: "22 €", words: "par jour" },
      card: null,
      add: "Ajouter une dépense",
      spoken: "Il vous reste 412 € jusqu'au 28 oct., soit 22 € par jour",
    });
  });

  it("says what is missing below zero, without a minus", () => {
    const read = {
      ...MONTH,
      left: { amount: -80, payDay: "2026-10-28", perDay: null },
    };
    expect(plain(leftFace(read, SETTING))).toMatchObject({
      title: "Il vous manque",
      amount: "80 €",
      until: "d'ici le 28 oct.",
      aside: null,
    });
    // Under the blur, not even that.
    expect(leftFace(read, { ...SETTING, hidden: true })).toMatchObject({
      title: "Il vous reste",
      until: "jusqu'au 28 oct.",
      aside: { amount: null, words: "Montants masqués" },
    });
  });

  it("runs to the month's end with no income set", () => {
    const read = { ...MONTH, left: { ...MONTH.left!, payDay: null } };
    expect(leftFace(read, SETTING)).toMatchObject({
      until: "jusqu'à la fin du mois",
    });
  });

  it("says what a deferred card has spent and when it is debited", () => {
    const read = {
      ...MONTH,
      left: { ...MONTH.left!, card: { amount: 450, debitOn: "2026-10-31" } },
    };
    expect(plain(leftFace(read, SETTING))).toMatchObject({
      card: "dont 450 € de carte, débités le 31 oct.",
    });
  });

  it("asks for the balance when there is none", () => {
    expect(leftFace({ ...MONTH, left: null }, SETTING)).toMatchObject({
      kind: "note",
      note: "Indiquez le solde de votre compte dans Pluclair.",
    });
  });

  it("speaks English for an English phone", () => {
    expect(leftFace(MONTH, { ...SETTING, locale: "en" })).toMatchObject({
      title: "You have",
      amount: "€412",
      until: "until 28 Oct",
      spoken: "You have €412 until 28 Oct, that is €22 a day",
    });
  });
});

describe("monthFace", () => {
  it("says what the account holds and where the month ends", () => {
    expect(plain(monthFace(MONTH, SETTING))).toEqual({
      kind: "figure",
      hidden: false,
      title: "Octobre",
      amount: "1 684 €",
      line: "Prévu le 31 oct. : 2 650 €",
      points: MONTH.month.points,
      known: 1,
      add: "Ajouter une dépense",
      spoken: "Octobre, 1 684 €. Prévu le 31 oct. : 2 650 €",
    });
  });

  it("does not call a month counted from zero a balance", () => {
    const read = {
      ...MONTH,
      month: { ...MONTH.month, basis: "net" as const, today: -120 },
    };
    expect(plain(monthFace(read, SETTING))).toMatchObject({
      amount: "-120 €",
      line: "Ce mois-ci à ce jour",
    });
  });
});

describe("wealthFace", () => {
  it("says the whole, the account in it, and each part", () => {
    expect(plain(wealthFace(WEALTH, SETTING))).toEqual({
      kind: "figure",
      hidden: false,
      title: "Patrimoine",
      amount: "108 884 €",
      line: "dont 1 684 € sur le compte courant",
      parts: [
        { id: "savings", name: "Épargne", amount: "18 400 €" },
        { id: "property", name: "Immobilier", amount: "61 500 €" },
        { id: "investments", name: "Placements", amount: "27 300 €" },
      ],
      spoken:
        "Patrimoine, 108 884 €. dont 1 684 € sur le compte courant. " +
        "Épargne 18 400 €. Immobilier 61 500 €. Placements 27 300 €",
    });
  });

  it("leaves out a part there is none of", () => {
    const face = wealthFace(
      { ...WEALTH, property: null, account: null },
      SETTING,
    );
    expect(face).toMatchObject({
      line: "hors compte courant",
      parts: [{ id: "savings" }, { id: "investments" }],
    });
  });

  it("names the parts there are while it waits, without their amounts", () => {
    expect(
      wealthFace(
        { ...WEALTH, property: null },
        { ...SETTING, today: "2026-10-10" },
      ).parts,
    ).toEqual([
      { id: "savings", name: "Épargne", amount: null },
      { id: "investments", name: "Placements", amount: null },
    ]);
    expect(wealthFace(null, SETTING).parts).toHaveLength(3);
  });

  it("asks for an account when there is nothing at all", () => {
    expect(
      wealthFace(
        {
          ...WEALTH,
          net: 0,
          account: null,
          savings: null,
          property: null,
          investments: null,
        },
        SETTING,
      ).kind,
    ).toBe("note");
  });
});

describe("what the phone stored", () => {
  it("is read back", () => {
    expect(parseWidgetMonth(JSON.stringify(MONTH))).toEqual(MONTH);
    expect(parseWidgetWealth(JSON.stringify(WEALTH))).toEqual(WEALTH);
  });

  it("is refused when it is anything else", () => {
    for (const raw of [
      null,
      "not json",
      "42",
      // What the one widget kept until December 2026.
      JSON.stringify({ left: { amount: 412 }, readOn: "2026-10-09" }),
      JSON.stringify({ ...MONTH, readOn: "today", net: "1" }),
    ]) {
      expect(parseWidgetMonth(raw)).toBeNull();
      expect(parseWidgetWealth(raw)).toBeNull();
    }
  });
});

// The phone has no tests of its own. Its widgets' components are called
// outside React, where what the React Compiler adds to one throws: until
// December 2026 the widget was an empty box on every home screen.
describe("the phone's widget files", () => {
  const folder = join(__dirname, "../../../apps/mobile/src/widget");
  const files = readdirSync(folder).filter((name) => name.endsWith(".tsx"));

  it("are there", () => {
    expect(files).toContain("LeftWidget.tsx");
  });

  it.each(files)("%s keeps the React Compiler out", (name) => {
    expect(readFileSync(join(folder, name), "utf8")).toMatch(
      /^"use no memo";\n/,
    );
  });
});
