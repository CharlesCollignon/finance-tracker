import Link from "next/link";
import {
  CTA_BASE,
  CTA_SIZES,
  CTA_SOLID,
} from "@/components/marketing/cta-classes";
import { getT } from "@/lib/locale";
import { cn } from "@/lib/utils";

/**
 * The root 404, for the site and the app alike: one band, and one figure on
 * it. It stands outside both layouts, so it brings its own ground.
 *
 * A server component, so it reads the request's language the same way every
 * other page does rather than through the client context.
 */
export default async function NotFound() {
  const t = await getT();

  return (
    <main className="site-top ground-month flex min-h-dvh flex-col justify-center py-10">
      <div className="site-in">
        <p
          aria-hidden
          className="site-big -ml-[0.03em] text-site-giant leading-[0.86]"
        >
          404
        </p>
        <h1 className="site-big mt-6 text-site-sub">
          {t("errorPage.notFoundTitle")}
        </h1>
        <p className="site-lead mt-3 max-w-[34rem]">
          {t("errorPage.notFoundBody")}
        </p>
        <Link
          href="/"
          className={cn(CTA_BASE, CTA_SIZES.lg, CTA_SOLID, "mt-8")}
        >
          {t("errorPage.goHome")}
        </Link>
      </div>
    </main>
  );
}
