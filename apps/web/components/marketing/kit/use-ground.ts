"use client";

import { useEffect, useState } from "react";
import { groundOfPath, type Ground } from "@/components/marketing/kit/grounds";

/** How far down the window a band has to reach for the header to be on it. */
const LINE = 56;

/**
 * The ground under the header: that of the last band to have passed under
 * its middle. Read off the page (`data-ground`) rather than told by it, so a
 * band is a band wherever it is written. The server paints what the page
 * opens on, which its address says.
 */
export function useGroundUnder(pathname: string): Ground {
  const [read, setRead] = useState<{ path: string; ground: Ground } | null>(
    null,
  );

  useEffect(() => {
    let frame = 0;
    function look() {
      frame = 0;
      const bands = document.querySelectorAll<HTMLElement>("[data-ground]");
      // The first one passes under the header from the start.
      let ground = bands[0]?.dataset.ground;
      bands.forEach((band) => {
        if (band.getBoundingClientRect().top <= LINE) {
          ground = band.dataset.ground;
        }
      });
      if (ground) {
        const next = ground as Ground;
        setRead((now) =>
          now?.path === pathname && now.ground === next
            ? now
            : { path: pathname, ground: next },
        );
      }
    }
    function ask() {
      frame ||= requestAnimationFrame(look);
    }
    ask();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    // The landing's first band changes colour with the page its phone shows.
    const watcher = new MutationObserver(ask);
    watcher.observe(document.body, {
      attributes: true,
      attributeFilter: ["data-ground"],
      subtree: true,
    });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
      watcher.disconnect();
    };
  }, [pathname]);

  return read?.path === pathname ? read.ground : groundOfPath(pathname);
}
