import { PlacementsScreen } from "@/components/accounts/PlacementsScreen";
import { LookThroughView } from "@/components/look-through/LookThroughView";
import { ScreenBody } from "@/components/ui/Screen";
import { ScreenSkeleton } from "@/components/ui/Skeleton";
import { ScreenError } from "@/components/ScreenError";
import { useRefreshable } from "@/hooks/useRefreshable";
import { getLookThroughData } from "@/lib/look-through-data";
import { useAuth } from "@/providers/AuthProvider";
import { useLocale } from "@/providers/LocaleProvider";

/**
 * What the funds are made of — Placements' third view, as on the web
 * (`/investments/look-through`).
 */
export default function LookThroughScreen() {
  const locale = useLocale();
  const { user } = useAuth();

  const { data, loading, refreshing, onRefreshAll, onRefresh, error } =
    useRefreshable(
      async () => (user ? getLookThroughData(user.id, locale) : null),
      [user?.id, locale],
      { reads: ["positions", "accounts", "templates", "transactions"] },
    );

  return (
    <PlacementsScreen portfolio={data?.portfolio ?? null}>
      <ScreenBody gap={44} refresh={{ refreshing, onRefresh: onRefreshAll }}>
        {data ? (
          <LookThroughView data={data} />
        ) : loading || !error ? (
          <ScreenSkeleton rows={6} />
        ) : (
          <ScreenError message={error} onRetry={onRefresh} />
        )}
      </ScreenBody>
    </PlacementsScreen>
  );
}
