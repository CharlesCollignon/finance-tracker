"use no memo";
// See `parts.tsx`: the library calls this outside React.

import { PHONE_PALETTE } from "@finance/core/phone-palettes";
import type { MonthFace } from "@finance/core/widget-faces";
import {
  FlexWidget,
  OverlapWidget,
  SvgWidget,
} from "react-native-android-widget";

import { monthCurve } from "./curve";
import {
  AddButton,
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

const LEFT = 20;
const RIGHT = 16;
const TOP = 14;
const BOTTOM = 10;
const ADD = 48;
/** A line drawn any lower is only a scratch, and any higher is a mountain. */
const CURVE_MIN = 28;
const CURVE_MAX = 120;

/**
 * Mois, four squares by two: what is on the account, where the month ends and
 * the line between, and the « + ». The whole of it opens Mois.
 */
export function MonthWidget({
  face,
  width,
  height,
}: { face: MonthFace } & WidgetSize) {
  const { month, sheet } = PHONE_PALETTE;
  const room = width - LEFT - RIGHT;
  const beside = room - ADD - 12;

  const title = wordsSize(face.title, 17, beside);
  const figure = face.kind === "figure" ? face : null;
  const line = wordsSize(figure?.line ?? "", 15, room);
  // What the figure and the curve have between them: the figure gives way a
  // little to keep the line, and has it all when there is no room for both.
  const free =
    height - TOP - wordsHeight(title) - wordsHeight(line) - 4 - BOTTOM;
  const shared = free - 4 - CURVE_MIN;
  const amount = amountSize(
    figure?.amount ?? "",
    Math.min(free > 150 ? 68 : 58, Math.max(24, shared >= 40 ? shared : free)),
    beside,
    figure?.hidden,
  );
  const under = Math.min(CURVE_MAX, free - amount - 4);
  const curve =
    figure && under >= CURVE_MIN && figure.points.length > 1 ? figure : null;

  return (
    <OverlapWidget
      clickAction="OPEN_URI"
      clickActionData={{ uri: "pluclair://page/month" }}
      accessibilityLabel={face.spoken}
      style={{
        width: "match_parent",
        height: "match_parent",
        borderRadius: RADIUS,
        backgroundColor: ink(month.ground),
      }}
    >
      {curve ? (
        <SvgWidget
          svg={monthCurve({
            points: curve.points,
            known: curve.known,
            width,
            height: under,
            left: LEFT,
            right: LEFT,
            ink: month.ink,
            ground: month.ground,
          })}
          style={{ width, height: under, marginTop: height - BOTTOM - under }}
        />
      ) : null}
      <FlexWidget
        style={{ flexDirection: "column", width, marginTop: TOP }}
      >
        <Words
          text={face.title}
          size={title}
          color={month.ink}
          strong
          left={LEFT}
        />
        {face.kind === "note" ? (
          <Note
            text={face.note}
            size={17}
            color={month.ink}
            left={LEFT}
            width={beside}
            height={height - TOP - wordsHeight(title) - BOTTOM}
          />
        ) : null}
        {figure ? (
          <Amount
            text={figure.amount}
            size={amount}
            color={month.ink}
            hidden={figure.hidden}
            left={LEFT}
            top={2}
          />
        ) : null}
        {figure ? (
          <Words
            text={figure.line}
            size={line}
            color={month.ink}
            left={LEFT}
            top={2}
          />
        ) : null}
      </FlexWidget>
      <FlexWidget style={{ marginTop: TOP, marginLeft: width - RIGHT - ADD }}>
        <AddButton
          label={face.add}
          size={ADD}
          ground={sheet.ground}
          color={sheet.ink}
        />
      </FlexWidget>
    </OverlapWidget>
  );
}
