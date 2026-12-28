"use client";

import { useState } from "react";
import {
  formatDayMonth,
  formatMonthLabel,
  formatShortDate,
} from "@finance/core/constants";
import type { BearingMonth } from "@/lib/bearing/month";
import { BalanceCurve } from "@/components/finance/bearing/BalanceCurve";
import { DeltaChip } from "@/components/finance/bearing/card-parts";
import { DcaStrip } from "@/components/finance/DcaStrip";
import { MonthPicker } from "@/components/layout/MonthPicker";
import { PrivateAmount } from "@/components/layout/PrivateAmount";
import { Fact, PageFigure, PageLine } from "@/components/pages/parts";
import { useLocale, useT } from "@/lib/locale-context";
import { useFormatCurrency } from "@/lib/use-currency";
import { cn } from "@/lib/utils";

/**
 * The face of « Mois »: what is on the account, where the month ends, and
 * the line between them. Moving along the line reads a day out in the big
 * figure's own place.
 *
 * Under the line, small, what the figure rests on: what is still to go out
 * and come in, the lowest day ahead, where the balance was read, and each
 * account's part when there are several.
 */
export function MonthFace({ data }: { data: BearingMonth }) {
  const t = useT();
  const locale = useLocale();
  const format = useFormatCurrency();
  const { balance, source, upcoming } = data;
  const net = balance.basis === "net";
  const [read, setRead] = useState<number | null>(null);
  const under = read === null ? null : (balance.points[read] ?? null);
  const lastDay = balance.points.at(-1)?.date ?? null;
  const value = balance.today ?? balance.end;

  const line = (() => {
    if (under) {
      return t(under.planned ? "mix.plannedOn" : "mix.heldOn", {
        date: formatDayMonth(under.date, locale),
      });
    }
    if (!lastDay) {
      return "";
    }
    const date = formatDayMonth(lastDay, locale);
    if (balance.period === "current") {
      return net ? (
        t("mix.netSoFar")
      ) : (
        <PrivateAmount>
          {t("mix.expected", { date, amount: format(balance.end) })}
        </PrivateAmount>
      );
    }
    if (net) {
      return t("mix.netEnd");
    }
    return t(balance.period === "past" ? "mix.heldOn" : "mix.expectedEnd", {
      date,
    });
  })();

  const caption =
    balance.period === "future"
      ? t("bearingMonth.plannedOnly")
      : net
        ? t("bearingMonth.netCaption")
        : source === "bank"
          ? t("bearingMonth.fromBank")
          : source === "reading"
            ? t("bearingMonth.fromReading")
            : t("bearingMonth.fromClose");

  // The change the month makes: from today for the one in progress, from its
  // first day for the others. A net already is one.
  const from = balance.period === "current" ? balance.today : balance.start;
  const delta = net || from === null ? null : balance.end - from;

  // Only for a balance. A month's running net dips below zero every month
  // before payday, and flagging that as the account's lowest point would be
  // an alarm about a figure that is not a balance at all.
  const lowest = balance.lowest;
  const showLowest =
    !net &&
    lowest !== null &&
    balance.period !== "past" &&
    lowest.value < Math.min(balance.end, balance.today ?? balance.start);

  return (
    <>
      <PageFigure
        value={value}
        reading={under?.value ?? null}
        // Red only where a balance is below zero, an overdrawn account. A
        // net below zero is spending before income, most of every month.
        negative={!net && (under?.value ?? value) < 0}
      />
      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
        <PageLine>{line}</PageLine>
        {delta !== null && Math.abs(delta) >= 1 && !under ? (
          <DeltaChip
            value={delta}
            label={t("bearingMonth.fromToday", { amount: format(delta) })}
          />
        ) : null}
      </div>

      <BalanceCurve
        points={balance.points}
        outflows={data.outflows}
        today={balance.period === "current" ? data.today : null}
        format={format}
        label={t(
          net ? "bearingMonth.netChartLabel" : "bearingMonth.chartLabel",
          { month: formatMonthLabel(data.year, data.month, locale) },
        )}
        active={read}
        onActive={setRead}
        className="mt-5 h-60 min-h-60 md:h-72 lg:h-auto lg:min-h-64 lg:flex-1"
      />

      <div className="mt-6 flex flex-wrap items-center gap-2">
        {upcoming && upcoming.leaving > 0 ? (
          <Fact tone="out">
            <PrivateAmount>
              {t("bearingMonth.toGoOut", { amount: format(upcoming.leaving) })}
            </PrivateAmount>
          </Fact>
        ) : null}
        {upcoming && upcoming.arriving > 0 ? (
          <Fact tone="in">
            <PrivateAmount>
              {t("bearingMonth.toComeIn", {
                amount: format(upcoming.arriving),
              })}
            </PrivateAmount>
          </Fact>
        ) : null}
        {showLowest && lowest ? (
          <Fact tone={lowest.value < 0 ? "wrong" : undefined}>
            <PrivateAmount>
              {t(
                balance.period === "current"
                  ? "bearingMonth.lowestAhead"
                  : "bearingMonth.lowest",
                {
                  amount: format(lowest.value),
                  date: formatShortDate(lowest.date, locale),
                },
              )}
            </PrivateAmount>
          </Fact>
        ) : null}
        {!net && balance.period !== "current" ? (
          <Fact>
            {t(
              balance.period === "past"
                ? "bearingMonth.startedWith"
                : "bearingMonth.expectedStart",
            )}
            <PrivateAmount>{format(balance.start)}</PrivateAmount>
          </Fact>
        ) : null}
        <p className="px-1 text-sm text-muted-foreground">{caption}</p>
      </div>

      {/* With several current accounts, the figure read from the bank taken
          apart: the day it was read, which is today or the month's last. */}
      {data.accounts && balance.period !== "future" ? (
        <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-2">
          <dt className="sr-only">
            {balance.period === "past"
              ? t("bearingMonth.byAccountEnd")
              : t("bearingMonth.byAccount")}
          </dt>
          {data.accounts.map((account) => (
            <dd key={account.name} className="min-w-0">
              <span className="block truncate text-sm text-muted-foreground">
                {account.name}
              </span>
              <PrivateAmount
                className={cn(
                  "text-lg font-semibold",
                  account.amount < 0 && "text-destructive",
                )}
              >
                {format(account.amount)}
              </PrivateAmount>
            </dd>
          ))}
        </dl>
      ) : null}

      {/* The transfer to the broker the DCAs need, under the line it takes
          money out of. */}
      {data.dca ? (
        <div className="mt-5">
          <DcaStrip month={data.dca} proposal={data.dcaProposal} />
        </div>
      ) : null}
    </>
  );
}

/** The head of the face, there before any figure and on an empty month. */
export function MonthHead() {
  return (
    <div className="relative z-10 mb-1 flex min-h-12 items-center">
      <MonthPicker basePath="/bearing" className="-ml-3" />
    </div>
  );
}
