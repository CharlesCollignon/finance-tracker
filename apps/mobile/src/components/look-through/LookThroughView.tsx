import { useMemo, useState } from "react";
import { View } from "react-native";
import { useRouter, type Href } from "expo-router";
import { describePullAge } from "@finance/core/bank-pull";
import { countryFlag, countryName } from "@finance/core/country-names";
import { formatCharge } from "@finance/core/fund-costs";
import {
  drainStep,
  haltIsInstrumentSpecific,
  type DrainHalt,
} from "@finance/core/instrument-reading";
import { INVESTMENT_WALLET_LABELS } from "@finance/core/investments";
import {
  HOLDING_KIND_LABELS,
  holdingsWorthShowing,
  type HoldingKind,
} from "@finance/core/look-through";
import { PHONE_PALETTE } from "@finance/core/phone-palettes";
import { factsDigest } from "@finance/core/month-facts";
import { exactModelLabel } from "@finance/core/model-name";
import { renderWalletRead, walletReadFooting } from "@finance/core/wallet-read";
import { walletReadsRemaining } from "@finance/core/wallet-read-budget";
import type { Key } from "@finance/core/i18n/t";
import { WrittenRead } from "@/components/ai/WrittenRead";
import { PageRow } from "@/components/pages/parts";
import { PrivateAmount } from "@/components/PrivateAmount";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Section } from "@/components/ui/Section";
import { Text } from "@/components/ui/Text";
import {
  readInstrumentThroughWeb,
  reviewWallets,
  type LookThroughData,
} from "@/lib/look-through-data";
import { useFormatCurrency } from "@/providers/CurrencyProvider";
import { useLocale, useT } from "@/providers/LocaleProvider";
import { useToast } from "@/providers/ToastProvider";
import { TYPE } from "@/theme/tokens";
import { WeightBars } from "./WeightBars";
import {
  Bias,
  PartialAxis,
  Uncovered,
  sectorLabel,
  share,
} from "@/components/look-through/parts";

/** What to say when a walk down the queue stops early — the web's map. */
const HALT_MESSAGES: Record<Exclude<DrainHalt, "done">, Key> = {
  cooling: "lookThrough.halt.cooling",
  allowance: "lookThrough.halt.allowance",
  "not-yours": "lookThrough.halt.notYours",
  "no-reader": "lookThrough.halt.noReader",
  "not-set-up": "lookThrough.halt.notSetUp",
  "no-search": "lookThrough.halt.noSearch",
  "provider-down": "lookThrough.halt.providerDown",
  "nothing-found": "lookThrough.halt.nothingFound",
  "wrong-instrument": "lookThrough.halt.wrongInstrument",
  "signed-out": "lookThrough.halt.signedOut",
};

/**
 * What the wallets are made of — the web's `LookThroughView`, on a phone.
 *
 * The same sections in the same order: the value and what it costs a year,
 * then what the app could not see (before anything it can, since a reader who
 * does not know that two fifths of their money is unclassified will read every
 * figure below as the whole), the wallet read, where the money is, what it is
 * in, where it doubles up, the charges, and what sits in the wrong wrapper.
 * « Une cible à viser » closed it until 2026-10-26, when the owner found it
 * unclear and had it removed.
 */
export function LookThroughView({ data }: { data: LookThroughData }) {
  const t = useT();
  const locale = useLocale();
  const formatEuro = useFormatCurrency();
  const router = useRouter();
  const { toast } = useToast();
  const [reviewing, setReviewing] = useState(false);
  const [reading, setReading] = useState(false);
  // What the walk has brought the count down to; the data's own queue until
  // a walk starts, and again after the reload that follows it.
  const [walked, setWalked] = useState<{
    queue: string[];
    remaining: number;
  } | null>(null);
  const remaining =
    walked && walked.queue === data.queue
      ? walked.remaining
      : data.queue.length;

  const { lookThrough, stored } = data;
  // Pluclair's model or the user's own, and whether anyone can write now.
  const writerBrand = data.writer.name;
  const account = data.writer.account;
  const canReview = data.writer.writable && data.readsTracked;

  // Re-rendered against today's figures, in the language it was written in.
  const rendered = useMemo(
    () =>
      stored?.read
        ? renderWalletRead(stored.read, data.facts, formatEuro, stored.locale)
        : null,
    [stored, data.facts, formatEuro],
  );
  const stale =
    stored?.read && stored.factsDigest !== null
      ? stored.factsDigest !== factsDigest(data.facts)
      : false;
  const readAt = stored?.readAt
    ? describePullAge(stored.readAt, new Date().toISOString(), locale)
    : null;
  const readsLeft = walletReadsRemaining(stored?.tally ?? null);
  const footing = walletReadFooting(data.facts, locale);

  const unclassified = lookThrough.caveats.find(
    (caveat) => caveat.kind === "unclassified",
  );
  // The condition the server refuses a read on, checked here so the button
  // can say so in advance instead of spending a press on it.
  const canSayAnything =
    lookThrough.classifiedValue > 0 &&
    lookThrough.countries.length + lookThrough.sectors.length > 0;

  async function onReview() {
    setReviewing(true);
    const outcome = await reviewWallets();
    setReviewing(false);
    if (outcome.message) {
      toast(outcome.message, outcome.read ? "success" : "error");
    }
  }

  function nameOf(isin: string): string {
    return data.positions.find((row) => row.isin === isin)?.name ?? isin;
  }

  /**
   * Walk the queue one instrument at a time, as the web does: sequential,
   * one request each, so the count goes down in front of the reader. The
   * decision about each answer is `drainStep`'s. An instrument nothing could
   * be found for is left behind and the walk asks for the one after it; the
   * other halts are about the reader and stop the walk.
   */
  async function onReadAll() {
    setReading(true);
    const queue = data.queue;
    const giveUpOn = new Set<string>();
    let left = [...queue];
    let readCount = 0;

    try {
      for (;;) {
        const pending = left.filter((isin) => !giveUpOn.has(isin));
        const next = pending[0];
        if (next === undefined) {
          break;
        }

        const status = await readInstrumentThroughWeb(next);
        const moved = status === "read" || status === "already-fresh";
        if (moved) {
          readCount += 1;
          left = left.filter((isin) => isin !== next);
        }
        const count = moved ? pending.length - 1 : pending.length;
        setWalked({ queue, remaining: count });

        const step = drainStep(status, count);
        if (step.go) {
          continue;
        }
        if (step.halt === "done") {
          break;
        }
        if (haltIsInstrumentSpecific(step.halt)) {
          giveUpOn.add(next);
          setWalked({ queue, remaining: count - 1 });
          continue;
        }

        toast(
          t(HALT_MESSAGES[step.halt], {
            model: writerBrand,
            name: nameOf(next),
          }),
          "error",
        );
        return;
      }

      // Said once, at the end: a walk down a portfolio is one action.
      if (giveUpOn.size === 0) {
        toast(
          t("lookThrough.readRest.allRead", { count: readCount }),
          "success",
        );
      } else if (readCount === 0) {
        toast(
          t("lookThrough.readRest.noneRead", { count: giveUpOn.size }),
          "error",
        );
      } else {
        toast(
          t("lookThrough.readRest.someSkipped", {
            count: giveUpOn.size,
            read: readCount,
          }),
        );
      }
    } finally {
      // Each reading announced itself as it landed, so the figures have been
      // following the walk down; nothing is left to reload here.
      setReading(false);
    }
  }

  if (lookThrough.totalValue <= 0) {
    return (
      <EmptyState
        title={t("lookThrough.title")}
        description={t("lookThrough.caveats.noMarketValue")}
      />
    );
  }

  const note = (text: string) => (
    <Text key={text} variant="muted" className="text-xs">
      {text}
    </Text>
  );
  const { charges } = lookThrough;

  return (
    <>
      {unclassified?.kind === "unclassified" ? (
        <Section
          title={t("lookThrough.caveats.notCovered")}
          detail={t("lookThrough.caveats.unclassified", {
            share: share(unclassified.share, locale),
          })}
        >
          <View className="gap-2.5">
            <Uncovered
              when={lookThrough.unidentifiedPositions.length > 0}
              heading={t("lookThrough.caveats.noIsin")}
              body={t("lookThrough.caveats.noIsinBody", {
                count: lookThrough.unidentifiedPositions.length,
              })}
              rows={lookThrough.unidentifiedPositions}
            >
              <Button
                label={t("lookThrough.caveats.goToPositions")}
                variant="secondary"
                className="self-start"
                onPress={() => router.replace("/investments" as Href)}
              />
            </Uncovered>

            <Uncovered
              when={remaining > 0}
              heading={t("lookThrough.caveats.neverRead")}
              body={t("lookThrough.caveats.neverReadBody", {
                count: remaining,
              })}
              rows={lookThrough.unreadPositions}
            >
              {data.writer.writable ? (
                <Button
                  label={
                    reading
                      ? t("lookThrough.readingOne")
                      : t("lookThrough.readAll")
                  }
                  className="self-start"
                  disabled={reading}
                  onPress={() => {
                    void onReadAll();
                  }}
                />
              ) : null}
            </Uncovered>

            <Uncovered
              when={lookThrough.readButUnclassifiedPositions.length > 0}
              heading={t("lookThrough.caveats.readNothingUseful")}
              body={t("lookThrough.caveats.readNothingUsefulBody", {
                count: lookThrough.readButUnclassifiedPositions.length,
              })}
              rows={lookThrough.readButUnclassifiedPositions}
            />

            <Uncovered
              when={lookThrough.unresolvablePositions.length > 0}
              heading={t("lookThrough.caveats.unresolvableHeading")}
              body={t("lookThrough.caveats.unresolvable", {
                count: lookThrough.unresolvablePositions.length,
              })}
              rows={lookThrough.unresolvablePositions}
            />
          </View>
        </Section>
      ) : null}

      <WrittenRead
        title={t("mix.walletRead")}
        source={
          canReview
            ? t("mix.walletReadSource", { model: writerBrand })
            : undefined
        }
        written={
          rendered
            ? {
                headline: rendered.headline,
                observations: rendered.observations,
                suggestions: rendered.suggestions.map((row) => ({
                  segments: row.segments,
                  name: row.name,
                  detail: `${row.symbol}, ${INVESTMENT_WALLET_LABELS[row.wallet]}`,
                })),
                suggestionsTitle: t("monthRead.suggestionsHeading"),
              }
            : null
        }
        // Nothing classified means the read would be refused; the reason is
        // stated rather than spent on a press.
        empty={`${t("walletRead.empty")} ${t(
          canSayAnything
            ? "walletRead.emptyBody"
            : "lookThrough.caveats.needsAReading",
        )}`}
        notes={[
          rendered && readAt ? note(t("walletRead.readAt", { when: readAt })) : null,
          rendered && stale ? note(t("walletRead.stale")) : null,
          canReview && !account
            ? note(t("walletRead.reviewHint", { remaining: readsLeft }))
            : null,
          ...footing.map(note),
        ]}
        byline={
          rendered
            ? stored?.model
              ? t("walletRead.writtenBy", {
                  model: exactModelLabel(stored.model),
                })
              : t("walletRead.writtenByUnknown")
            : undefined
        }
        model={stored?.model ?? null}
        connect={!canReview && !account}
        write={
          canReview
            ? {
                label: reviewing
                  ? t("walletRead.reviewing")
                  : t("walletRead.review", { model: writerBrand }),
                writer: writerBrand,
                disabled: reviewing || !canSayAnything,
                onPress: () => {
                  void onReview();
                },
              }
            : undefined
        }
      />

      {/* What the money is in, over everything held: the one place crypto
          and gold stand beside the funds rather than outside them. */}
      {holdingsWorthShowing(lookThrough) ? (
        <Section title={t("lookThrough.holdings")}>
          <WeightBars
            rows={lookThrough.holdings.map((row) => ({
              id: row.id,
              label: t(HOLDING_KIND_LABELS[row.id as HoldingKind]),
              weight: row.weight,
            }))}
            // Six kinds at most, all on their own line: nothing is pooled.
            restLabel={() => ""}
            showRestLabel={t("lookThrough.showRest")}
            hideRestLabel={t("lookThrough.hideRest")}
          />
          <Text variant="muted">{t("lookThrough.holdingsNote")}</Text>
        </Section>
      ) : null}

      {lookThrough.countries.length > 0 ? (
        <Section title={t("lookThrough.geography")}>
          <View className="flex-row gap-3 pb-1">
            <Bias
              label={t("lookThrough.usShare")}
              share={lookThrough.regions.unitedStates}
              factor={lookThrough.regionBias.unitedStates}
            />
            <Bias
              label={t("lookThrough.europeShare")}
              share={lookThrough.regions.europe}
              factor={lookThrough.regionBias.europe}
            />
            <Bias
              label={t("lookThrough.franceShare")}
              share={lookThrough.regions.france}
              factor={lookThrough.regionBias.france}
            />
          </View>
          <WeightBars
            rows={lookThrough.countries.map((row) => ({
              id: row.id,
              label: countryName(row.id, locale),
              mark: countryFlag(row.id),
              weight: row.weight,
            }))}
            restLabel={(count) => t("lookThrough.restCountries", { count })}
            showRestLabel={t("lookThrough.showRest")}
            hideRestLabel={t("lookThrough.hideRest")}
          />
          <Text variant="muted">
            {t("lookThrough.caveats.geographyIsNotCurrency")}
          </Text>
          <PartialAxis
            coverage={lookThrough.countryCoverage}
            rows={lookThrough.countries.length}
          />
        </Section>
      ) : null}

      {lookThrough.sectors.length > 0 ? (
        <Section title={t("lookThrough.sectors")}>
          <WeightBars
            rows={lookThrough.sectors.map((row) => ({
              id: row.id,
              label: sectorLabel(t, row.id, row.label),
              weight: row.weight,
            }))}
            restLabel={(count) => t("lookThrough.restSectors", { count })}
            showRestLabel={t("lookThrough.showRest")}
            hideRestLabel={t("lookThrough.hideRest")}
          />
          <PartialAxis
            coverage={lookThrough.sectorCoverage}
            rows={lookThrough.sectors.length}
          />
        </Section>
      ) : null}

      {lookThrough.indexCollisions.length > 0 ? (
        <Section title={t("lookThrough.doublingUp")}>
          <View>
            {lookThrough.indexCollisions.map((collision) => (
              <PageRow
                key={collision.positionIds.join("-")}
                surface={PHONE_PALETTE.sheet}
                name={`${collision.names[0]}, ${collision.names[1]}`}
                detail={
                  collision.identical
                    ? t("lookThrough.sameIndex", {
                        index: collision.indexes[0],
                      })
                    : t("lookThrough.nestedIndex", {
                        outer: collision.indexes[0],
                        inner: collision.indexes[1],
                      })
                }
              />
            ))}
          </View>
          {lookThrough.constituentOverlaps.length > 0 ? (
            <View className="gap-2">
              {lookThrough.constituentOverlaps.map((overlap) => (
                <View key={overlap.positionIds.join("-")} className="gap-0.5">
                  <Text>
                    {t("lookThrough.sharedCompanies", {
                      count: overlap.sharedNames.length,
                      other: overlap.names[1],
                    })}
                  </Text>
                  <Text variant="muted">
                    {overlap.sharedNames.slice(0, 5).join(", ")}
                  </Text>
                </View>
              ))}
              {/* The limit travels with the figure, always. */}
              <Text variant="muted">
                {t("lookThrough.caveats.overlapIsAFloor")}
              </Text>
            </View>
          ) : null}
        </Section>
      ) : null}

      <Section title={t("lookThrough.charges")}>
        {charges.weightedAllIn !== null ? (
          <View className="gap-1">
            <PrivateAmount
              numberOfLines={1}
              adjustsFontSizeToFit
              style={TYPE.figure}
            >
              {formatEuro(charges.allInAnnualCost)}
            </PrivateAmount>
            <Text variant="muted">
              {t("mix.allInCost", {
                rate: formatCharge(charges.weightedAllIn, locale),
              })}
            </Text>
          </View>
        ) : null}
        <View>
          <PageRow
            surface={PHONE_PALETTE.sheet}
            name={t("lookThrough.fundCharges")}
            value={formatCharge(charges.weightedAverage, locale)}
          />
          {charges.weightedEnvelopeFee !== null ? (
            <PageRow
              surface={PHONE_PALETTE.sheet}
              name={t("lookThrough.envelopeFee")}
              value={formatCharge(charges.weightedEnvelopeFee, locale)}
            />
          ) : null}
        </View>
        <Text variant="muted">{t("lookThrough.chargesNote")}</Text>
      </Section>

      {lookThrough.eligibility.length > 0 ? (
        <Section title={t("lookThrough.wrappers")}>
          {lookThrough.eligibility.map((issue) => (
            <View key={issue.positionId} className="gap-0.5">
              <Text>
                {t("lookThrough.cannotSitHere", {
                  name: issue.name,
                  wallet: INVESTMENT_WALLET_LABELS[issue.walletId],
                })}
              </Text>
              <Text variant="muted">
                {t("lookThrough.couldSitIn", {
                  wallets: issue.allowedIn
                    .map((id) => INVESTMENT_WALLET_LABELS[id])
                    .join(" / "),
                })}
              </Text>
            </View>
          ))}
        </Section>
      ) : null}
    </>
  );
}
