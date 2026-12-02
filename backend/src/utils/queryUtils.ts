import { HttpError } from "../middleware/error.middleware";

export function getQueryString(
  value: unknown,
  name: string,
): string | undefined {
  if (value === undefined) {
    return undefined;
  }

  if (typeof value !== "string") {
    throw new HttpError(400, `Invalid "${name}" parameter.`);
  }
  return value.trim();
}

export function getOptionalNumber(
  value: unknown,
  name: string,
): number | undefined {
  const stringValue = getQueryString(value, name);

  if (stringValue === undefined) {
    return undefined;
  }
  const numberValue = Number(stringValue);
  if (!Number.isFinite(numberValue) || numberValue < 0) {
    throw new HttpError(400, `Invalid "${name}" parameter.`);
  }
  return numberValue;
}
