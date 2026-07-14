import { useQuery, useQueryClient, type InfiniteData } from "@tanstack/react-query";
import { fetchComments } from "@/lib/api/posts";
import { feedQueryKey } from "./use-feed";
import type { FeedPage } from "@/lib/types";

export function commentsQueryKey(postId: string) {
  return ["comments", postId] as const;
}

export function useComments(postId: string, enabled: boolean) {
  return useQuery({
    queryKey: commentsQueryKey(postId),
    queryFn: () => fetchComments(postId),
    enabled,
  });
}

export function useBumpPostCommentCount() {
  const queryClient = useQueryClient();

  return (postId: string, delta: number) => {
    queryClient.setQueryData<InfiniteData<FeedPage>>(feedQueryKey, (old) => {
      if (!old) return old;
      return {
        ...old,
        pages: old.pages.map((page) => ({
          ...page,
          items: page.items.map((post) =>
            post.id === postId
              ? { ...post, commentCount: post.commentCount + delta }
              : post
          ),
        })),
      };
    });
  };
}
