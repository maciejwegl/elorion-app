import type { Account } from "../types/products-types";
import { isNonEmptyString, isRecord } from "../utils/helpers";
import { apiRequest } from "./apiRequest";

function parseAccount(value: unknown, index: number): Account {
  if (!isRecord(value)) {
    throw new Error(`Account data at index ${index} is invalid.`);
  }

  const identification = value.identification;
  if (
    !isNonEmptyString(value.id) ||
    !isNonEmptyString(value.name) ||
    !isNonEmptyString(value.productType) ||
    !isNonEmptyString(value.currency) ||
    typeof value.balance !== "number" ||
    !Number.isFinite(value.balance) ||
    typeof value.interestRate !== "number" ||
    !Number.isFinite(value.interestRate) ||
    typeof value.isPrimary !== "boolean" ||
    typeof value.status !== "string" ||
    !isRecord(identification) ||
    !isNonEmptyString(identification.type) ||
    !isNonEmptyString(identification.value)
  ) {
    throw new Error(`Account data at index ${index} is invalid.`);
  }

  return {
    id: value.id,
    name: value.name,
    productType: value.productType,
    identification: {
      type: identification.type,
      value: identification.value,
    },
    currency: value.currency,
    balance: value.balance,
    interestRate: value.interestRate,
    status: value.status as Account["status"],
    isPrimary: value.isPrimary,
  };
}

export async function fetchAccounts(): Promise<Account[]> {
  const responseData = await apiRequest<unknown>("/api/accounts");

  if (!Array.isArray(responseData)) {
    throw new Error("The accounts API returned an invalid response.");
  }
  return responseData.map((account, index) => parseAccount(account, index));
}
