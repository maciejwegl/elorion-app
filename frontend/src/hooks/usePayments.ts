import { useQuery } from "@tanstack/react-query";
import type { PaymentQuery } from "../types/payment-types";
import {
  fetchPayments,
  fetchUpcomingPayments,
} from "../services/paymentsService";

export const paymentsKeys = {
  upcoming: ["payments", "upcoming"] as const,
  list: (params: PaymentQuery) => ["payments", "list", params] as const,
};

export function useUpcomingPayments() {
  return useQuery({
    queryKey: paymentsKeys.upcoming,
    queryFn: fetchUpcomingPayments,
    refetchOnWindowFocus: false,
  });
}

export function usePayments(params: PaymentQuery) {
  return useQuery({
    queryKey: paymentsKeys.list(params),
    queryFn: () => fetchPayments(params),
    refetchOnWindowFocus: false,
  });
}
