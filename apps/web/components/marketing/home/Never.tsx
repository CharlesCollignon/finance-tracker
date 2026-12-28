"use client";

import { Band } from "@/components/marketing/kit/Band";
import { LitPhrase } from "@/components/marketing/kit/LitPhrase";
import { FadeUp } from "@/components/marketing/kit/reveal";
import { landingCopyFor } from "@/components/marketing/landing-copy";
import { useLocale } from "@/lib/locale-context";

/**
 * Three promises, one a line, each with what it comes down to.
 */
export function Never() {
  const { never } = landingCopyFor(useLocale());
  return (
    <Band ground="sheet">
      <div className="site-in">
        <h2 className="site-name">{never.heading}</h2>
        <ul className="mt-8 grid gap-12 wide:gap-16">
          {never.items.map((item) => (
            <li
              key={item.title}
              className="grid gap-4 wide:grid-cols-[minmax(0,1fr)_minmax(0,23rem)] wide:items-center wide:gap-10"
            >
              <LitPhrase text={item.title} />
              <FadeUp>
                <p className="text-lg leading-snug text-muted-foreground wide:text-xl wide:leading-snug">
                  {item.body}
                </p>
              </FadeUp>
            </li>
          ))}
        </ul>
      </div>
    </Band>
  );
}
