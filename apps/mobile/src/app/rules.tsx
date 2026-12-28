import { useState } from "react";
import { View } from "react-native";
import { useRouter } from "expo-router";

import type { FilingDirection, FilingRule } from "@finance/core/filing-rules";
import type { Category } from "@finance/core/types/database";

import { CategoryIcon } from "@/components/CategoryIcon";
import { ScreenError } from "@/components/ScreenError";
import { CategoryPicker } from "@/components/pickers/CategoryPicker";
import { ChoiceChips } from "@/components/pickers/ChoiceChips";
import {
  DangerAction,
  EntrySheet,
  Field,
  SaveButton,
} from "@/components/sheet/EntrySheet";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { Screen, ScreenBody } from "@/components/ui/Screen";
import { ScreenSkeleton } from "@/components/ui/Skeleton";
import { Text } from "@/components/ui/Text";
import { TileRow } from "@/components/ui/TileRow";
import { useRefreshable } from "@/hooks/useRefreshable";
import {
  addFilingRule,
  deleteFilingRule,
  updateFilingRule,
} from "@/lib/mutations";
import { getCategories, getFilingRules } from "@/lib/queries";
import { useT } from "@/providers/LocaleProvider";
import { useOwner } from "@/providers/OwnerProvider";
import { useToast } from "@/providers/ToastProvider";

/** What the form holds: a rule being written, or one being changed. */
interface Draft {
  id: string | null;
  words: string;
  categoryId: string;
  direction: FilingDirection;
}

const NEW_DRAFT: Draft = { id: null, words: "", categoryId: "", direction: "out" };

/**
 * « Règles de rangement »: the rules a person wrote for filing a line
 * (migration 077) — the web's screen. The words they decided, where they
 * go, and how many lines each answered for; written here or from the
 * review's « Toujours ranger ici », changed or deleted from the rule's own
 * sheet.
 */
export default function RulesScreen() {
  const t = useT();
  const { ownerId } = useOwner();
  const router = useRouter();
  const { toast } = useToast();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [saving, setSaving] = useState(false);

  const { data, loading, refreshing, onRefreshAll, onRefresh, error } =
    useRefreshable(
      async () => {
        if (!ownerId) {
          return { rules: [] as FilingRule[], categories: [] as Category[] };
        }
        const [rules, categories] = await Promise.all([
          getFilingRules(ownerId),
          getCategories(ownerId),
        ]);
        return { rules, categories };
      },
      [ownerId],
      { reads: ["categories", "preferences", "bank"] },
    );

  const rules = data?.rules ?? [];
  const categories = data?.categories ?? [];
  const byId = new Map(categories.map((category) => [category.id, category]));

  async function save(current: Draft) {
    setSaving(true);
    const input = {
      words: current.words,
      categoryId: current.categoryId,
      direction: current.direction,
    };
    const result = current.id
      ? await updateFilingRule(current.id, input)
      : await addFilingRule(input);
    setSaving(false);
    if (result.error) {
      toast(result.error, "error");
      return;
    }
    toast(t(current.id ? "rules.saved" : "rules.added"));
    setDraft(null);
    onRefresh();
  }

  async function remove(id: string) {
    setSaving(true);
    const result = await deleteFilingRule(id);
    setSaving(false);
    if (result.error) {
      toast(result.error, "error");
      return;
    }
    toast(t("rules.deleted"));
    setDraft(null);
    onRefresh();
  }

  const add = (
    <Button
      label={t("rules.add")}
      size="lg"
      icon="add"
      onPress={() => setDraft(NEW_DRAFT)}
    />
  );

  return (
    <Screen
      title={t("rules.title")}
      back={{ label: t("categories.back"), onPress: () => router.back() }}
    >
      <ScreenBody gap={28} refresh={{ refreshing, onRefresh: onRefreshAll }}>
        {loading && !data ? (
          <ScreenSkeleton rows={4} />
        ) : error ? (
          <ScreenError message={error} onRetry={onRefresh} />
        ) : rules.length === 0 ? (
          <EmptyState
            title={t("rules.empty")}
            description={t("rules.emptyBody")}
          >
            {add}
          </EmptyState>
        ) : (
          <>
            <View className="gap-5">
              <Text variant="muted" className="text-base">
                {t("rules.intro")}
              </Text>
              {add}
            </View>
            <View className="gap-2">
              {rules.map((rule) => (
                <TileRow
                  key={rule.id}
                  name={`«\u00A0${rule.words}\u00A0»`}
                  details={[
                    t("mix.filedIn", { category: rule.categoryName }),
                    rule.appliedCount > 0
                      ? t("rules.applied", { count: rule.appliedCount })
                      : t("rules.appliedNone"),
                    rule.createdFrom
                      ? t("rules.from", { line: rule.createdFrom })
                      : null,
                  ].filter((part): part is string => part !== null)}
                  leading={
                    <CategoryIcon
                      icon={byId.get(rule.categoryId)?.icon ?? null}
                    />
                  }
                  label={t("rules.editNamed", { words: rule.words })}
                  onPress={() =>
                    setDraft({
                      id: rule.id,
                      words: rule.words,
                      categoryId: rule.categoryId,
                      direction: rule.direction,
                    })
                  }
                />
              ))}
            </View>
          </>
        )}
      </ScreenBody>

      {draft ? (
        <EntrySheet
          title={draft.id ? t("rules.edit") : t("rules.add")}
          closeLabel={t("common.close")}
          onClose={() => setDraft(null)}
          footer={
            <SaveButton
              label={
                saving
                  ? t(draft.id ? "rules.saving" : "rules.adding")
                  : t(draft.id ? "rules.save" : "rules.add")
              }
              disabled={
                saving || draft.words.trim().length < 2 || !draft.categoryId
              }
              onPress={() => void save(draft)}
            />
          }
        >
          <View className="gap-6 pb-2 pt-1">
            <Field label={t("rules.words")}>
              <Input
                value={draft.words}
                placeholder={t("rules.wordsPlaceholder")}
                maxLength={80}
                autoFocus={draft.id === null}
                autoCapitalize="none"
                onChangeText={(words) => setDraft({ ...draft, words })}
              />
            </Field>
            <Field label={t("rules.direction")}>
              <ChoiceChips<FilingDirection>
                label={t("rules.direction")}
                fill
                options={[
                  { value: "out", label: t("rules.directionOut") },
                  { value: "in", label: t("rules.directionIn") },
                ]}
                value={draft.direction}
                onChange={(direction) => setDraft({ ...draft, direction })}
              />
            </Field>
            <Field label={t("rules.category")}>
              <CategoryPicker
                label={t("rules.category")}
                categories={categories}
                value={draft.categoryId}
                onChange={(categoryId) => setDraft({ ...draft, categoryId })}
              />
            </Field>
            {draft.id ? (
              <DangerAction
                label={t("mix.removeRule")}
                explanation={t("mix.removeRuleBody")}
                confirmLabel={t("rules.delete")}
                cancelLabel={t("common.cancel")}
                pending={saving}
                onConfirm={() => void remove(draft.id!)}
              />
            ) : null}
          </View>
        </EntrySheet>
      ) : null}
    </Screen>
  );
}
