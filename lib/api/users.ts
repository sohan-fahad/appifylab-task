import { apiFetch } from "./client";
import type { UserSearchResult } from "@/lib/types";

export function searchUsersApi(query: string) {
  return apiFetch<{ items: UserSearchResult[] }>(
    `/api/users/search?q=${encodeURIComponent(query)}`
  );
}
