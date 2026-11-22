import { findAccountByUserId } from "../repositories/accounts.repository";
import { Account } from "../types/account.types";

export async function getAccountsByUserId(userId: string): Promise<Account[]> {
  const accountRows = await findAccountByUserId(userId);

  return accountRows.map((account) => ({
    id: account.id,
    name: account.name,
    productType: account.productType,
    identification: {
      type: account.identificationType,
      value: account.identificationValue,
    },
    currency: account.currency,
    balance: Number(account.balance),
    interestRate: Number(account.interestRate),
    status: account.status,
    isPrimary: account.isPrimary,
  }));
}
