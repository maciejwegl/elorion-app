import type { Account } from "../types/products-types";
import { apiRequest } from "./apiRequest";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseAccount(value: unknown, index: number): Account {
  if (!isRecord(value)) {
    throw new Error(`Account data at index ${index} is invalid.`);
  }

  const identification = value.identification;
  if (
    typeof value.id !== "string" ||
    typeof value.name !== "string" ||
    typeof value.productType !== "string" ||
    typeof value.currency !== "string" ||
    typeof value.balance !== "number" ||
    !Number.isFinite(value.balance) ||
    typeof value.interestRate !== "number" ||
    !Number.isFinite(value.interestRate) ||
    typeof value.isPrimary !== "boolean" ||
    typeof value.status !== "string" ||
    !isRecord(identification) ||
    typeof identification.type !== "string" ||
    typeof identification.value !== "string"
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
