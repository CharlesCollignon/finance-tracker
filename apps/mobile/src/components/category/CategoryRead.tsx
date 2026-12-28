import { useState } from "react";
import type { CategoryFacts } from "@finance/core/category-facts";
import {
  renderCategoryRead,
  type CategoryRead as CategoryReadValue,
} from "@finance/core/category-read";
import { LOCALE_LABELS, type Locale } from "@finance/core/i18n/locale";
import { exactModelLabel } from "@finance/core/model-name";

import { WrittenRead } from "@/components/ai/WrittenRead";
import { ConnectAiInvite } from "@/components/ConnectAiInvite";
import { Text } from "@/components/ui/Text";
import { writeCategoryRead } from "@/lib/category-screen";
import { useFormatCurrency } from "@/providers/CurrencyProvider";
import { useLocale, useT } from "@/providers/LocaleProvider";
import { useToast } from "@/providers/ToastProvider";

/**
 * A category, in words — the web's `CategoryRead`, at phone width.
 *
 * The prose is a model's, every figure in it is the app's: the model writes
 * `{{fact:id}}` and `renderCategoryRead` puts the app's own formatted value
 * there, rendered from the current figures, so a number here can never
 * contradict the bars above it. Said plainly: this was written by a model.
 */
export function CategoryRead({
  categoryId,
  categoryName,
  read,
  readFacts,
  readLocale,
  thin,
  writesLeft,
  writable,
  account,
  writerBrand,
  readModel,
}: {
  categoryId: string;
  categoryName: string;
  /** Null when nothing has been written for this category. */
  read: CategoryReadValue | null;
  /** The category's current figures, labelled in `readLocale`. */
  readFacts: CategoryFacts | null;
  /** The language the prose is in, which may not be the reader's. */
  readLocale: Locale;
  /** Too little recorded to be worth a read; the writer is not offered. */
  thin: boolean;
  writesLeft: number;
  /** Whether a read can be asked for from this build at all. */
  writable: boolean;
  /** Written on the user's own AI account: no count, and an invitation without one. */
  account: boolean;
  writerBrand: string;
  /** The model recorded on the stored read, when there is one. */
  readModel: string | null;
}) {
  const t = useT();
  const locale = useLocale();
  const { toast } = useToast();
  const formatMoney = useFormatCurrency();
  const [pending, setPending] = useState(false);
  const [left, setLeft] = useState(writesLeft);

  const rendered =
    read && readFacts
      ? renderCategoryRead(read, readFacts, formatMoney, readLocale)
      : null;
  const inAnotherLanguage = Boolean(rendered) && readLocale !== locale;

  // Too little recorded to be worth offering one: the server refuses it.
  if (!rendered && thin) {
    return null;
  }
  // Nothing to show and nothing that could be written: with no AI account
  // connected, the card that says how to connect one, where the read would be.
  if (!rendered && !writable) {
    return !account ? <ConnectAiInvite variant="card" /> : null;
  }

  async function write() {
    if (pending) {
      return;
    }
    setPending(true);
    const outcome = await writeCategoryRead(categoryId);
    setPending(false);
    if (outcome.writesLeft !== null) {
      setLeft(outcome.writesLeft);
    }
    if (outcome.message || outcome.written) {
      toast(
        outcome.message ??
          t("categoryRead.writtenToast", { category: categoryName }),
        outcome.written ? "success" : "error",
      );
    }
  }

  const again = rendered !== null;
  const label = pending
    ? t("categoryRead.writing")
    : left <= 0
      ? t("categoryRead.noReadsLeft")
      : account
        ? t(again ? "aiAccount.writeAgain" : "aiAccount.writeOne", {
            model: writerBrand,
          })
        : t(again ? "categoryRead.writeAgain" : "categoryRead.writeOne", {
            left,
            model: writerBrand,
          });

  return (
    <WrittenRead
      title={t("categoryRead.title")}
      source={t("categoryRead.subtitle", { model: writerBrand })}
      written={
        rendered
          ? {
              observations: rendered.observations,
              suggestions: rendered.suggestions,
              suggestionsTitle: t("monthRead.suggestionsHeading"),
            }
          : null
      }
      empty={t("categoryRead.empty")}
      notes={[
        inAnotherLanguage ? (
          <Text key="language" variant="muted" className="text-xs">
            {t("categoryRead.writtenInOtherLanguage", {
              language: LOCALE_LABELS[readLocale],
            })}
          </Text>
        ) : null,
      ]}
      // Which model, exactly: off this read rather than today's settings.
      byline={
        rendered
          ? readModel === null
            ? t("categoryRead.writtenByUnknown")
            : t("categoryRead.writtenBy", {
                model: exactModelLabel(readModel),
              })
          : undefined
      }
      model={readModel}
      connect={!writable && !account}
      write={
        writable
          ? {
              label,
              writer: writerBrand,
              disabled: pending || left <= 0,
              onPress: () => void write(),
            }
          : undefined
      }
    />
  );
}
