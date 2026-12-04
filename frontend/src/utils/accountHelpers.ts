import type { Account } from "../types/products-types";

export function getAvailableAccounts<AccountItem extends Account>(
  accounts: AccountItem[],
  currentAccountId: string,
): AccountItem[] {
  return accounts.filter((account) => account.id !== currentAccountId);
}

export function formatGroupNumbers(value: string, groupSize = 4): string {
  const normalizedValue = value.replaceAll(" ", "");
  const groups: string[] = [];

  for (let index = 0; index < value.length; index += groupSize) {
    groups.push(normalizedValue.slice(index, index + groupSize));
  }

  return groups.join(" ");
}

export function normalizeIdentifier(value: string | undefined): string {
  if (typeof value !== "string") return "";

  return value.replaceAll(" ", "");
}

export function formatMaskedIdentifier(value: string, masked = true): string {
  if (masked) {
    return `${value.slice(0, 4)} **** **** ${value.slice(-4)}`;
  }

  return formatGroupNumbers(value);
}

export function maskCardNumber(cardNumber: string, masked = true): string {
  if (typeof cardNumber !== "string") return "";

  if (masked) {
    return `**** **** **** ${cardNumber.slice(-4)}`;
  }

  return formatGroupNumbers(cardNumber);
}

export function formatAccountIdentifier(
  account: Pick<Account, "identification"> | null | undefined,
  masked = true,
): string {
  const identification = account?.identification;

  if (!identification?.type) {
    return "";
  }

  switch (identification.type) {
    case "iban":
    case "bban":
    case "account-number": {
      const normalizedValue = normalizeIdentifier(identification.value);
      if (!normalizedValue) return "";

      return formatMaskedIdentifier(normalizedValue, masked);
    }

    case "sort-code-account-number": {
      const { sortCode, accountNumber } = identification;

      if (typeof sortCode !== "string" || typeof accountNumber !== "string") {
        return "";
      }

      const normalizedSortCode = sortCode.trim();
      const normalizedAccountNumber = normalizeIdentifier(accountNumber);

      if (!normalizedSortCode || !normalizedAccountNumber) return "";

      return `${normalizedSortCode} ${formatMaskedIdentifier(
        normalizedAccountNumber,
        masked,
      )}`;
    }

    default:
      return identification.value ?? "";
  }
}
