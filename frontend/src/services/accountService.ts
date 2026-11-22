import type { PaymentsData } from "../types/payment-types";
import type {
  Account,
  AccountIdentification,
  ProductsData,
} from "../types/products-types";
import type { TransactionsData } from "../types/transaction-types";

export type AccountsData = {
  accounts: Account[];
  locale: string;
  currency: string;
};

type RecordValue = Record<string, unknown>;

const ACCOUNTS_API_URL =
  "https://6964d378e8ce952ce1f333b5.mockapi.io/api/v1/accounts";

function isRecord(value: unknown): value is RecordValue {
  return typeof value === "object" && value !== null;
}

function parseAccount(value: unknown, index: number): Account {
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    typeof value.name !== "string" ||
    typeof value.productType !== "string" ||
    typeof value.balance !== "number" ||
    typeof value.currency !== "string" ||
    typeof value.status !== "string"
  ) {
    throw new Error(`Account data at index ${index} is invalid.`);
  }

  let identification: AccountIdentification | undefined;

  if (isRecord(value.identification)) {
    const rawIdentification = value.identification;
    identification = {
      type:
        typeof rawIdentification.type === "string"
          ? rawIdentification.type
          : undefined,
      value:
        typeof rawIdentification.value === "string"
          ? rawIdentification.value
          : undefined,
      sortCode:
        typeof rawIdentification.sortCode === "string"
          ? rawIdentification.sortCode
          : undefined,
      accountNumber:
        typeof rawIdentification.accountNumber === "string"
          ? rawIdentification.accountNumber
          : undefined,
    };
  }

  return {
    id: value.id,
    name: value.name,
    productType: value.productType,
    balance: value.balance,
    identification,
    currency: value.currency,
    status: value.status,
    isPrimary: value.isPrimary === true,
  };
}

export async function fetchAccounts(
  signal?: AbortSignal,
): Promise<AccountsData> {
  const response = await fetch(ACCOUNTS_API_URL, { signal });

  if (!response.ok) {
    throw new Error(`Could not load accounts (HTTP ${response.status}).`);
  }

  const responseData: unknown = await response.json();

  if (!Array.isArray(responseData) || responseData.length === 0) {
    throw new Error("The accounts API returned no users.");
  }

  const firstUser = responseData[0];

  if (!isRecord(firstUser) || !isRecord(firstUser.settings)) {
    throw new Error("The first user has no valid settings.");
  }

  const settings = firstUser.settings;

  if (
    typeof settings.locale !== "string" ||
    typeof settings.currency !== "string"
  ) {
    throw new Error("The first user's locale or currency is missing.");
  }

  if (
    !isRecord(firstUser.products) ||
    !Array.isArray(firstUser.products.accounts)
  ) {
    throw new Error("The first user has no valid accounts list.");
  }

  return {
    accounts: firstUser.products.accounts.map(parseAccount),
    locale: settings.locale,
    currency: settings.currency,
  };
}

export async function fetchTransactions(): Promise<TransactionsData> {
  const response = await fetch(ACCOUNTS_API_URL);

  if (!response.ok) {
    throw new Error(`Could not load transactions (HTTP ${response.status}).`);
  }

  const users = await response.json();
  const settings = users[0].settings;

  if (!Array.isArray(users) || users.length === 0) {
    throw new Error("The accounts API returned no users.");
  }

  return {
    transactions: users[0].transactions,
    locale: settings.locale,
    currency: settings.currency,
    timezone: settings.timezone,
    fetchedAt: new Date().toISOString(),
  };
}

export async function fetchProducts(): Promise<ProductsData> {
  const response = await fetch(ACCOUNTS_API_URL);

  if (!response.ok) {
    throw new Error(`Could not load products (HTTP ${response.status})`);
  }

  const users = await response.json();
  const settings = users[0].settings;
  const products = users[0].products;

  if (!Array.isArray(users) || users.length === 0) {
    throw new Error("The accounts API returned no users.");
  }

  return {
    accounts: products.accounts,
    cards: products.cards,
    loans: products.loans,
    locale: settings.locale,
    currency: settings.currency,
    timezone: settings.timezone,
  };
}

export async function fetchPayments(): Promise<PaymentsData> {
  const response = await fetch(ACCOUNTS_API_URL);

  if (!response.ok) {
    throw new Error(`Could not load payments (HTTP ${response.status}).`);
  }

  const users = await response.json();
  const settings = users[0].settings;

  return {
    payments: users[0].payments.recurring,
    locale: settings.locale,
    currency: settings.currency,
    timezone: settings.timezone,
  };
}
