import { transactionCategories } from "../services/data";
import type { TransactionCategory } from "../types/transaction-types";

const categories: Record<string, TransactionCategory> = transactionCategories;

export function getTransactionCategory(
  categoryId: string,
): TransactionCategory {
  return categories[categoryId] ?? categories.other;
}
