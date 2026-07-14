import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { searchUsersApi } from "@/lib/api/users";

export const userSearchQueryKey = ["users", "search"] as const;

export function useUserSearch(query: string) {
  const normalized = query.trim();

  return useQuery({
    queryKey: [...userSearchQueryKey, normalized],
    queryFn: async () => (await searchUsersApi(normalized)).items,
    enabled: normalized.length > 0,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
}
