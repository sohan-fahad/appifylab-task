"use client";

import { useMemo } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { CommentForm } from "./comment-form";
import { CommentItem } from "./comment-item";
import { useComments } from "@/hooks/use-comments";
import { useCreateComment } from "@/hooks/use-create-comment";

export function CommentSection({ postId }: { postId: string }) {
  const { data, isLoading } = useComments(postId, true);
  const createComment = useCreateComment(postId);

  const { topLevel, repliesByParent } = useMemo(() => {
    const items = data?.items ?? [];
    const topLevel = items.filter((c) => !c.parentId);
    const repliesByParent = new Map<string, typeof items>();
    for (const comment of items) {
      if (!comment.parentId) continue;
      const list = repliesByParent.get(comment.parentId) ?? [];
      list.push(comment);
      repliesByParent.set(comment.parentId, list);
    }
    return { topLevel, repliesByParent };
  }, [data]);

  return (
    <div className="space-y-4 border-t pt-3">
      <CommentForm
        isSubmitting={createComment.isPending}
        onSubmit={async (content) => {
          await createComment.mutateAsync(content);
        }}
      />

      {isLoading && (
        <div className="space-y-3">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="flex items-start gap-2.5">
              <Skeleton className="size-8 rounded-full" />
              <Skeleton className="h-10 flex-1 rounded-2xl" />
            </div>
          ))}
        </div>
      )}

      <div className="space-y-3">
        {topLevel.map((comment) => (
          <div key={comment.id} className="space-y-3">
            <CommentItem comment={comment} postId={postId} topLevelId={comment.id} />
            {(repliesByParent.get(comment.id) ?? []).map((reply) => (
              <CommentItem
                key={reply.id}
                comment={reply}
                postId={postId}
                topLevelId={comment.id}
                isReply
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
