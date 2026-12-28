import { useState } from "react";
import type { MonthFacts } from "@finance/core/month-facts";
import {
  renderMonthRead,
  type MonthRead as MonthReadValue,
} from "@finance/core/month-read";
import type { ReadFreshness } from "@finance/core/month-read-budget";
import { LOCALE_LABELS, type Locale } from "@finance/core/i18n/locale";
import { exactModelLabel } from "@finance/core/model-name";

import { WrittenRead } from "@/components/ai/WrittenRead";
import { ConnectAiInvite } from "@/components/ConnectAiInvite";
import { Text } from "@/components/ui/Text";
import { writeMonthRead } from "@/lib/month-read";
import { useFormatCurrency } from "@/providers/CurrencyProvider";
import { useLocale, useT } from "@/providers/LocaleProvider";
import { useOwner } from "@/providers/OwnerProvider";
import { useToast } from "@/providers/ToastProvider";

interface MonthReadProps {
  year: number;
  month: number;
  monthLabel: string;
  read: MonthReadValue | null;
  freshness: ReadFreshness | null;
  /** The figures as they stand now — what the read renders against. */
  facts: MonthFacts;
  /** The same figures, labelled in the language the read was written in. */
  readFacts: MonthFacts;
  /** The language the prose is in, which may not be the reader's. */
  readLocale: Locale;
  writesLeft: number;
  /** Whether a read can be written from this build at all. */
  writable: boolean;
  /**
   * Written on the user's own AI account: no count on the button, and a line
   * inviting a connection where there is none.
   */
  account: boolean;
  /**
   * The writer's name, for the control that spends a call — Pluclair's
   * model's maker, or the user's own model. Which exact model wrote a stored
   * read is the separate question `readModel` answers, off the read itself.
   */
  writerBrand: string;
  /** The model recorded on the stored read, when there is one. */
  readModel: string | null;
  onWritten: () => void;
}

/**
 * A month, in words.
 *
 * The web twin carries the reasoning. In short: the prose is a model's and
 * every figure in it is the app's, because the model writes
 * `{{fact:expenses}}` and never a number. That is what lets the currency
 * toggle and the privacy blur work on a written paragraph, and what keeps a
 * figure nobody computed off the screen.
 *
 * The substitution and the verification are shared in
 * `@finance/core/month-read`, so the two apps cannot drift on what a read is
 * allowed to say.
 */
export function MonthRead({
  year,
  month,
  monthLabel,
  read,
  freshness,
  facts,
  readFacts,
  readLocale,
  writesLeft,
  writable,
  account,
  writerBrand,
  readModel,
  onWritten,
}: MonthReadProps) {
  const { toast } = useToast();
  const formatEuro = useFormatCurrency();
  const [pending, setPending] = useState(false);
  const [left, setLeft] = useState(writesLeft);

  const locale = useLocale();
  const t = useT();
  // Under « Commun », the space's month: its figures, its quota.
  const { joint, ownerId } = useOwner();
  const rendered = read
    ? renderMonthRead(read, readFacts, formatEuro, readLocale)
    : null;
  // Said rather than smoothed over, as on the web: the write button beside it
  // is the fix, and spending an allowance is not a decision to make for
  // somebody.
  const inAnotherLanguage = Boolean(rendered) && readLocale !== locale;

  // Nothing to show and no way to write one.
  if (!rendered && facts.thin) {
    return null;
  }
  // Nothing to show and no way to write one: with no AI account connected,
  // the card that says how to connect one, where the read would be.
  if (!rendered && !writable) {
    return !account ? <ConnectAiInvite variant="card" /> : null;
  }

  function write() {
    if (pending) {
      return;
    }
    setPending(true);
    void (async () => {
      const outcome = await writeMonthRead(
        year,
        month,
        joint && ownerId ? ownerId : undefined,
      );
      setPending(false);
      if (outcome.writesLeft !== null) {
        setLeft(outcome.writesLeft);
      }
      if (outcome.written) {
        onWritten();
      }
      if (outcome.message || outcome.written) {
        toast(
          outcome.message ?? t("monthRead.writtenToast", { month: monthLabel }),
          outcome.written ? "success" : "error",
        );
      }
    })();
  }

  const again = rendered !== null;
  const label = pending
    ? t("monthRead.writing")
    : left <= 0
      ? t("monthRead.noReadsLeftGeneric")
      : account
        ? t(again ? "aiAccount.writeAgain" : "aiAccount.writeOne", {
            model: writerBrand,
          })
        : t(again ? "monthRead.writeAgain" : "monthRead.writeOne", {
            left,
            model: writerBrand,
          });

  return (
    <WrittenRead
      title={t("monthRead.title")}
      source={t("monthRead.subtitleMobile", { model: writerBrand })}
      written={
        rendered
          ? {
              headline: rendered.headline,
              observations: rendered.observations,
              suggestions: rendered.suggestions,
              suggestionsTitle: t("monthRead.suggestionsHeading"),
            }
          : null
      }
      empty={t("monthRead.empty", { month: monthLabel })}
      notes={[
        freshness ? <Standing key="standing" freshness={freshness} /> : null,
        inAnotherLanguage ? (
          <Text key="language" variant="muted" className="text-xs">
            {t("monthRead.writtenInOtherLanguage", {
              language: LOCALE_LABELS[readLocale],
            })}
          </Text>
        ) : null,
      ]}
      // The model recorded on this read, not today's configuration: a read
      // written six weeks ago was written by whatever answered then.
      byline={
        rendered
          ? readModel === null
            ? t("monthRead.writtenByUnknown")
            : t("monthRead.writtenBy", { model: exactModelLabel(readModel) })
          : undefined
      }
      model={readModel}
      connect={!writable && !account}
      write={
        writable
          ? {
              label,
              spoken: t(
                again ? "monthRead.writeAgainLabel" : "monthRead.writeLabel",
                { model: writerBrand },
              ),
              writer: writerBrand,
              disabled: pending || left <= 0,
              onPress: write,
            }
          : undefined
      }
    />
  );
}

/**
 * How well the read still stands.
 *
 * A month in progress is never called stale, however much has moved — its
 * figures change whenever anything is recorded, and a warning that is always
 * on is one nobody reads.
 */
function Standing({ freshness }: { freshness: ReadFreshness }) {
  const t = useT();
  const { standing, writtenAge: age } = freshness;
  return (
    <Text
      className={
        standing === "moved"
          ? "text-xs text-primary-ink"
          : "text-xs text-muted-foreground"
      }
    >
      {standing === "moved"
        ? t("monthRead.standingMoved", { count: freshness.moved.length, age })
        : t(
            standing === "provisional"
              ? "monthRead.standingProvisional"
              : "monthRead.standingWritten",
            { age },
          )}
    </Text>
  );
}
