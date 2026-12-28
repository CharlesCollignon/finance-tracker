"use client";

import { useId, useState } from "react";
import {
  ENTRAIDE_RULES,
  threadHref,
  type EntraideRule,
} from "@finance/core/entraide";
import {
  entraideErrorText,
  type EntraideCopy,
} from "@finance/core/entraide-copy";
import type { ModerationItem } from "@finance/data/entraide-moderation";
import { moderate } from "@/lib/actions/entraide-moderation";
import {
  CTA_BASE,
  CTA_SIZES,
  CTA_SOLID,
} from "@/components/marketing/cta-classes";
import { EntraideText } from "@/components/marketing/entraide/EntraideText";
import {
  Field,
  fieldClass,
  FormButtons,
  Refusal,
  Reveal,
  RuleChoice,
} from "@/components/marketing/entraide/form";
import { Choice } from "@/components/marketing/feature/parts";
import { marketingFocus } from "@/components/marketing/marketing-focus";
import { countLabel } from "@/components/marketing/nouveautes-copy";
import { cn } from "@/lib/utils";

type Measure = "hide" | "bar";

type Decision =
  | { action: "keep" }
  | { action: "unbar" }
  | { action: "hide"; rule: EntraideRule; facts: string }
  | { action: "bar"; rule: EntraideRule; facts: string };

/**
 * The queue, one reported thing at a time: its words, who wrote them, the
 * reports and their reasons. « Garder », « Masquer », « Exclure le
 * pseudonyme »: a measure asks for the rule and the facts, which its author
 * reads on the message; once decided, the same reason is ready to send by
 * email.
 */
export function ModerationQueue({
  items,
  copy,
}: {
  items: ModerationItem[];
  copy: EntraideCopy;
}) {
  // What was decided on this visit stays, with its email to send, even
  // once the queue read again no longer lists it.
  const [decided, setDecided] = useState<
    { item: ModerationItem; decision: Decision }[]
  >([]);
  const open = items.filter(
    (item) => !decided.some((done) => done.item.target === item.target),
  );
  if (open.length + decided.length === 0) {
    return <p className="site-lead">{copy.moderation.empty}</p>;
  }
  return (
    <ul className="flex flex-col gap-1.5">
      {decided.map(({ item, decision }) => (
        <Item
          key={item.target}
          item={item}
          copy={copy}
          decided={decision}
          onDecided={() => undefined}
        />
      ))}
      {open.map((item) => (
        <Item
          key={item.target}
          item={item}
          copy={copy}
          decided={null}
          onDecided={(decision) =>
            setDecided((current) => [...current, { item, decision }])
          }
        />
      ))}
    </ul>
  );
}

function Item({
  item,
  copy,
  decided,
  onDecided,
}: {
  item: ModerationItem;
  copy: EntraideCopy;
  decided: Decision | null;
  onDecided: (decision: Decision) => void;
}) {
  const words = copy.moderation;
  const [measure, setMeasure] = useState<Measure | null>(null);
  const [rule, setRule] = useState<EntraideRule>(
    item.reports[0]?.reason ?? "other",
  );
  const [facts, setFacts] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const factsId = useId();
  const href = threadHref(item.threadId, item.threadTitle);
  const linkClass = cn(
    "rounded-lg font-semibold underline underline-offset-4 hover:decoration-2",
    marketingFocus,
  );

  async function act(input: Decision) {
    const authorId = item.author.id ?? "";
    setPending(true);
    setError(null);
    const result = await moderate({
      target: item.target,
      ...(input.action === "unbar" || input.action === "bar"
        ? { ...input, authorId }
        : input),
    });
    setPending(false);
    if (!result.success) {
      setError(entraideErrorText(copy, result.error));
      return;
    }
    setMeasure(null);
    onDecided(input);
  }

  return (
    <li className="flex flex-col gap-6 rounded-[34px] bg-card p-5 wide:p-9">
      <div>
        <h2 className="site-big text-[2.5rem] leading-none">
          {countLabel(words.reports, item.reports.length)}
          {item.automaticallyHidden ? `, ${words.auto.toLowerCase()}` : ""}
        </h2>
        <p className="mt-3 text-lg text-muted-foreground">
          {item.kind === "post" ? words.question : words.answer} {words.in}{" "}
          <a
            href={href}
            target="_blank"
            rel="noopener"
            className={cn(linkClass, "text-foreground")}
          >
            {item.threadTitle || copy.list.gone}
          </a>{" "}
          {words.by}{" "}
          <span className="font-semibold text-foreground">
            {item.author.handle ?? "—"}
          </span>
          {item.author.barred ? ` (${words.barred})` : ""}
          {item.author.email ? (
            <>
              {", "}
              <a href={`mailto:${item.author.email}`} className={linkClass}>
                {item.author.email}
              </a>
            </>
          ) : null}
        </p>
      </div>

      <div className="rounded-[22px] bg-secondary px-5 py-4">
        {item.title ? (
          <p className="mb-3 text-xl font-semibold leading-tight">
            {item.title}
          </p>
        ) : null}
        <EntraideText markdown={item.body || " "} />
      </div>

      <ul className="flex flex-col gap-1.5 text-lg">
        {item.reports.map((report) => (
          <li key={report.id}>
            <span className="font-semibold">{copy.rules[report.reason]}</span>
            {report.note ? `\u00a0: ${report.note}` : ""}
          </li>
        ))}
      </ul>

      {decided ? (
        <Decided item={item} decision={decided} href={href} copy={copy} />
      ) : (
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Choice
              active={false}
              onClick={() => void act({ action: "keep" })}
              disabled={pending}
            >
              {words.keep}
            </Choice>
            <Choice
              onClick={() => setMeasure(measure === "hide" ? null : "hide")}
              active={measure === "hide"}
              disabled={pending || item.status === "deleted"}
            >
              {words.hide}
            </Choice>
            {item.author.id && !item.author.barred ? (
              <Choice
                onClick={() => setMeasure(measure === "bar" ? null : "bar")}
                active={measure === "bar"}
                disabled={pending}
              >
                {words.bar}
              </Choice>
            ) : null}
            {item.author.id && item.author.barred ? (
              <Choice
                active={false}
                onClick={() => void act({ action: "unbar" })}
                disabled={pending}
              >
                {words.unbar}
              </Choice>
            ) : null}
          </div>
          <Reveal show={measure !== null}>
            <form
              className="flex flex-col gap-6 pt-7"
              onSubmit={(event) => {
                event.preventDefault();
                void act({ action: measure ?? "hide", rule, facts });
              }}
            >
              <RuleChoice
                label={words.rule}
                rules={ENTRAIDE_RULES}
                value={rule}
                onChange={setRule}
                copy={copy}
              />
              <Field id={factsId} label={words.facts}>
                <textarea
                  id={factsId}
                  value={facts}
                  onChange={(event) => setFacts(event.target.value)}
                  rows={3}
                  maxLength={2000}
                  placeholder={words.factsPlaceholder}
                  className={cn(fieldClass, "resize-y leading-normal")}
                />
              </Field>
              <FormButtons
                submit={words.confirm}
                pending={pending}
                ready={facts.trim().length > 0}
                cancel={words.cancel}
                onCancel={() => setMeasure(null)}
              />
            </form>
          </Reveal>
          <div className="mt-3">
            <Refusal>{error}</Refusal>
          </div>
        </div>
      )}
    </li>
  );
}

/** What was decided, and its reason as an email the moderator sends. */
function Decided({
  item,
  decision,
  href,
  copy,
}: {
  item: ModerationItem;
  decision: Decision;
  href: string;
  copy: EntraideCopy;
}) {
  const words = copy.moderation;
  const mail =
    (decision.action === "hide" || decision.action === "bar") &&
    item.author.email
      ? `mailto:${item.author.email}?subject=${encodeURIComponent(
          words.mailSubject,
        )}&body=${encodeURIComponent(
          [
            decision.action === "hide"
              ? words.mailHidden.replace(
                  "{where}",
                  `«\u00a0${item.threadTitle}\u00a0» (${
                    typeof window === "undefined" ? "" : window.location.origin
                  }${href})`,
                )
              : words.mailBarred,
            words.mailRule.replace("{rule}", copy.rules[decision.rule]),
            words.mailFacts.replace("{facts}", decision.facts),
            words.mailHow.replace(
              "{how}",
              item.reports.length > 0 ? words.mailReport : words.mailOwn,
            ),
            "",
            words.mailChallenge,
            "",
            "Pluclair",
          ].join("\n"),
        )}`
      : null;
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
      <p className="text-lg font-semibold">{words.done}</p>
      {mail ? (
        <a href={mail} className={cn(CTA_BASE, CTA_SIZES.lg, CTA_SOLID)}>
          {words.mail}
        </a>
      ) : null}
    </div>
  );
}
