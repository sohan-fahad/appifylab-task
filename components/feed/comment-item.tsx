"use client";

import { useState } from "react";
import { AuthorAvatar } from "./author-avatar";
import { CommentForm } from "./comment-form";
import { useToggleCommentLike } from "@/hooks/use-comment-like";
import { useCreateReply } from "@/hooks/use-create-comment";
import { useFeedUiStore } from "@/store/feed-ui-store";
import { formatRelativeTime } from "@/lib/format";
import type { Comment } from "@/lib/types";

export function CommentItem({
  comment,
  postId,
  topLevelId,
  isReply,
}: {
  comment: Comment;
  postId: string;
  topLevelId: string;
  isReply?: boolean;
}) {
  const [showReplyForm, setShowReplyForm] = useState(false);
  const toggleLike = useToggleCommentLike(postId, comment.id, comment.isLiked);
  const createReply = useCreateReply(postId, topLevelId);
  const openLikers = useFeedUiStore((state) => state.openLikers);

  return (
    <div className={isReply ? "ml-9" : ""}>
      <div className="flex items-start gap-2.5">
        <AuthorAvatar author={comment.author} className="size-8" />
        <div className="flex-1">
          <div className="rounded-2xl bg-muted px-3 py-2">
            <p className="text-sm font-semibold leading-none">{comment.author.name}</p>
            <p className="mt-1 text-sm">{comment.content}</p>
          </div>
          <div className="mt-1 flex items-center gap-3 pl-3 text-xs text-muted-foreground">
            <button
              type="button"
              onClick={() => toggleLike.mutate()}
              className={comment.isLiked ? "font-semibold text-red-500" : "hover:underline"}
            >
              Like
            </button>
            <button type="button" onClick={() => setShowReplyForm((v) => !v)} className="hover:underline">
              Reply
            </button>
            <span>{formatRelativeTime(comment.createdAt)}</span>
            {comment.likeCount > 0 && (
              <button
                type="button"
                onClick={() => openLikers({ type: "comment", commentId: comment.id })}
                className="hover:underline"
              >
                {comment.likeCount} {comment.likeCount === 1 ? "like" : "likes"}
              </button>
            )}
          </div>

          {showReplyForm && (
            <div className="mt-2">
              <CommentForm
                placeholder={`Reply to ${comment.author.firstName}`}
                autoFocus
                isSubmitting={createReply.isPending}
                onSubmit={async (content) => {
                  await createReply.mutateAsync(content);
                  setShowReplyForm(false);
                }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
