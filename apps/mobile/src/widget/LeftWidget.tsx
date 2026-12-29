"use no memo";
// See `parts.tsx`: the library calls this outside React.

import { PHONE_PALETTE } from "@finance/core/phone-palettes";
import type { LeftFace } from "@finance/core/widget-faces";
import { FlexWidget } from "react-native-android-widget";

import {
  AddButton,
  Amount,
  amountSize,
  ink,
  Note,
  RADIUS,
  Words,
  wordsHeight,
  wordsLines,
  wordsSize,
  type WidgetSize,
} from "./parts";

/** From here up it is wide enough for a larger figure. */
const WIDE = 240;
/** What a day's share needs beside the « + » to be read. */
const ASIDE_MIN = 52;

/**
 * Where the « + » goes, for the size there is: on a row of its own under the
 * figure, tighter on a smaller widget; beside it on a low one; and nowhere on
 * one with room for the figure alone.
 */
function placed(width: number, height: number) {
  if (height >= 152) {
    return { under: true, beside: false, pad: 16, add: 44 };
  }
  if (width >= 164) {
    return { under: false, beside: true, pad: 16, add: 44 };
  }
  return { under: height >= 134, beside: false, pad: 12, add: 36 };
}

/**
 * « Il vous reste », two squares by two: the figure to the next pay day, what
 * that is a day, and the « + ». The whole of it opens Mois.
 */
export function LeftWidget({
  face,
  width,
  height,
}: { face: LeftFace } & WidgetSize) {
  const { sheet, action } = PHONE_PALETTE;
  const { under, beside, pad, add } = placed(width, height);
  const aside = width - 2 * pad - add - 8;
  const room = beside ? aside : width - 2 * pad;

  const title = wordsSize(face.title, 15, room);
  const figure = face.kind === "figure" ? face : null;
  const until = wordsSize(figure?.until ?? "", 14, room);
  // What the figure and the card's line have between them.
  const free =
    height -
    2 * pad -
    wordsHeight(title) -
    wordsHeight(until) -
    6 -
    (under ? add + 4 : 0);
  const amount = amountSize(
    figure?.amount ?? "",
    Math.min(width < WIDE ? 52 : 64, Math.max(20, free)),
    room,
    figure?.hidden,
  );
  const small = wordsSize("", 13, room);
  const cardLines = figure?.card ? wordsLines(figure.card, small, room) : 0;
  const card =
    figure?.card && free - amount >= wordsHeight(small, cardLines)
      ? figure.card
      : null;
  const daily = under && aside >= ASIDE_MIN ? (figure?.aside ?? null) : null;

  const button = (
    <AddButton
      label={face.add}
      size={add}
      ground={action.ground}
      color={action.ink}
    />
  );

  return (
    <FlexWidget
      clickAction="OPEN_URI"
      clickActionData={{ uri: "pluclair://page/month" }}
      accessibilityLabel={face.spoken}
      style={{
        width: "match_parent",
        height: "match_parent",
        flexDirection: beside ? "row" : "column",
        justifyContent: under || beside ? "space-between" : "center",
        alignItems: beside ? "center" : "flex-start",
        borderRadius: RADIUS,
        backgroundColor: ink(sheet.ground),
      }}
    >
      <FlexWidget
        style={{
          flexDirection: "column",
          width: beside ? pad + room : "match_parent",
          marginTop: under ? pad : 0,
        }}
      >
        <Words
          text={face.title}
          size={title}
          color={sheet.ink}
          strong
          left={pad}
        />
        {face.kind === "note" ? (
          <Note
            text={face.note}
            size={15}
            color={sheet.soft}
            left={pad}
            width={room}
            height={
              height - 2 * pad - wordsHeight(title) - (under ? add + 4 : 0)
            }
          />
        ) : null}
        {figure ? (
          <Amount
            text={figure.amount}
            size={amount}
            color={sheet.ink}
            hidden={figure.hidden}
            left={pad}
            top={4}
          />
        ) : null}
        {figure ? (
          <Words
            text={figure.until}
            size={until}
            color={sheet.soft}
            left={pad}
            top={2}
          />
        ) : null}
        {card ? (
          <Words
            text={card}
            size={small}
            color={sheet.soft}
            lines={cardLines}
            left={pad}
            width={room}
          />
        ) : null}
      </FlexWidget>
      {beside ? (
        <FlexWidget style={{ marginRight: pad }}>{button}</FlexWidget>
      ) : null}
      {under ? (
        <FlexWidget
          style={{
            flexDirection: "row",
            width: "match_parent",
            alignItems: "flex-end",
            marginBottom: pad,
          }}
        >
          <FlexWidget
            style={{ flexDirection: "column", width: width - pad - add }}
          >
            {daily?.amount ? (
              <Amount
                text={daily.amount}
                size={amountSize(daily.amount, 23, aside)}
                color={sheet.ink}
                hidden={false}
                left={pad}
              />
            ) : null}
            {daily ? (
              <Words
                text={daily.words}
                // On two lines without an amount: its longest word is on one.
                size={Math.min(
                  ...(daily.amount ? [daily.words] : daily.words.split(" ")).map(
                    (words) => wordsSize(words, 13, aside),
                  ),
                )}
                color={sheet.soft}
                lines={daily.amount ? 1 : 2}
                left={pad}
                width={aside}
              />
            ) : null}
          </FlexWidget>
          {button}
        </FlexWidget>
      ) : null}
    </FlexWidget>
  );
}
