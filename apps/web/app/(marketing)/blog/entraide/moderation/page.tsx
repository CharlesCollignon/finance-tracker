import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isFlagOn } from "@finance/core/flags";
import { readModerationQueue } from "@finance/data/entraide-moderation";
import { entraideCopyFor } from "@finance/core/entraide-copy";
import { ModerationQueue } from "@/components/marketing/entraide/ModerationQueue";
import { Band } from "@/components/marketing/kit/Band";
import { Foot } from "@/components/marketing/kit/Foot";
import { Title } from "@/components/marketing/kit/Title";
import { getFlags } from "@/lib/flags";
import { getLocale } from "@/lib/locale";
import { createAdminClient } from "@/lib/supabase/admin";

export const metadata: Metadata = {
  title: "Modération — Entraide — Pluclair",
  robots: { index: false, follow: false },
};

/**
 * The moderator's queue: what members reported and nobody has decided yet.
 * Only for `community.moderate`, read with the service role — it is the one
 * page that sees who wrote what, and their email address. Anyone else gets
 * a 404, as if it were not there.
 */
export default async function ModerationRoutePage() {
  const admin = createAdminClient();
  if (!admin || !isFlagOn(await getFlags(), "community.moderate")) {
    notFound();
  }
  const copy = entraideCopyFor(await getLocale());
  const items = await readModerationQueue(admin);
  return (
    <>
      <Band ground="wealth" first last>
        <div className="site-in pt-10">
          <Title>{copy.moderation.title}</Title>
          <div className="mt-8 grid gap-x-16 gap-y-10 wide:mt-12 wide:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] wide:items-start">
            <p className="site-lead max-w-[34rem]">{copy.moderation.intro}</p>
            <ModerationQueue items={items} copy={copy} />
          </div>
        </div>
      </Band>
      <Foot />
    </>
  );
}
