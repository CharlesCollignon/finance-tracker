import type { CSSProperties } from "react";
import { RiseLines } from "@/components/marketing/kit/reveal";
import { widthOf } from "@/components/marketing/kit/widths";
import { cn } from "@/lib/utils";

/**
 * A page's name, as large as its letters allow: on one line across the band,
 * or a word a line without the room for it. Sized from the words, on the
 * server, so nothing is measured and nothing jumps.
 */
export function Title({
  children,
  className,
}: {
  children: string;
  className?: string;
}) {
  const whole = widthOf(children);
  const word = Math.max(...children.split(" ").map(widthOf));
  return (
    <div
      className="[--size:min(var(--word),11rem)] wide:[--size:min(var(--whole),52svh,29rem)]"
      style={
        {
          "--word": `${(88 / word).toFixed(2)}vw`,
          // The column's own width, and what it stops growing at.
          "--whole": `min(${(92 / whole).toFixed(2)}vw, ${(90 / whole).toFixed(2)}rem)`,
        } as CSSProperties
      }
    >
      <RiseLines
        lines={[children]}
        className={cn(
          // Room under a p or a j, which hang well past a line this tight.
          /[gjpqy]/.test(children) && "wide:pb-[0.12em]",
          "site-big -ml-[0.02em] text-[length:var(--size)] leading-[0.88] wide:whitespace-nowrap",
          className,
        )}
      />
    </div>
  );
}
