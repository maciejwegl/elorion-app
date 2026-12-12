export type TransactionType = "all" | "income" | "expense";

export type TransactionDateRange = "all" | "14" | "30";

export type TransactionSort = "latest" | "oldest" | "highest" | "lowest";

export interface TransactionQuery {
  accountId?: string | undefined;
  type: TransactionType;
  dateRange: TransactionDateRange;
  dateFrom?: string | undefined;
  dateTo?: string | undefined;
  amountFrom?: number | undefined;
  amountTo?: number | undefined;
  search?: string | undefined;
  sort: TransactionSort;
  limit: number;
  cursor?: string | undefined;
}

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

export type TransactionRow = {
  id: string;
  senderName: string;
  senderAccountNumber: string;
  recipientName: string;
  recipientAccountNumber: string;
  title: string;
  type: string;
  accountId: string;
  accountName: string;
  productId: string | null;
  productName: string | null;
  productType: string | null;
  categoryId: string | null;
  categoryName: string | null;
  amount: string;
  cursorAmount: string;
  currency: string;
  date: Date;
  operationAt: Date;
  cursorDate: string;
};

export type TransactionCursor = {
  id: string;
  sort: TransactionSort;
  date?: string;
  amount?: string;
};

export type TransactionQueryRow = Omit<TransactionRow, "id"> & {
  id: string | null;
  balance: number;
  incomes: number;
  expenses: number;
  largestTransaction: number | null;
  smallestTransaction: number | null;
  transactionsCount: number;
};

export type TransactionsSummary = {
  balance: number;
  incomes: number;
  expenses: number;
  largestTransaction: number | null;
  smallestTransaction: number | null;
  transactionsCount: number;
};

export type TransactionsRepositoryResult = {
  rows: TransactionQueryRow[];
  nextCursor: string | null;
  hasMore: boolean;
};

export interface TransactionsResult {
  transactions: Transaction[];
  summary: TransactionsSummary;
  nextCursor: string | null;
  hasMore: boolean;
  fetchedAt: string;
}
