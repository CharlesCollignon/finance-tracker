import { Children, isValidElement, type ReactNode } from "react";
import { Orb } from "@/components/brand/Orb";
import { formatFullDate } from "@finance/core/constants";
import { marketingFocus } from "@/components/marketing/marketing-focus";
import { cn } from "@/lib/utils";

/**
 * The components a guide is written with, beyond Markdown: steps, where it
 * is in Pluclair, a comparison, a note, and the sources with the day they
 * were checked. Available in every guide without an import
 * (`mdx-components.tsx`).
 */

/** Numbered steps, each beside its number. */
export function Steps({ children }: { children?: ReactNode }) {
  const steps = Children.toArray(children).filter(isValidElement);
  return (
    <ol className="my-8 grid gap-7">
      {steps.map((step, index) => (
        <li
          key={index}
          className="grid grid-cols-[3.25rem_minmax(0,1fr)] gap-3 wide:grid-cols-[5rem_minmax(0,1fr)]"
        >
          <span
            aria-hidden
            className="site-big text-[4rem] leading-[0.8] text-[#b5480f] wide:text-[6rem]"
          >
            {index + 1}
          </span>
          <div className="[&_p]:my-0">{step}</div>
        </li>
      ))}
    </ol>
  );
}

export function Step({ children }: { children?: ReactNode }) {
  return <div>{children}</div>;
}

/** Where a thing lives in the app, said beside the prose about it. */
export function InPluclair({
  where,
  children,
}: {
  where: string;
  children?: ReactNode;
}) {
  return (
    <aside className="ground-sheet my-10 rounded-[34px] px-6 pb-7 pt-6 wide:px-9 wide:pb-9 wide:pt-8 [&>p]:mb-0 [&>p]:mt-3">
      <h3 className="flex items-center gap-3 text-xl font-semibold leading-tight">
        <Orb size="1.75rem" tone="mark" className="shrink-0" />
        Dans Pluclair, {where}
      </h3>
      {children}
    </aside>
  );
}

/** A note beside the line of the text: what is true, but not the point. */
export function Aside({ children }: { children?: ReactNode }) {
  return (
    <aside className="my-7 rounded-[26px] bg-card px-6 py-5 wide:px-8 wide:py-6 [&>p]:my-0">
      {children}
    </aside>
  );
}

export interface EnvelopeRow {
  name: string;
  /** What can go in it. */
  holds: string;
  ceiling: string;
  /** When the money can come out without losing what makes it worth it. */
  out: string;
  /** How gains are taxed, in a few words. */
  tax: string;
}

const COLUMNS = [
  ["holds", "Ce qu’on y met"],
  ["ceiling", "Plafond des versements"],
  ["out", "Quand sortir l’argent"],
  ["tax", "Sur les gains"],
] as const;

const GROUNDS = ["month", "ahead", "property", "investments"] as const;

/**
 * The four envelopes side by side, a block each, the same questions in the
 * same order. The figures are the law's on the day in `checked`.
 */
export function Envelopes({
  rows,
  checked,
}: {
  rows: EnvelopeRow[];
  checked: string;
}) {
  return (
    <figure className="my-10">
      <ul className="grid gap-2 sm:grid-cols-2">
        {rows.map((row, index) => (
          <li
            key={row.name}
            className={`ground-${GROUNDS[index % GROUNDS.length]} rounded-[34px] px-6 pb-7 pt-5 wide:px-7`}
          >
            <p className="site-big text-[clamp(2.75rem,4.4vw,3.75rem)] leading-none">
              {row.name}
            </p>
            <dl className="mt-5 flex flex-col gap-4 text-lg leading-snug">
              {COLUMNS.map(([key, label]) => (
                <div key={key}>
                  <dt className="text-base text-muted-foreground">{label}</dt>
                  <dd className="mt-0.5 font-medium">{row[key]}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
      <figcaption className="mt-4 text-[1.0625rem] leading-snug text-muted-foreground">
        Règles en vigueur au {formatFullDate(checked, "fr")} ; elles changent
        avec les lois de finances.
      </figcaption>
    </figure>
  );
}

/** Where the figures come from, and the day each page was read. */
export function Sources({
  items,
}: {
  items: { label: string; href: string; checked: string }[];
}) {
  return (
    <section className="mt-16">
      <h2 className="text-xl font-semibold">Sources</h2>
      <ul className="mt-3 flex flex-col gap-2.5 text-[1.0625rem] leading-snug text-muted-foreground">
        {items.map((item) => (
          <li key={item.href}>
            <a
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                "rounded-lg font-medium text-foreground underline underline-offset-4 hover:decoration-2",
                marketingFocus,
              )}
            >
              {item.label}
            </a>
            , lu le {formatFullDate(item.checked, "fr")}
          </li>
        ))}
      </ul>
    </section>
  );
}
