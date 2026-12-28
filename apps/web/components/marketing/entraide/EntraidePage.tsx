import {
  ENTRAIDE_HREF,
  type EntraideFilter,
  type EntraideSort,
} from "@finance/core/entraide";
import { entraideCopyFor } from "@finance/core/entraide-copy";
import * as entraide from "@finance/data/entraide";
import { getAuthUser } from "@/lib/auth/get-user";
import { toCard } from "@/lib/entraide-cards";
import { getLocale } from "@/lib/locale";
import { createClient } from "@/lib/supabase/server";
import { EntraideBoard } from "@/components/marketing/entraide/EntraideBoard";

const ENTRAIDE_RULES_HREF = `${ENTRAIDE_HREF}/regles`;

/** Entraide's list, read for whoever asks and handed to its board. */
export async function EntraidePage({
  filter,
  sort,
  guideSlug,
}: {
  filter: EntraideFilter;
  sort: EntraideSort;
  guideSlug: string | null;
}) {
  const locale = await getLocale();
  const user = await getAuthUser();
  const db = await createClient();
  const [posts, handle] = await Promise.all([
    entraide.readEntraideList(db, { filter, sort }).catch(() => []),
    user
      ? entraide.readMyHandle(db, user.id).catch(() => null)
      : Promise.resolve(null),
  ]);
  const now = new Date();
  const here = guideSlug
    ? `${ENTRAIDE_HREF}?guide=${encodeURIComponent(guideSlug)}`
    : ENTRAIDE_HREF;

  return (
    <EntraideBoard
      cards={posts.map((post) => toCard(post, locale, now))}
      filter={filter}
      sort={sort}
      copy={entraideCopyFor(locale)}
      signedIn={Boolean(user)}
      handle={handle}
      loginHref={`/login?next=${encodeURIComponent(here)}`}
      rulesHref={ENTRAIDE_RULES_HREF}
      guideSlug={guideSlug}
    />
  );
}
