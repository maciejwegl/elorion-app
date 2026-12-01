import {
  findRecentTransactionsByUserId,
  findTransactionsByUserId,
} from "../repositories/transactions.repository";
import {
  Transaction,
  TransactionQuery,
  TransactionsResult,
} from "../types/transactions.types";

export async function getTransactionsByUserId(
  userId: string,
  filters: TransactionQuery,
): Promise<TransactionsResult> {
  const result = await findTransactionsByUserId(userId, filters);

  return {
    transactions: result.transactions,
    nextCursor: result.nextCursor,
    hasMore: result.hasMore,
    fetchedAt: new Date().toISOString(),
  };
}

export async function getRecentTransactionsByUserId(
  userId: string,
): Promise<Transaction[]> {
  const transactions = await findRecentTransactionsByUserId(userId);
  return transactions;
}
