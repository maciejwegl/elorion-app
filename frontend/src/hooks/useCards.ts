import { useQuery } from "@tanstack/react-query";
import { fetchCards } from "../services/cardsServices";

export const cardsKey = {
  all: ["cards"] as const,
};

export function useCards() {
  return useQuery({
    queryKey: cardsKey.all,
    queryFn: fetchCards,
    refetchOnWindowFocus: false,
  });
}
