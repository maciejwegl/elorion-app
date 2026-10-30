import { getDateKey } from "./formatters";

export function groupByDate<T>(
  items: T[],
  getDate: (item: T) => string,
  timezone: string,
): Record<string, T[]> {
  const groups: Record<string, T[]> = {};

  for (const item of items) {
    const dateKey = getDateKey(getDate(item), timezone);
    (groups[dateKey] ??= []).push(item);
  }

  return groups;
}
