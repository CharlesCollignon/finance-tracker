"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, m, useReducedMotion } from "motion/react";
import type { AskChatTool } from "@finance/core/ask-chat";
import { EASE_STANDARD } from "@finance/core/motion";
import { Orb } from "@/components/brand/Orb";
import { Choice } from "@/components/marketing/feature/parts";
import { dayInFull } from "@/components/marketing/kit/dates";
import { useWholeCurrency } from "@/components/marketing/kit/use-whole";
import { landingSampleFor } from "@/components/marketing/landing-sample";
import type { LocalisedLandingCopy } from "@/components/marketing/landing-copy";
import { useLocale, useT } from "@/lib/locale-context";

type Copy = LocalisedLandingCopy["demos"]["questions"];

const EASE = [...EASE_STANDARD] as [number, number, number, number];
const THINKS_MS = 1100;

/**
 * « Questions », played: one is asked, large; the orb looks at the figures
 * for a beat, saying which; and the answer arrives word by word, its amounts
 * in bold. The sample's Markdown is read as words here: the list and the
 * table are the app's to draw, the rhythm is the demo's.
 */
export function QuestionsDemo({ copy }: { copy: Copy }) {
  const t = useT();
  const locale = useLocale();
  const euro = useWholeCurrency();
  const still = useReducedMotion() ?? false;
  const { questions, leftToSpend } = landingSampleFor(locale);
  const exchanges: {
    question: string;
    steps: AskChatTool[];
    answer: string;
  }[] = [
    ...questions.exchanges,
    { question: copy.third, steps: ["month"], answer: copy.thirdAnswer },
  ];
  const said: Record<string, string> = {
    ...Object.fromEntries(
      Object.entries(questions.figures).map(([key, value]) => [
        key,
        euro(value),
      ]),
    ),
    left: euro(leftToSpend.amount),
    perDay: euro(leftToSpend.perDay),
    date: dayInFull(leftToSpend.through, locale),
  };
  const [chosen, setChosen] = useState(0);
  const [asked, setAsked] = useState(false);
  const thinking = asked && !still;

  useEffect(() => {
    if (!asked) return;
    const timer = setTimeout(() => setAsked(false), THINKS_MS);
    return () => clearTimeout(timer);
  }, [asked, chosen]);

  const exchange = exchanges[chosen]!;
  const answer = exchange.answer
    .replace(/\*\*/g, "")
    .replace(/\s*\n+(?:- )?/g, " ")
    .split(/\{(\w+)\}/);

  return (
    <div className="site-in mt-9">
      <div className="flex flex-wrap gap-2">
        {exchanges.map((item, index) => (
          <Choice
            key={item.question}
            active={index === chosen}
            onClick={() => {
              setChosen(index);
              setAsked(true);
            }}
          >
            {item.question}
          </Choice>
        ))}
      </div>
      <div className="mt-10 min-h-[26rem]" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <m.div
            key={chosen}
            className="grid gap-8 wide:grid-cols-2 wide:items-start wide:gap-16"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.26, ease: EASE }}
          >
            <p className="site-big text-site-head">{exchange.question}</p>
            <div className="rounded-[34px] bg-card p-6.5 wide:min-h-72 wide:p-10">
              <Orb size="3rem" />
              {thinking ? (
                <div className="mt-6">
                  <p className="site-lead">{t("ask.thinking")}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {exchange.steps.map((tool, index) => (
                      <m.span
                        key={tool}
                        className="inline-flex h-11 items-center rounded-full bg-secondary px-5 text-base font-medium"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.3,
                          delay: 0.15 + 0.3 * index,
                          ease: EASE,
                        }}
                      >
                        {t(`ask.step.${tool}`)}
                      </m.span>
                    ))}
                  </div>
                </div>
              ) : (
                <m.p
                  className="site-lead mt-6"
                  initial="hidden"
                  whileInView="shown"
                  viewport={{ once: true, amount: 0.4 }}
                  variants={{
                    hidden: {},
                    shown: { transition: { staggerChildren: 0.035 } },
                  }}
                >
                  {answer.map((part, index) =>
                    index % 2 === 1 ? (
                      <m.b
                        key={index}
                        variants={WORD}
                        className={
                          part === "date"
                            ? "font-[inherit]"
                            : "site-amount font-semibold text-primary"
                        }
                      >
                        {said[part]}
                      </m.b>
                    ) : (
                      part.split(/(?<=\s)/).map((word, at) => (
                        <m.span key={`${index}-${at}`} variants={WORD}>
                          {word}
                        </m.span>
                      ))
                    ),
                  )}
                </m.p>
              )}
            </div>
          </m.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

const WORD = {
  hidden: { opacity: 0 },
  shown: { opacity: 1, transition: { duration: 0.4 } },
};
