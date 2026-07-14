import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createCommentRequest, createReplyRequest } from "@/lib/api/posts";
import { commentsQueryKey, useBumpPostCommentCount } from "./use-comments";
import type { Comment } from "@/lib/types";

export function useCreateComment(postId: string) {
  const queryClient = useQueryClient();
  const bumpCommentCount = useBumpPostCommentCount();

  return useMutation({
    mutationFn: (content: string) => createCommentRequest(postId, content),
    onSuccess: (comment) => {
      queryClient.setQueryData<{ items: Comment[] }>(commentsQueryKey(postId), (old) =>
        old ? { items: [...old.items, comment] } : { items: [comment] }
      );
      bumpCommentCount(postId, 1);
    },
  });
}

export function useCreateReply(postId: string, parentCommentId: string) {
  const queryClient = useQueryClient();
  const bumpCommentCount = useBumpPostCommentCount();

  return useMutation({
    mutationFn: (content: string) => createReplyRequest(parentCommentId, content),
    onSuccess: (reply) => {
      queryClient.setQueryData<{ items: Comment[] }>(commentsQueryKey(postId), (old) =>
        old ? { items: [...old.items, reply] } : { items: [reply] }
      );
      bumpCommentCount(postId, 1);
    },
  });
}
