import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { Ground } from "@/components/marketing/kit/grounds";
import { widthOf } from "@/components/marketing/kit/widths";

/**
 * The card a shared link to the site shows: a band of the site. The page's
 * own ground, the mark and what the page is at the top, and at the foot its
 * title, as large as its words allow, with a line under it.
 *
 * Drawn in French whatever the sharer reads in: the crawlers that fetch it
 * carry no language cookie, and the site's first language is French.
 *
 * `next/og` cannot read woff2, so the two faces are static TTFs made from
 * the pages' own files in `app/fonts/` with fontTools: Instrument Sans at
 * wght 500, and the condensed cut, which is static already.
 */

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/png";

/** The grounds' colours (`ground-*` in globals.css), which it cannot read. */
const COLOURS: Record<
  Ground,
  { background: string; ink: string; muted: string }
> = {
  month: { background: "#fa9f55", ink: "#1c120b", muted: "#4c2609" },
  wealth: { background: "#f4f3f2", ink: "#1c120b", muted: "#5e5049" },
  ahead: { background: "#ffcfa6", ink: "#1c120b", muted: "#6b4526" },
  savings: { background: "#ffcfa6", ink: "#1c120b", muted: "#6b4526" },
  property: { background: "#f6994a", ink: "#1c120b", muted: "#4c2609" },
  investments: { background: "#b5480f", ink: "#fff7f0", muted: "#ffeadb" },
  sheet: { background: "#171210", ink: "#fff7f0", muted: "#b5a9a1" },
};

const MARGIN = 60;
const LINE_HEIGHT = 0.94;
/** What the title may take, over a line of text and without one. */
const ROOM = { over: 310, alone: 420 };

/** A line under the title longer than this is cut at a word, with « … ». */
const SUBTITLE_MAX = 120;

/**
 * French puts a narrow no-break space before « : », « ? » and « % », which
 * the text's face has no glyph for; an ordinary no-break space holds the
 * same place (as in the year review's image).
 */
function drawable(text: string): string {
  return text.replace(/\u202f/g, "\u00a0");
}

function shortened(text: string): string {
  if (text.length <= SUBTITLE_MAX) {
    return text;
  }
  const cut = text.slice(0, SUBTITLE_MAX);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:.\s]+$/, "")}…`;
}

/** The largest size at which the title's lines fit the room they have. */
function sizeOf(title: string, room: number): number {
  const across = OG_SIZE.width - 2 * MARGIN;
  const words = title.split(" ").map((word) => widthOf(`${word} `));
  for (let size = 300; size > 72; size -= 4) {
    let lines = 1;
    let along = 0;
    for (const word of words) {
      if (along > 0 && (along + word) * size > across) {
        lines += 1;
        along = 0;
      }
      along += word;
    }
    const widest = Math.max(...words) * size;
    if (widest <= across && lines * size * LINE_HEIGHT <= room) {
      return size;
    }
  }
  return 72;
}

export async function ogCard({
  ground,
  kicker,
  title,
  subtitle,
}: {
  ground: Ground;
  kicker?: string;
  title: string;
  subtitle?: string;
}): Promise<ImageResponse> {
  const [sans, condensed, orb] = await Promise.all([
    readFile(join(process.cwd(), "app", "fonts", "instrument-sans-500.ttf")),
    readFile(
      join(process.cwd(), "app", "fonts", "instrument-sans-condensed-600.ttf"),
    ),
    readFile(join(process.cwd(), "public", "icon-512.png")),
  ]);
  const orbSrc = `data:image/png;base64,${orb.toString("base64")}`;
  const { background, ink, muted } = COLOURS[ground];

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: `48px ${MARGIN}px 52px`,
        background,
        color: ink,
        fontFamily: "Instrument Sans",
        fontSize: 34,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- drawn by next/og, not a page */}
          <img src={orbSrc} alt="" width={56} height={56} />
          Pluclair
        </div>
        {kicker ? (
          <div style={{ display: "flex", color: muted }}>
            {drawable(kicker)}
          </div>
        ) : null}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
        <div
          style={{
            display: "flex",
            fontFamily: "Instrument Sans Condensed",
            fontSize: sizeOf(title, subtitle ? ROOM.over : ROOM.alone),
            lineHeight: LINE_HEIGHT,
            letterSpacing: "-0.02em",
          }}
        >
          {drawable(title)}
        </div>
        {subtitle ? (
          <div
            style={{
              display: "flex",
              fontSize: 32,
              lineHeight: 1.3,
              maxWidth: 960,
            }}
          >
            {drawable(shortened(subtitle))}
          </div>
        ) : null}
      </div>
    </div>,
    {
      ...OG_SIZE,
      fonts: [
        { name: "Instrument Sans", data: sans, weight: 500, style: "normal" },
        {
          name: "Instrument Sans Condensed",
          data: condensed,
          weight: 600,
          style: "normal",
        },
      ],
    },
  );
}
