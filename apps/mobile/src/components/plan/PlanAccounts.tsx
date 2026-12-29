import { useMemo, useState } from "react";
import { View } from "react-native";

import { formatPercentLabel } from "@finance/core/constants";
import {
  ENVELOPE_SHORT_KEYS,
  ENVELOPE_TAX_KEYS,
  type Envelope,
} from "@finance/core/future-plan";
import type { WalletMix } from "@finance/core/history/mix";
import { historyReturnFor } from "@finance/core/history/plan-accounts";
import {
  accountOdds,
  homesLine,
  mixKeys,
  trajectoryAccountKey,
} from "@finance/core/history/plan-figures";
import type {
  EnvelopeEdit,
  PlanEdits,
} from "@finance/core/history/plan-settings";
import type {
  LossOdds,
  MixKey,
  ReplayAccount,
} from "@finance/core/history/replay";
import { HISTORY_END, HISTORY_START } from "@finance/core/history/series";
import type { Locale } from "@finance/core/i18n/locale";
import { resolveMessage, type Key, type Translate } from "@finance/core/i18n/t";
import type { InvestmentWalletId } from "@finance/core/investments";
import { PHONE_PALETTE } from "@finance/core/phone-palettes";
import { DEFAULT_PROPERTY_GROWTH } from "@finance/core/property-future";
import { isSavingsKind } from "@finance/core/savings-accounts";
import type { PropertyRead } from "@finance/data/properties";

import {
  EntrySheet,
  FigureValue,
  SaveButton,
} from "@/components/sheet/EntrySheet";
import { PageRow } from "@/components/pages/parts";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { Text } from "@/components/ui/Text";
import { TileRow } from "@/components/ui/TileRow";
import { setGrowth } from "@/lib/properties";
import { useLocale, useT } from "@/providers/LocaleProvider";
import { useToast } from "@/providers/ToastProvider";

import { NumberField } from "./Fields";
import { usePlanMoney } from "./format";
import type { PlanReplay } from "./use-plan-replay";

/** Which account's sheet is open. */
type Open =
  | { kind: "cash"; id: string }
  | { kind: "envelope"; id: string }
  | { kind: "home"; id: string };

/**
 * « Vos comptes », what the line is made of: each account with what it holds
 * today and what goes in each month, one line each. Pressed, it opens on
 * where its middle start leads and every figure behind it — what is on it,
 * what goes in, the return its history gave, its fees and the tax on its
 * gains — the reader's to change. The current account and what is set aside
 * with no account are there too, to be read only, because the line starts
 * from them as well; the total says where it starts.
 *
 * A changed return shifts the account's whole history, its falls kept. The
 * milestones never read these edits: they are about money that exists. What
 * is typed is replayed once it is saved rather than at each key. A home's
 * yearly growth is the one figure kept for the account, as its own screen
 * keeps it.
 */
export function PlanAccounts({
  replay,
  edits,
  onEdits,
  properties,
  today,
  onGrowthKept,
}: {
  replay: PlanReplay;
  edits: PlanEdits;
  onEdits: (edits: PlanEdits) => void;
  /** The homes, when there are any. */
  properties: readonly PropertyRead[] | null;
  /** The ISO day, for the homes' values. */
  today: string;
  /** A home's growth was saved: the homes are read again. */
  onGrowthKept: () => void;
}) {
  const t = useT();
  const locale = useLocale();
  const { whole, shown } = usePlanMoney();
  const { years } = replay;
  const [open, setOpen] = useState<Open | null>(null);
  const history = useMemo(
    () =>
      new Map(
        replay.dataEnvelopes.map((envelope) => [
          envelope.id,
          historyReturnFor(envelope, replay.wallets),
        ]),
      ),
    [replay.dataEnvelopes, replay.wallets],
  );
  const byId = new Map(replay.accounts.map((account) => [account.id, account]));
  const medians = new Map(
    replay.result.accounts.map((account) => [account.id, account.median]),
  );
  const cash = replay.accounts.filter(
    (account) => account.id === "current" || account.id === "elsewhere",
  );
  const homes = replay.property && properties ? properties : [];
  const monthly = replay.accounts.reduce(
    (sum, account) => sum + account.monthly,
    0,
  );
  // The withdrawal's rate, applied to where the invested accounts end.
  const investedEnd = replay.result.accounts
    .filter((account) => replay.investedIds.has(account.id))
    .reduce((sum, account) => sum + account.median, 0);

  const rate = (value: number) =>
    formatPercentLabel(Math.round(value * 1000) / 10, locale);
  const signed = (value: number) =>
    `${value >= 0 ? "+" : "−"}${shown(Math.abs(value))}`;
  /** What each account is reckoned to return, typed or from its history. */
  const returnOf = (envelope: Envelope) =>
    edits[envelope.id]?.annualReturn ??
    (envelope.id === "pel"
      ? envelope.annualReturn
      : (history.get(envelope.id) ?? null));

  const openCash =
    open?.kind === "cash" ? cash.find((each) => each.id === open.id) : null;
  const openEnvelope =
    open?.kind === "envelope"
      ? replay.envelopes.find((each) => each.id === open.id)
      : null;
  const openHome =
    open?.kind === "home"
      ? homes.find((each) => each.property.id === open.id)
      : null;
  const close = () => setOpen(null);

  const openAccount = openEnvelope ? byId.get(openEnvelope.id) : undefined;
  // How often it ended below prices, reckoned for the one account opened.
  const odds = useMemo(
    () =>
      openAccount
        ? (accountOdds([openAccount], years).get(openAccount.id) ?? null)
        : null,
    [openAccount, years],
  );

  return (
    <Section
      title={t("trajectory.accountsTitle")}
      detail={t("mix.touchAccount")}
      action={
        Object.keys(edits).length > 0 ? (
          <Button
            label={t("futurePlan.accountsReset")}
            variant="secondary"
            size="sm"
            onPress={() => onEdits({})}
          />
        ) : undefined
      }
    >
      <View className="gap-2">
        {cash.map((account) => (
          <TileRow
            key={account.id}
            name={t(trajectoryAccountKey(account.id))}
            amount={whole(account.value)}
            details={[
              t("mix.fromRecurring", { amount: `≈ ${signed(account.monthly)}` }),
            ]}
            onPress={() => setOpen({ kind: "cash", id: account.id })}
          />
        ))}
        {replay.envelopes.map((envelope) => {
          const yearly = returnOf(envelope);
          const amount = shown(envelope.monthly);
          return (
            <TileRow
              key={envelope.id}
              name={t(ENVELOPE_SHORT_KEYS[envelope.id])}
              amount={whole(envelope.initial)}
              details={[
                yearly === null
                  ? t("mix.eachMonthTotal", { amount })
                  : t("mix.monthlyAt", { amount, rate: rate(yearly) }),
              ]}
              onPress={() => setOpen({ kind: "envelope", id: envelope.id })}
            />
          );
        })}
        {homes.map((read) => (
          <TileRow
            key={read.property.id}
            name={read.property.name}
            amount={whole(homesLine([read], today, 0)[0] ?? 0)}
            details={[
              t("mix.netGrowing", { rate: rate(growthOf(read)) }),
            ]}
            onPress={() => setOpen({ kind: "home", id: read.property.id })}
          />
        ))}
      </View>

      <PageRow
        surface={PHONE_PALETTE.sheet}
        name={t("trajectory.totalLine")}
        detail={t("mix.eachMonthTotal", { amount: signed(monthly) })}
        amount={whole(replay.today)}
      />

      {replay.withdrawal && investedEnd > 0 ? (
        <Text variant="muted">
          {t("trajectory.incomeLine", {
            amount: shown((investedEnd * replay.withdrawal.always) / 12),
            rate: formatPercentLabel(replay.withdrawal.always * 100, locale),
            years: String(replay.withdrawal.years),
          })}
        </Text>
      ) : null}

      {openCash ? (
        <EntrySheet
          title={t(trajectoryAccountKey(openCash.id))}
          closeLabel={t("common.close")}
          onClose={close}
        >
          <View className="gap-4">
            <FigureValue
              value={whole(medians.get(openCash.id) ?? 0)}
              ink={PHONE_PALETTE.sheet.ink}
              caption={t("mix.medianIn", { count: years })}
            />
            <View>
              <PageRow
                surface={PHONE_PALETTE.sheet}
                name={t("futurePlan.fieldInitial")}
                amount={whole(openCash.value)}
              />
              <PageRow
                surface={PHONE_PALETTE.sheet}
                name={t("futurePlan.fieldMonthly")}
                detail={t("trajectory.monthlyFromLedger")}
                amount={`≈ ${openCash.monthly >= 0 ? "+" : "−"}${whole(Math.abs(openCash.monthly))}`}
              />
            </View>
            <Text variant="muted">
              {t(
                openCash.id === "current"
                  ? "trajectory.currentLine"
                  : "trajectory.elsewhereLine",
              )}
            </Text>
          </View>
        </EntrySheet>
      ) : null}
      {openEnvelope ? (
        <EnvelopeSheet
          envelope={openEnvelope}
          median={medians.get(openEnvelope.id) ?? 0}
          years={years}
          base={history.get(openEnvelope.id) ?? null}
          edit={edits[openEnvelope.id]}
          notes={
            openAccount
              ? accountNotes({
                  account: openAccount,
                  wallet: replay.wallets[openEnvelope.id as InvestmentWalletId],
                  odds,
                  years,
                  t,
                  locale,
                })
              : []
          }
          onSave={(edit) => {
            const next = { ...edits };
            if (edit) {
              next[openEnvelope.id] = edit;
            } else {
              delete next[openEnvelope.id];
            }
            onEdits(next);
            close();
          }}
          onClose={close}
        />
      ) : null}
      {openHome ? (
        <HomeSheet
          read={openHome}
          today={today}
          years={years}
          onKept={onGrowthKept}
          onClose={close}
        />
      ) : null}
    </Section>
  );
}

/**
 * One account's figures. What is typed stays in the sheet until it is saved;
 * the page's figure then counts to its new value.
 */
function EnvelopeSheet({
  envelope,
  median,
  years,
  base,
  edit,
  notes,
  onSave,
  onClose,
}: {
  /** With what was changed before laid over it. */
  envelope: Envelope;
  median: number;
  years: number;
  /** The yearly return its history gave, when that is long enough. */
  base: number | null;
  edit: EnvelopeEdit | undefined;
  notes: readonly string[];
  /** Undefined puts the reader's own figures back. */
  onSave: (edit: EnvelopeEdit | undefined) => void;
  onClose: () => void;
}) {
  const t = useT();
  const locale = useLocale();
  const { whole } = usePlanMoney();
  const [draft, setDraft] = useState<EnvelopeEdit>({});
  const change = (patch: EnvelopeEdit) =>
    setDraft((now) => ({ ...now, ...patch }));

  const isPel = envelope.id === "pel";
  // History's own return to a tenth, as the line under it says it; a typed
  // one as it was typed.
  const yearly =
    draft.annualReturn ??
    edit?.annualReturn ??
    (isPel
      ? envelope.annualReturn
      : base === null
        ? null
        : Math.round(base * 1000) / 1000);
  const returnHint = isPel
    ? t("trajectory.returnContract")
    : base !== null
      ? t("trajectory.returnFromHistory", {
          from: HISTORY_START.slice(0, 4),
          to: HISTORY_END.slice(0, 4),
          rate: formatPercentLabel(Math.round(base * 1000) / 10, locale),
        })
      : t("trajectory.returnNone");
  const hasFees = !(envelope.id === "savings" || isSavingsKind(envelope.id));
  const tax = (
    <NumberField
      label={t("futurePlan.fieldTax")}
      value={draft.taxOnGains ?? envelope.taxOnGains}
      kind="percent"
      max={1}
      onChange={(taxOnGains) => change({ taxOnGains })}
    />
  );
  const fees = hasFees ? (
    <NumberField
      label={t("futurePlan.fieldFees")}
      value={draft.fees ?? envelope.fees ?? 0}
      kind="percent"
      decimals={2}
      max={0.05}
      onChange={(next) => change({ fees: next })}
    />
  ) : null;
  const changed = Object.keys(draft).length > 0;

  return (
    <EntrySheet
      title={t(ENVELOPE_SHORT_KEYS[envelope.id])}
      closeLabel={t("common.close")}
      onClose={onClose}
      footer={
        <SaveButton
          label={t("common.save")}
          disabled={!changed}
          onPress={() => onSave({ ...edit, ...draft })}
        />
      }
    >
      <View className="gap-6">
        <FigureValue
          value={whole(median)}
          ink={PHONE_PALETTE.sheet.ink}
          caption={t("mix.medianIn", { count: years })}
        />
        <View className="gap-4">
          <View className="flex-row gap-3">
            <NumberField
              label={t("futurePlan.fieldInitial")}
              value={draft.initial ?? envelope.initial}
              kind="money"
              onChange={(initial) => change({ initial })}
            />
            <NumberField
              label={t("futurePlan.fieldMonthly")}
              value={draft.monthly ?? envelope.monthly}
              kind="money"
              onChange={(monthly) => change({ monthly })}
            />
          </View>
          {yearly === null ? null : (
            <View className="flex-row gap-3">
              <NumberField
                label={t("futurePlan.fieldReturn")}
                value={yearly}
                kind="percent"
                decimals={2}
                min={-0.2}
                max={0.3}
                onChange={(annualReturn) => change({ annualReturn })}
              />
              {fees ?? tax}
            </View>
          )}
          {/* What the row above left out: the fees when there is no return
              to change, and the tax when they took its place. */}
          {yearly === null || fees ? (
            <View className="flex-row gap-3">
              {yearly === null ? fees : null}
              {tax}
            </View>
          ) : null}
        </View>
        <View className="gap-3">
          <Text variant="muted">{returnHint}</Text>
          {notes.map((note) => (
            <Text key={note} variant="muted">
              {note}
            </Text>
          ))}
          <Text variant="muted">{t(ENVELOPE_TAX_KEYS[envelope.id])}</Text>
        </View>
        {edit ? (
          <Button
            label={t("futurePlan.accountsReset")}
            variant="secondary"
            onPress={() => onSave(undefined)}
          />
        ) : null}
      </View>
    </EntrySheet>
  );
}

/**
 * What follows an account's name: the history it follows, how often that
 * ended below prices over the horizon, and what stands in or holds still.
 */
function accountNotes({
  account,
  wallet,
  odds,
  years,
  t,
  locale,
}: {
  account: ReplayAccount;
  wallet: WalletMix | undefined;
  odds: LossOdds | null;
  years: number;
  t: Translate;
  locale: Locale;
}): string[] {
  const keys = mixKeys(account.mix);
  const seriesName = (key: MixKey) => t(`trajectory.series.${key}` as Key);
  const percent = (share: number) =>
    formatPercentLabel(Math.round(share * 100), locale);
  const notes: string[] = [];
  if (account.fixedRate !== undefined) {
    notes.push(t("trajectory.returnContract"));
  } else if (keys.length === 1) {
    notes.push(t("trajectory.follows", { series: seriesName(keys[0]!) }));
  } else if (keys.length > 1) {
    notes.push(
      t("trajectory.followsMix", {
        first: seriesName(keys[0]!),
        rest: keys.slice(1).map(seriesName).join(", "),
      }),
    );
  }
  // Bitcoin's history is too short to say how often it lost over years.
  if (odds && odds.windows >= 120 && (account.mix.bitcoin ?? 0) === 0) {
    notes.push(
      odds.losses === 0
        ? t("trajectory.lossNever", { years: String(years), since: "1970" })
        : t("trajectory.lossLine", {
            years: String(years),
            count: String(
              Math.max(1, Math.round((odds.losses / odds.windows) * 100)),
            ),
            since: "1970",
          }),
    );
  }
  if ((account.mix.bitcoin ?? 0) > 0) {
    notes.push(t("trajectory.cryptoFlat"));
  }
  if (wallet && wallet.standInShare > 0.005) {
    notes.push(t("trajectory.standIn", { share: percent(wallet.standInShare) }));
  }
  if (wallet && wallet.unknownShare > 0.005 && keys[0]) {
    notes.push(
      t("trajectory.unknown", {
        share: percent(wallet.unknownShare),
        series: seriesName(keys[0]),
      }),
    );
  }
  return notes;
}

function growthOf(read: PropertyRead): number {
  return read.property.yearly_growth === null
    ? DEFAULT_PROPERTY_GROWTH
    : Number(read.property.yearly_growth);
}

/**
 * A home in the chart: its net value today and at the horizon, and its yearly
 * growth — the one figure here kept for the account.
 */
function HomeSheet({
  read,
  today,
  years,
  onKept,
  onClose,
}: {
  read: PropertyRead;
  today: string;
  years: number;
  onKept: () => void;
  onClose: () => void;
}) {
  const t = useT();
  const { toast } = useToast();
  const { whole } = usePlanMoney();
  const saved = growthOf(read);
  const [growth, setGrowthTo] = useState(saved);
  const [pending, setPending] = useState(false);
  const line = useMemo(
    () => homesLine([read], today, years * 12),
    [read, today, years],
  );

  async function save() {
    setPending(true);
    const result = await setGrowth(read.property.id, growth);
    setPending(false);
    if (!result.success) {
      toast(resolveMessage(t, result.error), "error");
      return;
    }
    onKept();
    onClose();
  }

  return (
    <EntrySheet
      title={read.property.name}
      closeLabel={t("common.close")}
      onClose={onClose}
      footer={
        <SaveButton
          label={t(pending ? "common.working" : "common.save")}
          disabled={pending || growth === saved}
          onPress={() => void save()}
        />
      }
    >
      <View className="gap-6">
        <FigureValue
          value={whole(line.at(-1) ?? 0)}
          ink={PHONE_PALETTE.sheet.ink}
          caption={t("futurePlan.inYearsTitle", { count: years })}
        />
        <PageRow
          surface={PHONE_PALETTE.sheet}
          name={t("futurePlan.fieldInitial")}
          amount={whole(line[0] ?? 0)}
        />
        <View className="flex-row">
          <NumberField
            label={t("property.longViewGrowth")}
            value={growth}
            kind="percent"
            min={-0.2}
            max={0.2}
            onChange={setGrowthTo}
          />
        </View>
        <Text variant="muted">{t("trajectory.withPropertyHint")}</Text>
      </View>
    </EntrySheet>
  );
}
