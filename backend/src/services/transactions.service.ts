import {
  findRecentTransactionsByUserId,
  findTransactionsByUserId,
} from "../repositories/transactions.repository";
import {
  Transaction,
  TransactionQuery,
  TransactionQueryRow,
  TransactionRow,
  TransactionsResult,
  TransactionsSummary,
} from "../types/transactions.types";

// Map transactions

function mapTransaction(row: TransactionRow): Transaction {
  return {
    id: row.id,
    sender: {
      name: row.senderName,
      accountNumber: row.senderAccountNumber,
    },
    recipient: {
      name: row.recipientName,
      accountNumber: row.recipientAccountNumber,
    },
    title: row.title,
    type: row.type,
    accountId: row.accountId,
    accountName: row.accountName,
    product:
      row.productId !== null
        ? {
            id: row.productId,
            name: row.productName,
            type: row.productType,
          }
        : null,
    category:
      row.categoryId !== null
        ? {
            id: row.categoryId,
            name: row.categoryName,
          }
        : null,
    amount: Number(row.amount),
    currency: row.currency,
    date: row.date.toISOString(),
    operationAt: row.operationAt.toISOString(),
  };
}

// Get trasnasctions main function

export async function getTransactionsByUserId(
  userId: string,
  filters: TransactionQuery,
): Promise<TransactionsResult> {
  const result = await findTransactionsByUserId(userId, filters);

  const transactionRows = result.rows.filter(
    (row): row is TransactionQueryRow & { id: string } => row.id !== null,
  );

  const summaryRow = result.rows[0];

  const summary: TransactionsSummary = summaryRow
    ? {
        balance: summaryRow.balance,
        incomes: summaryRow.incomes,
        expenses: summaryRow.expenses,
        largestTransaction: summaryRow.largestTransaction,
        smallestTransaction: summaryRow.smallestTransaction,
        transactionsCount: summaryRow.transactionsCount,
      }
    : {
        balance: 0,
        incomes: 0,
        expenses: 0,
        largestTransaction: null,
        smallestTransaction: null,
        transactionsCount: 0,
      };

  const transactions = transactionRows.map(mapTransaction);

  return {
    transactions,
    summary,
    nextCursor: result.nextCursor,
    hasMore: result.hasMore,
    fetchedAt: new Date().toISOString(),
  };
}

// Get recent transactions function

export async function getRecentTransactionsByUserId(
  userId: string,
): Promise<Transaction[]> {
  const rows = await findRecentTransactionsByUserId(userId);

  return rows.map(mapTransaction);
}
