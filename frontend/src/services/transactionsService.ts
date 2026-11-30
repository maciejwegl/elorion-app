import type {
  Transaction,
  TransactionQuery,
  TransactionsResult,
} from "../types/transaction-types";
import { apiRequest } from "./apiRequest";

export async function fetchTransactions(
  params: TransactionQuery,
): Promise<TransactionsResult> {
  const queryParams = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") {
      queryParams.set(key, String(value));
    }
  }

  const queryString = queryParams.toString();
  const url = queryString
    ? `/api/transactions?${queryString}`
    : "/api/transactions";

  // return apiRequest<TransactionsResult>(url);

  const result = await apiRequest<TransactionsResult>(url);

  console.log("Transactions API response:", result);

  return result;
}

export async function fetchRecentTransactions(): Promise<Transaction[]> {
  return apiRequest<Transaction[]>("/api/transactions/recent");
}
