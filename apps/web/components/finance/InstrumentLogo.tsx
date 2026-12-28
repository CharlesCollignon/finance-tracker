"use client";

import { useState } from "react";
import { isBitcoinSymbol } from "@finance/core/crypto-holdings";
import { instrumentLogoUrls } from "@finance/core/market/logo";
import { CategoryIcon } from "@/components/finance/CategoryIcon";
import { cn } from "@/lib/utils";

interface InstrumentLogoProps {
  symbol: string | null;
  isin?: string | null;
  name: string;
  fallbackIcon?: string | null;
  className?: string;
}

/**
 * A holding's own mark. Brand marks 404 often, so each place it may be is
 * tried in turn (`instrumentLogoUrls`), and the category's icon stands in
 * once none has it.
 */
export function InstrumentLogo({
  symbol,
  isin = null,
  name,
  fallbackIcon = null,
  className,
}: InstrumentLogoProps) {
  const urls = instrumentLogoUrls({ symbol, isin, name });
  // What failed, rather than how many did: another holding's marks, or an
  // ISIN found since, are then tried without anything to reset.
  const [failed, setFailed] = useState<readonly string[]>([]);
  const src = urls.find((url) => !failed.includes(url));

  // Bitcoin carries the app's own mark: a whole disc, nothing to crop.
  if (isBitcoinSymbol(symbol)) {
    return <BitcoinMark title={name} className={className} />;
  }

  if (!src) {
    return (
      <CategoryIcon
        // A line of its own has no category, and is an investment still.
        icon={fallbackIcon ?? "trend-up"}
        className={cn("rounded-full", className)}
      />
    );
  }

  return (
    <span
      className={cn(
        "flex size-8 shrink-0 items-center justify-center overflow-hidden",
        "rounded-full bg-white",
        className,
      )}
    >
      {/* next/image would need every logo host allow-listed and cannot fall
          back when one fails. */}
      {/* eslint-disable-next-line @next/next/no-img-element -- see above */}
      <img
        key={src}
        src={src}
        alt=""
        title={name}
        referrerPolicy="no-referrer"
        loading="lazy"
        className="size-full origin-center scale-125 object-cover object-center"
        onError={() => setFailed((gone) => [...gone, src])}
      />
    </span>
  );
}

/** The Bitcoin mark (`public/logos/bitcoin.png`), as a round logo. */
function BitcoinMark({
  title,
  className,
}: {
  title?: string;
  className?: string;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- a 9 KB local mark
    <img
      src="/logos/bitcoin.png"
      alt=""
      title={title}
      width={32}
      height={32}
      className={cn("size-8 shrink-0 rounded-full", className)}
    />
  );
}
