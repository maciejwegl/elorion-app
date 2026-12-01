import type { Account, ProductsData } from "../types/products-types";

export type AccountsData = {
  accounts: Account[];
  locale: string;
  currency: string;
};
const ACCOUNTS_API_URL =
  "https://6964d378e8ce952ce1f333b5.mockapi.io/api/v1/accounts";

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
