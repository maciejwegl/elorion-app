import { useQuery } from "@tanstack/react-query";
import {
  fetchActiveLoans,
  fetchLoanHistory,
  fetchLoanOffer,
} from "../services/loansService";

export const loansKeys = {
  all: ["loans"] as const,
  active: () => [...loansKeys.all, "active"] as const,
  offer: () => [...loansKeys.all, "offer"] as const,
  history: () => [...loansKeys.all, "history"] as const,
};

export function useActiveLoans() {
  return useQuery({
    queryKey: loansKeys.active(),
    queryFn: fetchActiveLoans,
    refetchOnWindowFocus: false,
  });
}

export function useLoanOffer() {
  return useQuery({
    queryKey: loansKeys.offer(),
    queryFn: fetchLoanOffer,
    refetchOnWindowFocus: false,
  });
}

export function useLoanHistory() {
  return useQuery({
    queryKey: loansKeys.history(),
    queryFn: fetchLoanHistory,
    refetchOnWindowFocus: false,
  });
}
