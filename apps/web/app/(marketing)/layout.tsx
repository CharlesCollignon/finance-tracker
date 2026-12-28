import type { Viewport } from "next";
import { hasOwnAccount } from "@/lib/auth/get-user";
import { MarketingMotion } from "@/components/marketing/kit/reveal";
import { SmoothScroll } from "@/components/marketing/kit/SmoothScroll";
import { SiteFooter } from "@/components/marketing/SiteFooter";
import { SiteHeader } from "@/components/marketing/SiteHeader";

/** The browser's own chrome, in the ground's colour. */
export const viewport: Viewport = { themeColor: "#171210" };

/**
 * The public site's shell: a header that takes the colour of whatever passes
 * under it, a run of bands (`kit/Band.tsx`), and the footer on the dark they
 * lie on. `marketing-shell` is only a name to hang the site's few rules on;
 * the colours are the app's own (« The Public Site » in DESIGN.md).
 */
export default async function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const isLoggedIn = await hasOwnAccount();

  return (
    <div className="marketing-shell relative flex min-h-dvh flex-col bg-background text-foreground">
      <MarketingMotion>
        <SmoothScroll />
        <SiteHeader isLoggedIn={isLoggedIn} />
        <main className="flex flex-1 flex-col">{children}</main>
        <SiteFooter />
      </MarketingMotion>
    </div>
  );
}
