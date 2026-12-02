import { useQuery } from "@tanstack/react-query";
import { fetchAccounts } from "../services/accountsService";

export const accountsKeys = {
  all: ["accounts"] as const,
};

export function useAccounts() {
  return useQuery({
    queryKey: accountsKeys.all,
    queryFn: fetchAccounts,
    refetchOnWindowFocus: false,
  });
}
