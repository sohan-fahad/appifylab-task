import { useMutation, useQueryClient, type InfiniteData } from "@tanstack/react-query";
import { likePostRequest, unlikePostRequest } from "@/lib/api/posts";
import { feedQueryKey } from "./use-feed";
import type { FeedPage } from "@/lib/types";

function updatePostInPages(
  data: InfiniteData<FeedPage> | undefined,
  postId: string,
  isLiked: boolean
) {
  if (!data) return data;
  return {
    ...data,
    pages: data.pages.map((page) => ({
      ...page,
      items: page.items.map((post) =>
        post.id === postId
          ? {
              ...post,
              isLiked,
              likeCount: post.likeCount + (isLiked ? 1 : -1),
            }
          : post
      ),
    })),
  };
}

export function useTogglePostLike(postId: string, isLiked: boolean) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => (isLiked ? unlikePostRequest(postId) : likePostRequest(postId)),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: feedQueryKey });
      const previous = queryClient.getQueryData<InfiniteData<FeedPage>>(feedQueryKey);
      queryClient.setQueryData<InfiniteData<FeedPage>>(feedQueryKey, (old) =>
        updatePostInPages(old, postId, !isLiked)
      );
      return { previous };
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(feedQueryKey, context.previous);
      }
    },
  });
}
