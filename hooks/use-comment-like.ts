import { useMutation, useQueryClient } from "@tanstack/react-query";
import { likeCommentRequest, unlikeCommentRequest } from "@/lib/api/posts";
import { commentsQueryKey } from "./use-comments";
import type { Comment } from "@/lib/types";

export function useToggleCommentLike(postId: string, commentId: string, isLiked: boolean) {
  const queryClient = useQueryClient();
  const queryKey = commentsQueryKey(postId);

  return useMutation({
    mutationFn: () => (isLiked ? unlikeCommentRequest(commentId) : likeCommentRequest(commentId)),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<{ items: Comment[] }>(queryKey);
      queryClient.setQueryData<{ items: Comment[] }>(queryKey, (old) =>
        old
          ? {
              items: old.items.map((comment) =>
                comment.id === commentId
                  ? {
                      ...comment,
                      isLiked: !isLiked,
                      likeCount: comment.likeCount + (isLiked ? -1 : 1),
                    }
                  : comment
              ),
            }
          : old
      );
      return { previous };
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKey, context.previous);
      }
    },
  });
}
