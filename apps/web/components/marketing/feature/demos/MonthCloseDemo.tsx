"use client";

import { useState } from "react";
import { m } from "motion/react";
import { Slider } from "@/components/marketing/feature/parts";
import { Figure } from "@/components/marketing/kit/Figure";
import { useWholeCurrency } from "@/components/marketing/kit/use-whole";
import { landingSample } from "@/components/marketing/landing-sample";
import type { LocalisedLandingCopy } from "@/components/marketing/landing-copy";

type Copy = LocalisedLandingCopy["demos"]["month-close"];

const { close } = landingSample;
const EXPECTED = close.openingBalance + close.recordedIn - close.recordedOut;
/** The far end of the slider, and of both bars. */
const LOW = EXPECTED - 600;
const SPRING = { type: "spring", stiffness: 260, damping: 32 } as const;

/**
 * The close, played: what the rows say the account should hold, over what
 * the bank shows, dragged. What is missing between the two is lit, and is
 * the figure.
 */
export function MonthCloseDemo({ copy }: { copy: Copy }) {
  const euro = useWholeCurrency();
  const [bank, setBank] = useState<number>(close.closingBalance);
  const gap = EXPECTED - bank;
  const share = (bank - LOW) / (EXPECTED - LOW);

  return (
    <div className="site-in mt-12">
      <p className="site-name" aria-live="polite">
        {gap > 0 ? copy.gap : copy.none}
      </p>
      <p className="site-big -ml-[0.02em] text-site-figure text-primary">
        <Figure value={gap} from={0} seconds={0.4} />
      </p>
      <div className="mt-6 grid gap-5">
        <div>
          <Row name={copy.expected} said={euro(EXPECTED)} />
          <m.div
            aria-hidden
            className="mt-2 h-14 origin-left rounded-[22px] bg-secondary wide:h-20 wide:rounded-[28px]"
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, ease: [0.32, 0.72, 0, 1] }}
          />
        </div>
        <div>
          <Row name={copy.bank} said={euro(bank)} />
          <div
            aria-hidden
            className="mt-2 flex h-14 overflow-hidden rounded-[22px] bg-primary wide:h-20 wide:rounded-[28px]"
          >
            <m.div
              className="border-r-4 border-background bg-foreground"
              initial={{ width: "100%" }}
              whileInView={{ width: `${share * 100}%` }}
              viewport={{ once: true }}
              animate={{ width: `${share * 100}%` }}
              transition={SPRING}
            />
          </div>
          <div className="mt-3">
            <Slider
              quiet
              label={copy.bank}
              value={bank}
              min={LOW}
              max={EXPECTED}
              step={2}
              onChange={setBank}
              said={euro(bank)}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ name, said }: { name: string; said: string }) {
  return (
    <p className="flex items-baseline justify-between gap-4 text-lg font-medium wide:text-xl">
      {name}
      <span className="site-amount font-semibold">{said}</span>
    </p>
  );
}
