"use client";

import Image from "next/image";
import { Lock, MessageCircle, MoreHorizontal, Share2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { AuthorAvatar } from "./author-avatar";
import { LikeButton } from "./like-button";
import { CommentSection } from "./comment-section";
import { useTogglePostLike } from "@/hooks/use-post-like";
import { useFeedUiStore } from "@/store/feed-ui-store";
import { formatRelativeTime } from "@/lib/format";
import type { Post } from "@/lib/types";

export function PostCard({ post }: { post: Post }) {
  const toggleLike = useTogglePostLike(post.id, post.isLiked);
  const isCommentsOpen = useFeedUiStore((state) => state.openCommentPostIds.has(post.id));
  const toggleComments = useFeedUiStore((state) => state.toggleComments);
  const openLikers = useFeedUiStore((state) => state.openLikers);

  return (
    <Card className="mb-4 gap-3 py-5">
      <CardContent className="space-y-3 px-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AuthorAvatar author={post.author} className="size-11" />
            <div>
              <p className="text-sm font-semibold leading-tight">{post.author.name}</p>
              <p className="flex items-center gap-1 text-xs text-muted-foreground">
                {formatRelativeTime(post.createdAt)} · Public
                {post.visibility === "private" && (
                  <Badge variant="secondary" className="ml-1 gap-1 px-1.5 py-0 text-xs">
                    <Lock className="size-2.5" /> Only you
                  </Badge>
                )}
              </p>
            </div>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger className="flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted">
              <MoreHorizontal className="size-5" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>Save Post</DropdownMenuItem>
              <DropdownMenuItem>Turn On Notification</DropdownMenuItem>
              <DropdownMenuItem>Hide</DropdownMenuItem>
              <DropdownMenuItem>Edit Post</DropdownMenuItem>
              <DropdownMenuItem variant="destructive">Delete Post</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <p className="whitespace-pre-wrap text-sm">{post.content}</p>

        {post.imageUrl && (
          <div className="overflow-hidden rounded-md border">
            <Image
              src={post.imageUrl}
              alt="Post attachment"
              width={800}
              height={600}
              className="h-auto max-h-120 w-full object-cover"
              unoptimized
            />
          </div>
        )}

        <div className="flex items-center gap-1 border-t pt-2">
          <LikeButton
            isLiked={post.isLiked}
            likeCount={post.likeCount}
            disabled={toggleLike.isPending}
            onToggle={() => toggleLike.mutate()}
            onShowLikers={() => openLikers({ type: "post", postId: post.id })}
          />
          <button
            type="button"
            onClick={() => toggleComments(post.id)}
            className="flex items-center gap-1.5 rounded-md px-2 py-1 text-sm text-muted-foreground hover:bg-muted"
          >
            <MessageCircle className="size-4" />
            Comment{post.commentCount > 0 ? ` (${post.commentCount})` : ""}
          </button>
          <button
            type="button"
            className="ml-auto flex items-center gap-1.5 rounded-md px-2 py-1 text-sm text-muted-foreground hover:bg-muted"
          >
            <Share2 className="size-4" />
            Share
          </button>
        </div>

        {isCommentsOpen && <CommentSection postId={post.id} />}
      </CardContent>
    </Card>
  );
}
