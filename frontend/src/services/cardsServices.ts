import type { Card } from "../types/products-types";
import { isNonEmptyString, isRecord } from "../utils/helpers";
import { apiRequest } from "./apiRequest";

function parseCard(value: unknown, index: number): Card {
  if (!isRecord(value)) {
    throw new Error(`Card data at index ${index} is invalid.`);
  }

  if (
    !isNonEmptyString(value.id) ||
    !isNonEmptyString(value.name) ||
    !isNonEmptyString(value.productType) ||
    !isNonEmptyString(value.designId) ||
    !isNonEmptyString(value.network) ||
    !isNonEmptyString(value.linkedAccountId) ||
    !isNonEmptyString(value.maskedNumber) ||
    !isNonEmptyString(value.lastFourDigits) ||
    !isNonEmptyString(value.expiryDate) ||
    !isNonEmptyString(value.status) ||
    (value.creditLimit !== null && typeof value.creditLimit !== "number") ||
    (value.availableCredit !== null &&
      typeof value.availableCredit !== "number")
  ) {
    throw new Error(`Card data at index ${index} is invalid.`);
  }

  return {
    id: value.id,
    name: value.name,
    productType: value.productType,
    designId: value.designId,
    network: value.network,
    linkedAccountId: value.linkedAccountId,
    maskedNumber: value.maskedNumber,
    lastFourDigits: value.lastFourDigits,
    expiryDate: value.expiryDate,
    status: value.status,
    creditLimit: value.creditLimit,
    availableCredit: value.availableCredit,
  };
}

export async function fetchCards(): Promise<Card[]> {
  const responseData = await apiRequest<unknown>("/api/cards");

  if (!Array.isArray(responseData)) {
    throw new Error("The cards API returned an invalid response.");
  }

  return responseData.map((card, index) => parseCard(card, index));
}
