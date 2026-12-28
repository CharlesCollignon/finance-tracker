import { calendarNames } from "@finance/core/i18n/calendar-names";
import type { Locale } from "@finance/core/i18n/locale";

/** « 2 avril », "2 April": a day in a sentence, its month in full. */
export function dayInFull(isoDate: string, locale: Locale): string {
  const [, month, day] = isoDate.split("-").map(Number);
  const said = locale === "fr" && day === 1 ? "1er" : String(day);
  return `${said} ${calendarNames(locale).monthLong[month! - 1]}`;
}

/** « mars 2024 », "March 2024". */
export function monthInFull(isoDate: string, locale: Locale): string {
  const [year, month] = isoDate.split("-").map(Number);
  return `${calendarNames(locale).monthLong[month! - 1]} ${year}`;
}

/** The weekdays as a calendar heads them, Monday first as in France. */
export function weekdaysFromMonday(locale: Locale): string[] {
  const { weekdayShort } = calendarNames(locale);
  return [1, 2, 3, 4, 5, 6, 0].map((day) => weekdayShort[day]!);
}

/** A month's grid: the column its first day falls in, and its length. */
export function monthGrid(year: number, month: number) {
  return {
    column: ((new Date(year, month - 1, 1).getDay() + 6) % 7) + 1,
    days: new Date(year, month, 0).getDate(),
  };
}
