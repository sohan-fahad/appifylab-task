import { useInfiniteQuery } from "@tanstack/react-query";
import { fetchFeed } from "@/lib/api/posts";

export const feedQueryKey = ["feed"] as const;

export function useFeed() {
  return useInfiniteQuery({
    queryKey: feedQueryKey,
    queryFn: ({ pageParam }) => fetchFeed(pageParam),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
  });
}
