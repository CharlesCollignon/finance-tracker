"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowsClockwise,
  ChatsCircle,
  Compass,
  Eye,
  EyeSlash,
  FileArrowUp,
  Newspaper,
  SignOut,
  Sparkle,
  User,
} from "@phosphor-icons/react";
import { Orb } from "@/components/brand/Orb";
import { NOUVEAUTES_HREF } from "@/components/marketing/nouveautes-copy";
import { useFadePresence } from "@/components/motion/use-fade-presence";
import { useRefresh } from "@/components/layout/RefreshProvider";
import { signOut } from "@/lib/actions/finance";
import { ICON } from "@/lib/icon-scale";
import { useT } from "@/lib/locale-context";
import { usePrivacy } from "@/lib/use-privacy";
import { cn } from "@/lib/utils";

/** Nothing to subscribe to: the answer only differs between server and client. */
function subscribeToNothing() {
  return () => {};
}

const ROW =
  "flex min-h-12 w-full cursor-pointer items-center gap-3.5 rounded-control px-3.5 text-left text-base font-medium " +
  "transition-colors duration-hover hover:bg-secondary disabled:cursor-wait disabled:opacity-70 " +
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

/**
 * The orb, which is the menu: what belongs to no page in particular.
 * Questions first, then the two switches used on any screen, the files, the
 * news, the community and the account.
 */
export function AppMenu({
  displayName,
  nouveautes,
}: {
  displayName: string;
  /** « Nouveautés » not seen yet (`unseenEntries`): a dot on the orb, and
   * the count on the menu's row. */
  nouveautes: number;
}) {
  const t = useT();
  const pathname = usePathname();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  // The screen the menu was opened on. Open only while still there, so
  // navigating closes it, Back and Forward included.
  const [openAt, setOpenAt] = useState<string | null>(null);
  if (openAt !== null && openAt !== pathname) {
    setOpenAt(null);
  }
  const open = openAt === pathname;
  const { mounted: shown, leaving } = useFadePresence(open);
  // The portal needs `document.body`, which only exists on the client.
  const onClient = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );
  const titleId = useId();
  const privacy = usePrivacy();
  const refresh = useRefresh();
  const fade = leaving ? "fade-out pointer-events-none" : "fade-in";

  useEffect(() => {
    if (!open) {
      return;
    }
    panelRef.current?.querySelector<HTMLElement>("a[href], button")?.focus();
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.stopPropagation();
        setOpenAt(null);
        triggerRef.current?.focus();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const close = () => setOpenAt(null);
  const link = (href: string, icon: ReactNode, label: string) => (
    <Link href={href} className={ROW} onClick={close}>
      {icon}
      {label}
    </Link>
  );

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={
          nouveautes > 0
            ? `Pluclair, ${displayName}, ${t("nav.nouveautesUnseen", { count: nouveautes })}`
            : `Pluclair, ${displayName}`
        }
        onClick={() => setOpenAt(open ? null : pathname)}
        className={cn(
          "-ml-1.5 flex h-12 shrink-0 cursor-pointer items-center gap-3 rounded-full pl-1.5 pr-2 lg:pr-4",
          "transition-colors duration-hover hover:bg-secondary",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        )}
      >
        <span className="relative flex">
          <Orb size="36px" tone="mark" />
          {nouveautes > 0 ? (
            <span
              aria-hidden
              className="absolute -right-0.5 -top-0.5 size-3 rounded-full bg-success ring-2 ring-background"
            />
          ) : null}
        </span>
        <span className="hidden font-logo text-[1.6875rem] leading-none lg:inline">
          Pluclair
        </span>
      </button>

      {shown && onClient
        ? createPortal(
            <>
              <button
                type="button"
                tabIndex={-1}
                aria-label={t("common.closeAccountMenu")}
                className={cn("fixed inset-0 z-[60] bg-black/40", fade)}
                onClick={close}
              />
              <div
                ref={panelRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                className={cn(
                  "fixed left-3 top-[calc(var(--shell-header-height)+env(safe-area-inset-top,0px))] z-[70] md:left-5 lg:left-9",
                  "flex max-h-[calc(100dvh-var(--shell-header-height)-1rem)] w-[min(20.625rem,calc(100vw-1.5rem))] flex-col gap-0.5 overflow-y-auto rounded-[1.75rem] bg-popover p-2.5 text-popover-foreground",
                  fade,
                )}
              >
                <p
                  id={titleId}
                  className="truncate px-3.5 pb-1.5 pt-2 text-sm text-muted-foreground"
                >
                  {displayName}
                </p>
                <Link
                  href="/ask"
                  onClick={close}
                  className="mb-1.5 flex min-h-14 items-center gap-3.5 rounded-[1.25rem] bg-primary px-4 text-[1.0625rem] font-semibold text-primary-foreground transition-colors duration-hover hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-popover"
                >
                  <Sparkle size={ICON.lg} weight="fill" />
                  {t("ask.title")}
                </Link>
                <button
                  type="button"
                  aria-pressed={privacy.hidden}
                  onClick={privacy.toggle}
                  className={ROW}
                >
                  {privacy.hidden ? (
                    <Eye size={ICON.lg} />
                  ) : (
                    <EyeSlash size={ICON.lg} />
                  )}
                  {privacy.hidden
                    ? t("common.showAmounts")
                    : t("common.hideAmounts")}
                </button>
                {refresh ? (
                  <button
                    type="button"
                    onClick={refresh.refresh}
                    disabled={refresh.running}
                    className={ROW}
                  >
                    <ArrowsClockwise
                      size={ICON.lg}
                      className={cn(
                        "shrink-0",
                        refresh.running && "animate-spin",
                      )}
                    />
                    <span className="min-w-0">
                      {refresh.running && refresh.connected
                        ? t("refresh.askingBank")
                        : t("mix.refresh")}
                      {/* A refresh that brings nothing new is only
                          reassuring when it says when it last asked. */}
                      {refresh.connected && refresh.known ? (
                        <span className="block truncate text-sm font-normal text-muted-foreground">
                          {t("mix.checked", { age: refresh.age })}
                        </span>
                      ) : null}
                    </span>
                  </button>
                ) : null}
                {link(
                  "/import",
                  <FileArrowUp size={ICON.lg} />,
                  t("statements.heading"),
                )}
                {/* The public page tells the changes; reading it there
                    clears the dot here and on the phone. */}
                <Link href={NOUVEAUTES_HREF} className={ROW} onClick={close}>
                  <Newspaper size={ICON.lg} />
                  <span className="flex-1">{t("nav.nouveautes")}</span>
                  {nouveautes > 0 ? (
                    <span
                      aria-label={t("nav.nouveautesUnseen", {
                        count: nouveautes,
                      })}
                      className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-success px-1.5 text-xs font-semibold leading-none text-success-foreground tabular-nums"
                    >
                      {nouveautes > 9 ? "9+" : nouveautes}
                    </span>
                  ) : null}
                </Link>
                {link(
                  "/blog/entraide",
                  <ChatsCircle size={ICON.lg} />,
                  t("nav.entraide"),
                )}
                {/* The only way back to the introduction for someone who
                    skipped it, or who signed in on another device. */}
                {link(
                  "/welcome",
                  <Compass size={ICON.lg} />,
                  t("onboarding.reopen"),
                )}
                {link("/profile", <User size={ICON.lg} />, t("nav.profile"))}
                <form action={signOut}>
                  <button type="submit" className={ROW}>
                    <SignOut size={ICON.lg} />
                    {t("common.signOut")}
                  </button>
                </form>
              </div>
            </>,
            document.body,
          )
        : null}
    </>
  );
}
