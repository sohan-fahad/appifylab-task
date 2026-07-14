import { useMutation, useQueryClient, type InfiniteData } from "@tanstack/react-query";
import { createPostRequest } from "@/lib/api/posts";
import { feedQueryKey } from "./use-feed";
import type { FeedPage, PostVisibility } from "@/lib/types";

export function useCreatePost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: { content: string; imageUrl?: string; visibility: PostVisibility }) =>
      createPostRequest(input),
    onSuccess: (post) => {
      queryClient.setQueryData<InfiniteData<FeedPage>>(feedQueryKey, (old) => {
        if (!old) return old;
        const [firstPage, ...rest] = old.pages;
        return {
          ...old,
          pages: [{ ...firstPage, items: [post, ...firstPage.items] }, ...rest],
        };
      });
    },
  });
}
