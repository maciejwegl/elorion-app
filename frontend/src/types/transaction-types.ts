// Transactions data

// Sender and Recipient in transaction data
export type Counterparty = {
  name: string;
  accountNumber: string;
};

// Transaction data types
export type Transaction = {
  id: string;
  sender: Counterparty;
  recipient: Counterparty;
  title: string;
  type: string;
  accountId: string;
  accountName: string;
  product: {
    id: string;
    name: string | null;
    type: string | null;
  } | null;
  category: {
    id: string;
    name: string | null;
  } | null;
  amount: number;
  currency: string;
  date: string;
  operationAt: string;
};

export type TransactionType = "all" | "income" | "expense";

export type TransactionDateRange = "all" | "14" | "30";

export type TransactionSort = "latest" | "oldest" | "highest" | "lowest";

export interface TransactionQuery {
  accountId?: string;
  type: TransactionType;
  dateRange: TransactionDateRange;
  dateFrom?: string;
  dateTo?: string;
  amountFrom?: number;
  amountTo?: number;
  search?: string;
  sort: TransactionSort;
  limit: number;
  cursor?: string;
}
export type TransactionsSummary = {
  balance: number;
  incomes: number;
  expenses: number;
  largestTransaction: number | null;
  smallestTransaction: number | null;
  transactionsCount: number;
};

export interface TransactionsResult {
  transactions: Transaction[];
  summary: TransactionsSummary;
  nextCursor: string | null;
  hasMore: boolean;
  fetchedAt: string;
}

export type TransactionCategory = {
  name: string;
  color: string;
  svg: string;
};
