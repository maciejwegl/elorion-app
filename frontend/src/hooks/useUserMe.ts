import { useQuery } from "@tanstack/react-query";
import { fetchUserMe } from "../services/userData";

export const userMeQueryKey = ["users", "me"] as const;

export function useUserMe() {
  return useQuery({
    queryKey: userMeQueryKey,
    queryFn: fetchUserMe,
    staleTime: Infinity,
    gcTime: Infinity,
    refetchOnWindowFocus: false,
    retry: false,
  });
}
