import { useState } from "react";
import { View } from "react-native";

import {
  confirmLabel,
  describeFulfilment,
  type FulfilmentProposal,
} from "@finance/core/recurring-fulfilment";
import { formatShortDate, relativeDayLabel } from "@finance/core/constants";

import { AskCard } from "@/components/AskCard";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { fulfilOccurrence, refuseFulfilment } from "@/lib/mutations";
import { useFormatCurrency } from "@/providers/CurrencyProvider";
import { useToast } from "@/providers/ToastProvider";
import { useLocale, useT } from "@/providers/LocaleProvider";

interface ArrivedChargesProps {
  proposals: FulfilmentProposal[];
}

/**
 * "Did this arrive?" — the one question the app cannot answer for itself.
 *
 * A recurring template says €780 leaves on the 5th. The bank says €780 left
 * on the 4th. Whether those are the same rent is a judgement, and getting it
 * wrong in either direction is expensive: call them the same when they are
 * not and a real payment disappears from the forecast; call them different
 * and the month counts the rent twice, which on a salary means a whole
 * month's income added to a figure the user is about to spend against.
 *
 * So it is asked, every time. The web twin carries the same reasoning and the
 * same thresholds; the rules themselves are shared in
 * `@finance/core/recurring-fulfilment`, so the two apps cannot drift on what
 * counts as a candidate.
 */
export function ArrivedCharges({
  proposals,
}: ArrivedChargesProps) {
  const t = useT();
  const locale = useLocale();
  const { toast } = useToast();
  const formatEuro = useFormatCurrency();
  const [pending, setPending] = useState(false);
  const [answered, setAnswered] = useState<Set<string>>(new Set());

  // An answer only hides its proposal until the screen's next read says it
  // is gone. Kept for good, a proposal reopened somewhere else — undone on
  // the web, a moved income put back — would stay invisible here until the
  // screen remounted. Adjusted while rendering, the pattern React documents
  // for "reset state when an input changes".
  const [offered, setOffered] = useState(proposals);
  if (offered !== proposals) {
    setOffered(proposals);
    const present = new Set(proposals.map((proposal) => proposal.key));
    setAnswered((current) => {
      const kept = [...current].filter((key) => present.has(key));
      return kept.length === current.size ? current : new Set(kept);
    });
  }

  const waiting = proposals.filter((proposal) => !answered.has(proposal.key));

  if (waiting.length === 0) {
    return null;
  }

  function answer(
    proposal: FulfilmentProposal,
    work: () => Promise<{ error?: string; message?: string }>,
  ) {
    if (pending) {
      return;
    }
    // Removed first, restored on failure. A row that vanished without the
    // decision being recorded is how a charge silently keeps its forecast.
    setAnswered((current) => new Set(current).add(proposal.key));
    setPending(true);

    void (async () => {
      const result = await work();
      setPending(false);

      if (result.error) {
        setAnswered((current) => {
          const next = new Set(current);
          next.delete(proposal.key);
          return next;
        });
        toast(result.error, "error");
        return;
      }

      toast(result.message ?? t("fulfilment.done"), "success");
    })();
  }

  /**
   * Every waiting pairing at once — the web card's twin. A salary paid early
   * usually brings its savings and its broker transfer with it, and three
   * presses of "Compter pour octobre" is one decision asked three times. One
   * at a time, so two confirmations never race for the same row.
   */
  function confirmAll() {
    if (pending) {
      return;
    }
    const batch = waiting;
    setAnswered((current) => {
      const next = new Set(current);
      batch.forEach((proposal) => next.add(proposal.key));
      return next;
    });
    setPending(true);

    void (async () => {
      let confirmed = 0;
      let firstError: string | null = null;
      const failed: string[] = [];
      for (const proposal of batch) {
        const result = await fulfilOccurrence(
          proposal.templateId,
          proposal.occurredOn,
          proposal.transactionId,
          locale,
        );
        if (result.error) {
          failed.push(proposal.key);
          firstError = firstError ?? result.error;
        } else {
          confirmed += 1;
        }
      }
      setPending(false);
      if (failed.length > 0) {
        setAnswered((current) => {
          const next = new Set(current);
          failed.forEach((key) => next.delete(key));
          return next;
        });
        toast(firstError!, "error");
      }
      if (confirmed > 0) {
        toast(t("fulfilment.allConfirmed", { count: confirmed }), "success");
      }
    })();
  }

  return (
    <View className="mt-7">
      <Section title={t("fulfilment.askTitle", { count: waiting.length })}>
        <View className="gap-2">
          {waiting.map((proposal) => {
            const income = proposal.categoryType === "income";
            return (
              <AskCard
                key={proposal.key}
                name={proposal.label}
                amount={`${income ? "+" : "−"}${formatEuro(proposal.actualAmount)}`}
                income={income}
                details={[
                  relativeDayLabel(proposal.actualOn, formatShortDate, locale),
                  // The bank's own words, so the row is recognisable as the
                  // thing on the statement rather than our summary of it.
                  proposal.actualNote,
                  describeFulfilment(proposal, formatEuro, locale),
                ]}
                answers={
                  <>
                    <Button
                      className="grow"
                      size="sm"
                      // "Compter pour octobre" for a salary paid early for next
                      // month: that is what pressing it does.
                      label={confirmLabel(proposal, locale)}
                      accessibilityLabel={`${confirmLabel(proposal, locale)}, ${proposal.label}`}
                      disabled={pending}
                      onPress={() =>
                        answer(proposal, () =>
                          fulfilOccurrence(
                            proposal.templateId,
                            proposal.occurredOn,
                            proposal.transactionId,
                            locale,
                          ),
                        )
                      }
                    />
                    <Button
                      className="grow"
                      size="sm"
                      variant="secondary"
                      label={t("fulfilment.notIt")}
                      accessibilityLabel={t("fulfilment.notThis", {
                        name: proposal.label,
                      })}
                      disabled={pending}
                      onPress={() =>
                        answer(proposal, () =>
                          refuseFulfilment(
                            proposal.templateId,
                            proposal.occurredOn,
                            proposal.transactionId,
                          ),
                        )
                      }
                    />
                  </>
                }
              />
            );
          })}
        </View>
        {/* Under them: read first, then settled in one press. */}
        {waiting.length > 1 ? (
          <Button
            label={t("fulfilment.confirmAll")}
            variant="secondary"
            disabled={pending}
            onPress={confirmAll}
          />
        ) : null}
      </Section>
    </View>
  );
}
