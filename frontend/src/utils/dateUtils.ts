const BANK_TIMEZONE = "Europe/Warsaw";

type DateInput = string | number | Date;

export function formatDate(
  date: DateInput,
  locale: string,
  timezone: string,
): string {
  return new Intl.DateTimeFormat(locale, {
    timeZone: timezone,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(date));
}

export function formatCardDate(date: string): string {
  const [year, month] = date.split("-");
  return `${month}.${year}`;
}

export function getDateKey(date: DateInput, timezone: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(date));
}

function getCalendarDaysDiff(date1: string, date2: string): number {
  const [year1, month1, day1] = date1.split("-").map(Number);
  const [year2, month2, day2] = date2.split("-").map(Number);

  return (
    (Date.UTC(year1, month1 - 1, day1) - Date.UTC(year2, month2 - 1, day2)) /
    86400000
  );
}

export function formatTransactionDate(
  date: DateInput,
  locale: string,
  timezone: string,
): string {
  const trxDate = getDateKey(date, timezone);
  const today = getDateKey(new Date(), timezone);

  const diff = getCalendarDaysDiff(trxDate, today);

  if (diff === 0) return "Today";
  if (diff === -1) return "Yesterday";

  return formatDate(date, locale, timezone);
}

export function formatHourMinute(
  date: DateInput,
  locale: string,
  timezone: string,
): string {
  return new Intl.DateTimeFormat(locale, {
    timeZone: timezone,
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
}

export function formatDateTimeLong(
  date: DateInput,
  locale: string,
  timezone: string,
): string {
  return new Intl.DateTimeFormat(locale, {
    timeZone: timezone,
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
}

export function getTodayString(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: BANK_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}
