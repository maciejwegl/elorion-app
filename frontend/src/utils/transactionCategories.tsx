import { transactionCategories } from "../services/data";

export type TransactionCategory = {
  name: string;
  color: string;
  svg: string;
};

const categories: Record<string, TransactionCategory> = transactionCategories;

export function getTransactionCategory(
  categoryId: string,
): TransactionCategory {
  return categories[categoryId] ?? categories.other;
}
