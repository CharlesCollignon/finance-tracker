"use no memo";
// See `parts.tsx`: the library calls this outside React.

import { PHONE_PALETTE } from "@finance/core/phone-palettes";
import type { WealthFace } from "@finance/core/widget-faces";
import { FlexWidget } from "react-native-android-widget";

import {
  Amount,
  amountSize,
  ink,
  Note,
  RADIUS,
  Words,
  wordsHeight,
  wordsSize,
  type WidgetSize,
} from "./parts";

const TOP = 14;
const LEFT = 20;
/** The parts stand this far in from the widget's edges. */
const EDGE = 8;
const GAP = 6;
const PART = 60;
const PART_LEFT = 12;

/**
 * Patrimoine, four squares by two: everything owned less what is owed, over
 * its parts, each on the ground its card has in the app. It opens Patrimoine.
 */
export function WealthWidget({
  face,
  width,
  height,
}: { face: WealthFace } & WidgetSize) {
  const { wealth } = PHONE_PALETTE;
  const room = width - 2 * LEFT;

  const title = wordsSize(face.title, 17, room);
  const figure = face.kind === "figure" ? face : null;
  const line = wordsSize(figure?.line ?? "", 14, room);
  const free = height - TOP - wordsHeight(title) - EDGE - 2;
  // Short of room, the parts give way first, then the line under the figure.
  const parts = free - PART - GAP >= 34 ? face.parts : [];
  const left = free - (parts.length > 0 ? PART + GAP : 0);
  const lined = left - wordsHeight(line) >= 30;
  const amount = amountSize(
    figure?.amount ?? "",
    Math.min(
      height < 220 ? 52 : 64,
      Math.max(24, left - (lined ? wordsHeight(line) : 0)),
    ),
    room,
    figure?.hidden,
  );
  const wide = Math.floor(
    (width - 2 * EDGE - GAP * (parts.length - 1)) / Math.max(1, parts.length),
  );
  const inside = wide - 2 * PART_LEFT;
  // One size for the names and one for the amounts, the longest one's: a row.
  const name = Math.min(
    ...parts.map((part) => wordsSize(part.name, 14, inside)),
  );
  const partAmount = Math.min(
    ...parts.map((part) =>
      amountSize(part.amount ?? "", 22, inside, figure?.hidden),
    ),
  );

  return (
    <FlexWidget
      clickAction="OPEN_URI"
      clickActionData={{ uri: "pluclair://page/wealth" }}
      accessibilityLabel={face.spoken}
      style={{
        width: "match_parent",
        height: "match_parent",
        flexDirection: "column",
        justifyContent: "space-between",
        borderRadius: RADIUS,
        backgroundColor: ink(wealth.ground),
      }}
    >
      <FlexWidget
        style={{ flexDirection: "column", width: "match_parent", marginTop: TOP }}
      >
        <Words
          text={face.title}
          size={title}
          color={wealth.ink}
          strong
          left={LEFT}
        />
        {face.kind === "note" ? (
          <Note
            text={face.note}
            size={17}
            color={wealth.ink}
            left={LEFT}
            width={room}
            height={left}
          />
        ) : null}
        {figure ? (
          <Amount
            text={figure.amount}
            size={amount}
            color={wealth.ink}
            hidden={figure.hidden}
            left={LEFT}
            top={1}
          />
        ) : null}
        {figure && lined ? (
          <Words
            text={figure.line}
            size={line}
            color={wealth.soft}
            left={LEFT}
            top={1}
          />
        ) : null}
      </FlexWidget>
      {parts.length > 0 ? (
        <FlexWidget
          style={{
            flexDirection: "row",
            flexGap: GAP,
            marginLeft: EDGE,
            marginBottom: EDGE,
          }}
        >
          {parts.map((part) => (
            <FlexWidget
              key={part.id}
              style={{
                flexDirection: "column",
                justifyContent: "center",
                width: wide,
                height: PART,
                borderRadius: 20,
                backgroundColor: ink(PHONE_PALETTE[part.id].ground),
              }}
            >
              <Words
                text={part.name}
                size={name}
                color={PHONE_PALETTE[part.id].ink}
                strong
                left={PART_LEFT}
              />
              {part.amount === null ? null : (
                <Amount
                  text={part.amount}
                  size={partAmount}
                  color={PHONE_PALETTE[part.id].ink}
                  hidden={figure?.hidden ?? false}
                  left={PART_LEFT}
                  top={2}
                />
              )}
            </FlexWidget>
          ))}
        </FlexWidget>
      ) : null}
    </FlexWidget>
  );
}
