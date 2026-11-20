const BANK_TIMEZONE = "Europe/Warsaw";

type DateInput = string | number | Date;

export function getToday(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: BANK_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function isValidDate(date: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return false;
  }

  const [year, month, day] = date.split("-").map(Number);

  if (year === undefined || month === undefined || day === undefined) {
    return false;
  }

  const parsedDate = new Date(Date.UTC(year, month - 1, day));

  return (
    parsedDate.getUTCFullYear() === year &&
    parsedDate.getUTCMonth() === month - 1 &&
    parsedDate.getUTCDate() === day
  );
}

export function getDateKey(date: DateInput, timezone = BANK_TIMEZONE): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(date));
}

export function getCalendarDaysDiff(date1: string, date2: string): number {
  const [year1, month1, day1] = date1.split("-").map(Number);
  const [year2, month2, day2] = date2.split("-").map(Number);

  if (
    !isValidDate(date1) ||
    !isValidDate(date2) ||
    year1 === undefined ||
    month1 === undefined ||
    day1 === undefined ||
    year2 === undefined ||
    month2 === undefined ||
    day2 === undefined
  ) {
    throw new Error("Invalid clalendar date");
  }

  return (
    (Date.UTC(year1, month1 - 1, day1) - Date.UTC(year2, month2 - 1, day2)) /
    86400000
  );
}

export function caclulateAge(birthDate: string, today = getToday()): number {
  if (!isValidDate(birthDate) || !isValidDate(today)) {
    throw new Error("Invalid calendar date.");
  }

  const [birthYear, birthMonth, birthDay] = birthDate.split("-").map(Number);
  const [currentYear, currentMonth, currentDay] = today.split("-").map(Number);

  if (
    birthYear === undefined ||
    birthMonth === undefined ||
    birthDay === undefined ||
    currentYear === undefined ||
    currentMonth === undefined ||
    currentDay === undefined
  ) {
    throw new Error("Invalid calendar date.");
  }

  let age = currentYear - birthYear;

  if (
    currentMonth < birthMonth ||
    (currentMonth === birthMonth && currentDay < birthDay)
  ) {
    age--;
  }

  return age;
}

export function isAdult(birthDate: string, today = getToday()): boolean {
  const age = caclulateAge(birthDate, today);
  return age >= 18;
}
