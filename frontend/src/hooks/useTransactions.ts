import {
  useQuery,
  useInfiniteQuery,
  keepPreviousData,
} from "@tanstack/react-query";
import type { TransactionQuery } from "../types/transaction-types";
import { fetchRecentTransactions } from "../services/transactionsService";
import { fetchTransactions } from "../services/transactionsService";

export const transactionsKeys = {
  recent: ["transactions", "recent"] as const,
  list: (params: TransactionQuery) => ["transactions", "list", params] as const,
};

export function useRecentTransactions() {
  return useQuery({
    queryKey: transactionsKeys.recent,
    queryFn: fetchRecentTransactions,
    refetchOnWindowFocus: false,
  });
}

export function useTransactions(params: TransactionQuery) {
  return useInfiniteQuery({
    queryKey: transactionsKeys.list(params),
    queryFn: ({ pageParam }) => {
      const query = {
        ...params,
        cursor: pageParam,
      };

      return fetchTransactions(query);
    },

    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) =>
      lastPage.hasMore ? (lastPage.nextCursor ?? undefined) : undefined,
    placeholderData: keepPreviousData,
    refetchOnWindowFocus: false,
  });
}
