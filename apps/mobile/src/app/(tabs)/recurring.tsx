import { useEffect, useMemo, useState } from "react";
import { View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";

import {
  brokerTransferOf,
  canBeFundedByTransfer,
  isFundedDca,
} from "@finance/core/dca-need";
import { PHONE_PALETTE } from "@finance/core/phone-palettes";
import { rollUpRecurring } from "@finance/core/recurring-rollup";
import type {
  CategoryType,
  RecurringTemplateWithCategory,
} from "@finance/core/types/database";

import { PageRow } from "@/components/pages/parts";
import { usePlanMoney } from "@/components/plan/format";
import { RecurringFormModal } from "@/components/RecurringFormModal";
import { RecurringProposals } from "@/components/RecurringProposals";
import { RecurringRow } from "@/components/RecurringRow";
import { ScreenError } from "@/components/ScreenError";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Invite } from "@/components/ui/Invite";
import { Screen, ScreenBody, type HeadFigure } from "@/components/ui/Screen";
import { Section } from "@/components/ui/Section";
import { ScreenSkeleton } from "@/components/ui/Skeleton";
import { Text } from "@/components/ui/Text";
import {
  RECURRING_KIND_KEYS,
  RECURRING_KINDS,
  WhereItGoes,
} from "@/components/WhereItGoes";
import { useFlag } from "@/hooks/useFlag";
import { useRefreshable } from "@/hooks/useRefreshable";
import {
  setFundedByTransfer,
  toggleRecurringActive,
} from "@/lib/mutations";
import {
  enableReminders,
  markRemindersAsked,
  remindersAsked,
  syncRecurringReminders,
} from "@/lib/notifications";
import { readRecurring, RECURRING_READS } from "@/lib/recurring-data";
import { useFormatCurrency } from "@/providers/CurrencyProvider";
import { useLocale, useT } from "@/providers/LocaleProvider";
import { useOwner } from "@/providers/OwnerProvider";
import { useQuickAdd } from "@/providers/QuickAddProvider";
import { useToast } from "@/providers/ToastProvider";

/**
 * « Récurrents »: what is left each month once everything known has gone,
 * where the rest goes, and one kind of entry at a time to manage.
 */
export default function RecurringScreen() {
  const { ownerId } = useOwner();
  const formatEuro = useFormatCurrency();
  const { whole, shown } = usePlanMoney();
  const locale = useLocale();
  const t = useT();
  const { toast } = useToast();
  const quickAdd = useQuickAdd();
  const router = useRouter();
  /*
   * `?edit=<id>` opens that charge's editor on arrival — the Ledger's planned
   * rows link here with it. The param is cleared on close, so it opens once
   * per link rather than every time the screen renders.
   */
  const params = useLocalSearchParams<{ edit?: string }>();
  const [chosen, setChosen] = useState<RecurringTemplateWithCategory | null>(
    null,
  );

  const showProperty = useFlag("property.track");
  const { data, loading, refreshing, onRefreshAll, onRefresh, error } =
    useRefreshable(
      async () => (ownerId ? await readRecurring(ownerId, showProperty) : null),
      [ownerId, showProperty],
      { reads: RECURRING_READS },
    );
  const propertyNames = useMemo(
    () => new Map((data?.properties ?? []).map(({ id, name }) => [id, name])),
    [data?.properties],
  );

  // Memoised so a render without new data keeps the same arrays, and the
  // memos and effects below do not re-run for nothing.
  const templates = useMemo(() => data?.templates ?? [], [data?.templates]);
  const categories = useMemo(() => data?.categories ?? [], [data?.categories]);

  const fromLink = params.edit
    ? (templates.find((template) => template.id === params.edit) ?? null)
    : null;
  const editing = chosen ?? fromLink;

  function closeEditor() {
    setChosen(null);
    if (params.edit) {
      router.setParams({ edit: undefined });
    }
  }

  /*
   * The same rollup the web uses, for the same reason: `estimateMonthlyAmount`
   * knows a template's rhythm and its amount and nothing about its category,
   * so this used to sum expenses, savings and investments together under the
   * word "committed" — and would have started adding a salary to that figure
   * the moment income templates became creatable.
   *
   * `committed` is expenses only now, which is what `buildRunway` and the
   * Bearing have always meant by the word. What falls out is said below as
   * what is set aside rather than disappearing off the card.
   */
  const debited = data?.debited;
  const rollup = useMemo(
    () => rollUpRecurring(templates, { debited }),
    [templates, debited],
  );

  // A tick turns at once; the next read of the charges takes over from it.
  const [ticks, setTicks] = useState<{
    of: readonly RecurringTemplateWithCategory[];
    funded: Record<string, boolean>;
  }>({ of: templates, funded: {} });
  if (ticks.of !== templates) {
    setTicks({ of: templates, funded: {} });
  }
  const ticked = useMemo(
    () =>
      templates.map((template) =>
        template.id in ticks.funded
          ? { ...template, funded_by_transfer: ticks.funded[template.id]! }
          : template,
      ),
    [templates, ticks.funded],
  );

  const debitedSet = useMemo(() => debited ?? new Set<string>(), [debited]);
  const transfer = brokerTransferOf(ticked);
  const fundedCount = ticked.filter((template) =>
    isFundedDca(template, debitedSet),
  ).length;

  // One kind at a time: the first that has any, until one is picked. Four
  // lists one under the other are rarely read together.
  const [picked, setPicked] = useState<CategoryType | null>(null);
  const ofKind = (type: CategoryType) =>
    ticked.filter(
      (template) =>
        template.categories.type === type &&
        template.pricing_type !== "purchases",
    );
  const kind =
    picked ??
    RECURRING_KINDS.find((type) => ofKind(type).length > 0) ??
    "expense";
  const items = ofKind(kind);

  // Only offer reminders once there is something to be reminded about, so the
  // permission prompt arrives with visible value behind it.
  const [remindersPrompt, setRemindersPrompt] = useState(false);

  useEffect(() => {
    if (templates.length === 0) {
      return;
    }
    let active = true;
    void remindersAsked().then((asked) => {
      if (active && !asked) {
        setRemindersPrompt(true);
      }
    });
    return () => {
      active = false;
    };
  }, [templates.length]);

  // Keep the schedule in step with the templates whenever they change.
  useEffect(() => {
    if (templates.length === 0) {
      return;
    }
    void syncRecurringReminders(templates, formatEuro, locale);
  }, [templates, formatEuro, locale]);

  // The same sheet as every other Add, opened on a charge because this is
  // the screen of them — on a kind's categories when its « + » asked.
  // Editing one still happens in a sheet of its own.
  function openCreate(categoryType?: CategoryType) {
    quickAdd?.open({ kind: "charge", categoryType });
  }

  async function handleEnableReminders() {
    const { granted } = await enableReminders(locale);
    setRemindersPrompt(false);
    if (!granted) {
      toast(t("charges.remindNeedsPermission"), "error");
      return;
    }
    await syncRecurringReminders(templates, formatEuro, locale);
    // This prompt is about the charges on this screen, which are scheduled on
    // the device and work whether or not a server can reach it. Whether it
    // can is Profile's business, where the switch lives.
    toast(t("charges.remindOn"), "success");
  }

  /** Tick or untick a DCA, at once; the transfer's figure follows. */
  async function handleFund(item: RecurringTemplateWithCategory) {
    const funded = !item.funded_by_transfer;
    setTicks((current) => ({
      ...current,
      funded: { ...current.funded, [item.id]: funded },
    }));
    const result = await setFundedByTransfer(item.id, funded);
    if (result.error) {
      setTicks((current) => ({
        ...current,
        funded: { ...current.funded, [item.id]: !funded },
      }));
      toast(result.error, "error");
    }
  }

  async function handleToggle(item: RecurringTemplateWithCategory) {
    const result = await toggleRecurringActive(item.id, !item.active);
    if (result.error) {
      toast(result.error, "error");
    }
  }

  const earns = rollup.income > 0;
  const figure: HeadFigure | undefined = !data
    ? { value: null, format: whole }
    : templates.length === 0
      ? undefined
      : earns
        ? {
            value: rollup.left,
            format: whole,
            line: t("mix.leftOf", { income: shown(rollup.income) }),
          }
        : {
            // With no income recorded, what is left would only be this with
            // a minus sign.
            value: rollup.committed + rollup.setAside,
            format: whole,
            line: t("mix.outEachMonth"),
          };
  const proposals = (data?.proposals ?? []).filter(
    (proposal) => proposal.categoryType === kind,
  );

  return (
    <Screen title={t("nav.charges")} tone="ahead" shared figure={figure}>
      <ScreenBody refresh={{ refreshing, onRefresh: onRefreshAll }}>
        {loading && !data ? (
          <ScreenSkeleton rows={5} />
        ) : error ? (
          <ScreenError message={error} onRetry={onRefresh} />
        ) : templates.length === 0 ? (
          <EmptyState
            title={t("charges.emptyTitleMobile")}
            description={t("charges.emptyBodyMobile")}
          >
            <Button
              label={t("charges.addCharge")}
              size="lg"
              onPress={() => openCreate()}
            />
          </EmptyState>
        ) : (
          <>
            {remindersPrompt ? (
              <Invite
                title={t("charges.remindTitle")}
                body={t("charges.remindBody")}
                action={t("charges.remindYes")}
                onPress={() => void handleEnableReminders()}
                dismissLabel={t("charges.remindNo")}
                onDismiss={() => {
                  void markRemindersAsked();
                  setRemindersPrompt(false);
                }}
              />
            ) : null}

            <WhereItGoes rollup={rollup} value={kind} onChange={setPicked} />

            <Section
              title={t(RECURRING_KIND_KEYS[kind])}
              detail={
                items.length > 0
                  ? t("mix.eachMonthTotal", {
                      amount: shown(rollup.byType[kind]),
                    })
                  : undefined
              }
              action={
                <Button
                  label={t("common.add")}
                  accessibilityLabel={t("charges.addTo", {
                    group: t(RECURRING_KIND_KEYS[kind]),
                  })}
                  variant="secondary"
                  size="sm"
                  onPress={() => openCreate(kind)}
                />
              }
            >
              <RecurringProposals proposals={proposals} />

              {/* The app's transfer to the broker is not an item to manage:
                  it heads the investments, set by the DCAs' ticks. */}
              {kind === "investment" && transfer?.active && fundedCount > 0 ? (
                <View className="rounded-card bg-well px-card py-1.5">
                  <PageRow
                    surface={PHONE_PALETTE.sheet}
                    name={t("dcaTransfer.headerTitle")}
                    detail={t("dcaTransfer.headerWhen", { count: fundedCount })}
                    amount={whole(Number(transfer.amount))}
                  />
                </View>
              ) : null}

              {items.length === 0 ? (
                proposals.length === 0 ? (
                  <Text variant="muted" className="text-base">
                    {t("charges.nothingHereYet")}
                  </Text>
                ) : null
              ) : (
                <View>
                  {items.map((item) => (
                    <RecurringRow
                      key={item.id}
                      item={item}
                      funded={
                        item.active && canBeFundedByTransfer(item, debitedSet)
                          ? {
                              on: item.funded_by_transfer,
                              onPress: () => void handleFund(item),
                            }
                          : undefined
                      }
                      property={
                        item.property_id && propertyNames.has(item.property_id)
                          ? {
                              name: propertyNames.get(item.property_id)!,
                              onPress: () =>
                                router.push(`/property/${item.property_id}`),
                            }
                          : undefined
                      }
                      onEdit={() => setChosen(item)}
                      onToggle={() => void handleToggle(item)}
                    />
                  ))}
                </View>
              )}
            </Section>
          </>
        )}
      </ScreenBody>

      {editing ? (
        <RecurringFormModal
          open
          onClose={closeEditor}
          categories={categories}
          template={editing}
          recordedThisMonth={data?.recorded.get(editing.id) ?? []}
          properties={data?.properties ?? []}
        />
      ) : null}
    </Screen>
  );
}
