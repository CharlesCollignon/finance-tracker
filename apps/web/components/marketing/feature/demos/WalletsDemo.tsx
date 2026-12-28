"use client";

import { useState } from "react";
import { Choice, Slabs } from "@/components/marketing/feature/parts";
import type { LocalisedLandingCopy } from "@/components/marketing/landing-copy";

type Copy = LocalisedLandingCopy["demos"]["wallets"];

/** An MSCI World tracker's weights, in percent, in the copy's order. */
const WEIGHTS = {
  countries: [71, 6, 4, 3, 3, 13],
  sectors: [24, 15, 12, 11, 10, 28],
};

/** One fund, opened: where its money is, by country or by sector. */
export function WalletsDemo({ copy }: { copy: Copy }) {
  const [by, setBy] = useState<"countries" | "sectors">("countries");
  return (
    <div className="site-in mt-9 [--slab:#fa9f55]">
      <div className="flex flex-wrap gap-2">
        <Choice active={by === "countries"} onClick={() => setBy("countries")}>
          {copy.countriesTab}
        </Choice>
        <Choice active={by === "sectors"} onClick={() => setBy("sectors")}>
          {copy.sectorsTab}
        </Choice>
      </div>
      <div className="mt-8">
        <Slabs
          rows={copy[by].map((name, index) => ({
            name,
            share: WEIGHTS[by][index]!,
            said: `${WEIGHTS[by][index]} %`,
          }))}
        />
      </div>
    </div>
  );
}
