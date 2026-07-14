import { useQuery } from "@tanstack/react-query";
import { fetchCommentLikers, fetchPostLikers } from "@/lib/api/posts";
import type { LikeTarget } from "@/lib/types";

export function useLikers(target: LikeTarget | null) {
  return useQuery({
    queryKey: ["likers", target],
    queryFn: () =>
      target?.type === "post"
        ? fetchPostLikers(target.postId)
        : fetchCommentLikers(target!.commentId),
    enabled: !!target,
  });
}
