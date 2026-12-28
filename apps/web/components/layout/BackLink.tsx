"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CaretLeft } from "@phosphor-icons/react";
import { ICON } from "@/lib/icon-scale";
import { useT } from "@/lib/locale-context";
import { backFrom } from "@/lib/navigation";

/** « Retour »: to the page this screen is behind, whichever way it was opened. */
export function BackLink() {
  const t = useT();
  return (
    <Link
      href={backFrom(usePathname())}
      aria-label={t("mix.back")}
      title={t("mix.back")}
      className="-ml-2 flex size-11 shrink-0 items-center justify-center rounded-full transition-colors duration-hover hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <CaretLeft size={ICON.xl} weight="bold" />
    </Link>
  );
}
