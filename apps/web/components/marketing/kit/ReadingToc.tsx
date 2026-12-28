"use client";

import { useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import {
  m,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
} from "motion/react";
import { marketingFocus } from "@/components/marketing/marketing-focus";
import { cn } from "@/lib/utils";

/** Where on the screen a section counts as the one being read. */
const READ_AT = 0.3;

/** Asked again after the first frame, once the text is in the page. */
function subscribeOnce(onChange: () => void): () => void {
  const frame = requestAnimationFrame(onChange);
  return () => cancelAnimationFrame(frame);
}

function readSections(bodyId: string): string {
  const headings = document.querySelectorAll<HTMLElement>(
    `#${bodyId} [data-section]`,
  );
  return JSON.stringify(
    [...headings].map((heading) => ({
      id: heading.id,
      text: heading.textContent ?? "",
    })),
  );
}

export interface ReadingSection {
  id: string;
  text: string;
}

/**
 * Beside a long text, on a desktop: how long it takes or when it changed, and
 * its sections, the ones already read and the one being read in ink, the rest
 * waiting. And across the top of the screen, a line that fills as it is read.
 * Both follow the scroll and nothing else, so reduced motion changes nothing.
 *
 * A guide's sections are found in its text (`data-section`). A text that
 * knows its own hands them over, and they are listed on a phone too.
 */
export function ReadingToc({
  label,
  bodyId,
  sections: given,
  children,
}: {
  label: string;
  bodyId: string;
  sections?: ReadingSection[];
  /** How long it takes, and when it was last touched. */
  children: ReactNode;
}) {
  const raw = useSyncExternalStore(
    subscribeOnce,
    () => readSections(bodyId),
    () => "[]",
  );
  const sections = useMemo(
    () => given ?? (JSON.parse(raw) as ReadingSection[]),
    [given, raw],
  );
  const [active, setActive] = useState<string | null>(null);
  const progress = useMotionValue(0);

  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", () => {
    const body = document.getElementById(bodyId);
    if (!body) {
      return;
    }
    const box = body.getBoundingClientRect();
    const span = Math.max(1, box.height - window.innerHeight * 0.6);
    progress.set(Math.min(1, Math.max(0, -box.top / span)));

    const line = window.innerHeight * READ_AT;
    let current: string | null = null;
    for (const section of sections) {
      const heading = document.getElementById(section.id);
      if (heading && heading.getBoundingClientRect().top <= line) {
        current = section.id;
      }
    }
    setActive((previous) => (previous === current ? previous : current));
  });

  const reached = sections.findIndex((section) => section.id === active);
  return (
    <div className="wide:sticky wide:top-30">
      <m.div
        aria-hidden
        className="fixed inset-x-0 top-0 z-[60] h-1 origin-left bg-foreground"
        style={{ scaleX: progress }}
      />
      <p className="text-[1.0625rem] leading-snug text-muted-foreground">
        {children}
      </p>
      {sections.length > 0 ? (
        <nav
          aria-label={label}
          className={cn("mt-3", !given && "hidden wide:block")}
        >
          <ol>
            {sections.map((section, index) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  aria-current={active === section.id ? "true" : undefined}
                  className={cn(
                    "block w-fit rounded-lg py-2 text-lg font-semibold leading-tight transition-opacity duration-500 hover:opacity-100 wide:py-1.5 wide:text-xl wide:leading-tight",
                    marketingFocus,
                    index <= reached ? "opacity-100" : "wide:opacity-45",
                  )}
                >
                  {section.text}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      ) : null}
    </div>
  );
}
